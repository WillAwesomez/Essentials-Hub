// Essentials Hub File-Upload Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

//Authentication
async function initAuthUI() {
    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/auth/me`,
            {
                credentials: "include"
            }
        );

        if (response.status === 401) {
            window.location.replace(
                "../login-page/login-page.html"
            );

            return null;
        }

        if (!response.ok) {
            throw new Error(
                `Unexpected status: ${response.status}`
            );
        }

        const user = await response.json();

        const role =
            (user.access_role || "")
                .toLowerCase();

        // only contributors and admis may access the upload data page
        if (
            role !== "contributor" &&
            role !== "administrator"
        ) {
            window.location.replace(
                "../visualizations-page/visualizations-page.html"
            );

            return null;
        }

        document
            .querySelectorAll("[data-roles]")
            .forEach((navLink) => {
                const allowedRoles =
                    navLink.dataset.roles
                        .split(",")
                        .map(
                            (item) =>
                                item.trim()
                                    .toLowerCase()
                        );

                if (
                    allowedRoles.includes(role)
                ) {
                    navLink.style.display = "";
                }
            });

        return user;

    } catch (error) {
        console.error(
            "Failed to verify session:",
            error
        );

        return null;
    }
}

document.addEventListener(
    "DOMContentLoaded",
    initAuthUI
);

const fileInput = document.getElementById('file-input');
const fileName = document.getElementById('file-name');
const previewTable = document.getElementById('preview-table');
const previewPlaceholder = document.getElementById('preview-placeholder');
const submitButton = document.getElementById('submit-button');
const form = document.getElementById('upload-form');
const uploadView = document.getElementById('upload-view');
const successView = document.getElementById('success-view');
const successMessage = document.getElementById('success-message');

const MAX_PREVIEW_ROWS = 25;

// Fills in the name of the previous month (e.g. in October it says September).
// Using day 1 of the month avoids date overflow, and January correctly gives December.
const today = new Date();
const previousMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
document.getElementById('month-name').textContent =
    previousMonth.toLocaleString('en-US', { month: 'long' });

// Shows either the upload card or the success card
function showView(view) {
    uploadView.hidden = view !== 'upload';
    successView.hidden = view !== 'success';
}

// Puts the upload card back to its empty starting state
function resetUpload() {
    form.reset();
    fileName.textContent = 'No file selected.';
    previewTable.innerHTML = '';
    previewTable.hidden = true;
    previewPlaceholder.hidden = false;
    submitButton.disabled = true;
}

// Splits one CSV line into cells (handles quoted values)
function parseCsvLine(line) {
    const cells = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
            if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
            else { inQuotes = !inQuotes; }
        } else if (ch === ',' && !inQuotes) {
            cells.push(current);
            current = '';
        } else {
            current += ch;
        }
    }
    cells.push(current);
    return cells;
}

// Draws the first rows of the CSV into the preview box
function renderPreview(text) {
    const lines = text.split(/\r?\n/).filter(l => l.trim() !== '').slice(0, MAX_PREVIEW_ROWS);
    previewTable.innerHTML = '';

    lines.forEach((line, index) => {
        const tr = document.createElement('tr');
        parseCsvLine(line).forEach(cell => {
            const el = document.createElement(index === 0 ? 'th' : 'td');
            el.textContent = cell;
            tr.appendChild(el);
        });
        previewTable.appendChild(tr);
    });

    previewPlaceholder.hidden = true;
    previewTable.hidden = false;
}

// Preview when a file is chosen
fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (!file) { resetUpload(); return; }
    
    if (!file.name.toLowerCase().endsWith('.csv')) {
        alert('Only .csv files are allowed.');
        resetUpload();
        return;
    }

    fileName.textContent = file.name;
    submitButton.disabled = false;

    const reader = new FileReader();
    reader.onload = () => renderPreview(reader.result);
    reader.readAsText(file);
});

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const file = fileInput.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/uploads`,
            {
                method: "POST",
                credentials: "include",
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {
            const detail = Array.isArray(data.detail)
                ? data.detail.join(' ')
                : data.detail;

            alert(detail || 'Unable to upload file.');
            return;
        }

        successMessage.textContent =
            data.message + ' (' + data.rows + ' rows)';

        showView('success');

    } catch (error) {
        console.error('Upload error:', error);
        alert('Unable to connect to the server.');
    }
});

// "Upload another file" returns to a fresh upload card
document.getElementById('upload-another').addEventListener('click', () => {
    resetUpload();
    showView('upload');
});

// Logs the current user out and clears the session
const logoutLink =
    document.getElementById("logout-link");

logoutLink.addEventListener(
    "click",
    async function (event) {
        event.preventDefault();

        try {
            const response = await fetch(
                `${window.ESSENTIALS_API_BASE}/api/auth/logout`,
                {
                    method: "POST",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error(
                    "Unable to log out."
                );
            }

            // Temporary cleanup while some pages still use sessionStorage
            sessionStorage.removeItem(
                "user_id"
            );

            window.location.replace(
                "../login-page/login-page.html"
            );

        } catch (error) {
            console.error(
                "Logout error:",
                error
            );

            alert(
                "Unable to log out. Please try again."
            );
        }
    }
);