// Essentials Hub Visualizations Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

const totalUsageContainer =
    document.getElementById("total-service-usage");

const topServicesContainer =
    document.getElementById("top-services");

async function loadDashboardData() {
    try {
        const response = await fetch(
            "http://127.0.0.1:8000/api/usage/summary"
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Unable to retrieve dashboard data."
            );
        }

        displayTotalUsage(data);
        displayTopServices(data);

    } catch (error) {
        console.error("Dashboard error:", error);

        totalUsageContainer.textContent =
            "Unable to load service usage.";

        topServicesContainer.textContent =
            "Unable to load service data.";
    }
}

function displayTotalUsage(data) {
    const usageWord =
        data.total_usage === 1 ? "service usage" : "service usages";

    totalUsageContainer.innerHTML = `
        <div class="dashboard-total">
            <span class="dashboard-total-number">
                ${data.total_usage}
            </span>

            <span>
                ${usageWord}
            </span>
        </div>
    `;
}

function displayTopServices(data) {
    const topServices = [...data.services]
        .sort((a, b) => b.usage_count - a.usage_count)
        .slice(0, 3);

    if (topServices.length === 0) {
        topServicesContainer.textContent =
            "No service usage data available.";

        return;
    }

    let html = `
        <ol class="dashboard-service-list">
    `;

    topServices.forEach(service => {
        const usageWord =
            service.usage_count === 1 ? "usage" : "usages";

        html += `
            <li>
                <strong>${service.service_name}</strong>
                — ${service.usage_count} ${usageWord}
            </li>
        `;
    });

    html += `</ol>`;

    topServicesContainer.innerHTML = html;
}

loadDashboardData();