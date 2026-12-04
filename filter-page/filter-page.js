// Essentials Hub Filter Page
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

// ----- CHART SELECT -----

// Get information from the HTML
const chartTrigger = document.getElementById("chart-button");
const chartOption = document.getElementById("chart-option");
const chartDisplay = document.getElementById("chart-display");
let isChartOpen = false; // is the chart dropdown open?
let isChartSelected = false; // has a chart been selected?

// Opens the chart dropdown
function openChart() {
    isChartOpen = true;
    chartOption.classList.add("open");
    chartTrigger.classList.add("open");
}

// Closes the chart dropdown
function closeChart() {
    isChartOpen = false;
    chartOption.classList.remove("open");
    chartTrigger.classList.remove("open");
}

// Toggles between opening and closing the chart dropdown on click
chartTrigger.addEventListener("click", () => { isChartOpen ? closeChart() : openChart(); });

// Updates the chart-button display with the chart selected
function updateChartButton(chartTitle) {
    chartDisplay.textContent = chartTitle;
    isChartSelected = true;
    closeChart(); // close the dropdown
    enableApplyButton(); // attempt to enable the apply-filters button
}


// ----- CALENDAR SELECT -----

// Get information from the HTML
const calendarWrap = document.getElementById("calendar-wrap");
const calendarTrigger = document.getElementById("date-range-button");
const dateRangeOption = document.getElementById("date-range-option");
const dateRangeDisplay = document.getElementById("date-range-display");
const calendar = document.getElementById("calendar");
const monthFirst = document.getElementById("month-name-1");
const monthSecond = document.getElementById("month-name-2");
const daysFirst = document.getElementById("days-1");
const daysSecond = document.getElementById("days-2");
const prevButton = document.getElementById("prev-button");
const nextButton = document.getElementById("next-button");

// Get date-range information
// TODO: Replace with dates retrieved from backend, based on the range of the data available
const today = new Date(); // get today's date
today.setHours(0,0,0,0);
let currentYear = today.getFullYear(); // get the current year
let currentMonth = today.getMonth() - 2; // start two months before now
if (currentMonth < 0) { currentMonth += 12; currentYear--; } // wrap around to previous year
const latestDate = new Date(today.getFullYear(), today.getMonth(), 0);

// Get selected-range information
let start = null; // the start of the selected date range
let end = null; // the end of the selected date range
let hovering = null; // a date hovered
let isCalendarOpen = false; // is the calender dropdown open?
let isDateRangeSelected = false; // has a date range been selected?

// Opens the calendar dropdown
function openCalendar() {
    isCalendarOpen = true;
    calendar.classList.add("open");
    dateRangeOption.classList.add("open");
    calendarTrigger.classList.add("open");
    render();
}

// Closes the calendar dropdown
function closeCalendar() {
    isCalendarOpen = false;
    calendar.classList.remove("open");
    dateRangeOption.classList.remove("open");
    calendarTrigger.classList.remove("open");
    hovering = null;
}

// Toggles between opening and closing the calendar dropdown on click
calendarTrigger.addEventListener("click", () => { isCalendarOpen ? closeCalendar() : openCalendar(); });

// Navigates to the previous month
prevButton.addEventListener("click", () => {
    currentMonth--;
    if (currentMonth < 0) { currentMonth = 11; currentYear--; } // wrap around to previous year
    render();
});

// Navigates to the next month
nextButton.addEventListener("click", () => {
    currentMonth++;
    if (currentMonth > 11) { currentMonth = 0; currentYear++; } // wrap around to next year
    render();
});

// Selects a date
function pick(date) {
    if (!start || (start && end)) { // selects a new start date
        start = new Date(date);
        end = null;
    } else {
        // Swaps the days if the second date selected is before the first
        if (date < start) {
            end = new Date(start);
            start = new Date(date);
        } else { // selects the new end date
            end = new Date(date);
        }
    }
    hovering = null;
    render();
}

// Hovers over a date
function hover(date) {
    if (start && !end) {
        if (hovering && sameDay(hovering, date)) return;
        hovering = new Date(date);
        render();
    }
}

// Selects a preset date range ending on the latest date with data (the last day of the previous month)
function selectPreset(preset) {
    let presetStart = new Date(latestDate);
    switch (preset) {
        case "7days":   presetStart.setDate(latestDate.getDate() - 6); break;
        case "30days":  presetStart.setDate(latestDate.getDate() - 29); break;
        case "6months": presetStart = new Date(latestDate.getFullYear(), latestDate.getMonth() - 5, 1); break;
        case "1year":   presetStart = new Date(latestDate.getFullYear(), latestDate.getMonth() - 11, 1); break;
        case "5years":  presetStart = new Date(latestDate.getFullYear(), latestDate.getMonth() - 59, 1); break;
        default: return;
    }
    start = presetStart;
    end = new Date(latestDate);
    hovering = null;

    // Show the end date's month in the right panel (the left panel is one month before it)
    currentYear = end.getFullYear();
    currentMonth = end.getMonth() - 1;
    if (currentMonth < 0) { currentMonth += 12; currentYear--; } // wrap around to previous year
    render();
}

// Renders the calendar dropdown
function render() {
    // Configure the right panel to start one month after the left panel
    let rightMonth = currentMonth + 1;
    let rightYear = currentYear;
    if (rightMonth > 11) { rightMonth = 0; rightYear++; } // wrap around to next year

    monthFirst.textContent = monthLabel(currentYear, currentMonth); // assign the left month
    monthSecond.textContent = monthLabel(rightYear, rightMonth); // assign the right month
    renderPanel(daysFirst, currentYear, currentMonth); // display the left month
    renderPanel(daysSecond, rightYear, rightMonth); // display the right month

    // Disable navigating to next month if beyond this month in the current year or beyond this year
    nextButton.disabled = (currentYear * 12 + currentMonth + 1) >= (today.getFullYear() * 12 + today.getMonth() - 1);

    updateDisplay(); // update the display based on user selection
}

// Formats the label for the month
function monthLabel(year, month) {
    return new Date(year, month, 1).toLocaleString("default", {month: "long", year: "numeric"});
}

// Displays each month panel
function renderPanel(container, year, month) {
    container.innerHTML = ""; // create an empty container

    const firstDay = new Date(year, month, 1).getDay(); // get the first day in the current month
    const daysInMonth = new Date(year, month + 1, 0).getDate(); // get the # of days in the month
    const prevMonthLength = new Date(year, month, 0).getDate(); // get the # of days in the previous month

    // Display the leading days from the preceding month
    for (let i = firstDay - 1; i >= 0; i--) {
        addDay(container, prevMonthLength - i, null, ["other"]); // add the day to the container
    }

    // Display the days for the current month
    for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(year, month, d);
        const classes = classesFor(date);
        addDay(container, d, date, classes); // add the day to the container
    }

    // Display the trailing days for the following month
    const total = firstDay + daysInMonth;
    const remainder = total % 7; // calculate the number of trailing days
    if (remainder) {
        for (let i = 1; i <= 7 - remainder; i++) {
            addDay(container, i, null, ["other"]); // add the day to the container
        }
    }
}

// Configures the class attributes of dates within the selected range
function classesFor(date) {
    const cls = []; // create an empty list

    const rangeEnd = end || (start && hovering ? hovering : null); // find the end of the range
    if (start && sameDay(date, start)) {
        cls.push("in-range", "range-start"); // start of the range
    }
    else if (rangeEnd && sameDay(date, rangeEnd) && start) {
        cls.push("in-range", "range-end"); // end of the range
    }
    else if (start && rangeEnd) {
        const lo = start < rangeEnd ? start : rangeEnd;
        const hi = start < rangeEnd ? rangeEnd : start;
        if (date > lo && date < hi) {
            cls.push("in-range"); // in the range
        }
    }
    return cls;
}

// Adds a day to the month container
function addDay(container, n, date, classes) {
    const dateButton = document.createElement("button"); // create a button for the date
    dateButton.className = "day";
    if (classes && classes.length) {
        dateButton.className += " " + classes.join(" "); // append the class information
    }
    dateButton.textContent = n; // set the day number for the button

    if (date) { // enable click and hover interactions for a date that exists
        dateButton.addEventListener("click", () => pick(date));
        dateButton.addEventListener("mouseenter", () => hover(date))
    } else {
        dateButton.disabled = true; // disable the button for a date that does not exist
    }
    container.appendChild(dateButton); // add the button to the container
}

// Updates the date-range-selection button with the date range selected
function updateDisplay() {
    if (!start && !end) {
        dateRangeDisplay.textContent = "Select date range"; // default message
        isDateRangeSelected = false;
        return;
    }

    const format = d => d.toLocaleDateString("default", {month: "short", day: "numeric"});
    if (start && end) { // show the entire date range
        dateRangeDisplay.textContent = format(start) + " - " + format(end);
        isDateRangeSelected = true;
        enableApplyButton(); // attempt to enable the apply-filters button
    }
    else { // show only the first date selected
        dateRangeDisplay.textContent = format(start) + " - ...";
        isDateRangeSelected = false;
    }
}

// Disables hovering preview when the mouse leaves the calendar dropdown
calendar.addEventListener("mouseleave", () => {
    if (start && !end && hovering) {
        hovering = null;
        render();
    }
});

// Checks if two dates are the same
function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() &&
           a.getMonth() === b.getMonth() &&
           a.getDate() === b.getDate();
}


// ----- FILTER APPLICATION -----

// Get information from the HTML
const applyButton = document.getElementById("apply-button");

const resultsMessage = document.getElementById("results-message");

const resultsContent = document.getElementById("results-content");

// Date helper
function formatApiDate(date) {
    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Enable the apply-filters button if all filters have been selected
function enableApplyButton() {
    if (isChartSelected && isDateRangeSelected) {
        applyButton.disabled = false;
    } else {
        applyButton.disabled = true;
    }
}

// Closes the dropdowns when the user clicks outside of them
document.addEventListener("click", (event) => {
    const path = event.composedPath();

    if (isChartOpen &&
        !path.includes(chartTrigger) &&
        !path.includes(chartOption)) {

        closeChart();
    }

    if (isCalendarOpen &&
        !path.includes(calendarTrigger) &&
        !path.includes(dateRangeOption) &&
        !path.includes(calendar)) {
        
        closeCalendar();
    }
});

applyButton.addEventListener("click", async () => {
    if (!start || !end) {
        return;
    }

    const startDate = formatApiDate(start);
    const endDate = formatApiDate(end);

    const selectedChart = chartDisplay.textContent;

    let endpoint;

    if (
        selectedChart === "Total Service Usage" ||
        selectedChart === "Top Three Services"
    ) {
        endpoint =
            `${window.ESSENTIALS_API_BASE}/api/usage/summary` +
            `?start_date=${startDate}&end_date=${endDate}`;
    }

    else if (
        selectedChart === "Pounds of Food Distributed"
    ) {
        endpoint =
            `${window.ESSENTIALS_API_BASE}/api/analytics/food` +
            `?start_date=${startDate}&end_date=${endDate}`;
    }

    else if (
        selectedChart === "Scholarship Funding"
    ) {
        endpoint =
            `${window.ESSENTIALS_API_BASE}/api/analytics/scholarships` +
            `?start_date=${startDate}&end_date=${endDate}`;
    }

    else if (
        selectedChart === "Counseling Topics"
    ) {
        endpoint =
            `${window.ESSENTIALS_API_BASE}/api/analytics/counseling` +
            `?start_date=${startDate}&end_date=${endDate}`;
    }

    else if (
        selectedChart === "Form Submissions"
    ) {
        endpoint =
            `${window.ESSENTIALS_API_BASE}/api/analytics/forms` +
            `?start_date=${startDate}&end_date=${endDate}`;
    }

    else if (
        selectedChart === "Number of Meal Swipes Used"
    ) {
        endpoint =
            `${window.ESSENTIALS_API_BASE}/api/analytics/swipes` +
            `?start_date=${startDate}&end_date=${endDate}`;
    }

    else if (
        selectedChart === "Workshop Attendance"
    ) {
        endpoint =
            `${window.ESSENTIALS_API_BASE}/api/analytics/workshops` +
            `?start_date=${startDate}&end_date=${endDate}`;
    }

    else {
        resultsMessage.textContent = "";

        resultsContent.innerHTML = `
            <p>
                This visualization is not yet connected
                to backend data.
            </p>
        `;

        return;
    }

    try {
        const response = await fetch(
            endpoint,
            {
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            resultsMessage.textContent =
                data.detail || "Unable to load filtered data.";

            resultsContent.innerHTML = "";
            return;
        }

        displayResults(data);

    } catch (error) {
        console.error("Filter error:", error);

        resultsMessage.textContent =
            "Unable to connect to the server.";

        resultsContent.innerHTML = "";
    }
});

function displayResults(data) {
    const selectedChart = chartDisplay.textContent;

    resultsMessage.textContent = "";

    if (selectedChart === "Total Service Usage") {
        displayTotalUsage(data);
        return;
    }

    if (selectedChart === "Top Three Services") {
        displayTopServices(data);
        return;
    }

    if (selectedChart === "Pounds of Food Distributed") {
        displayFoodChart(data);
        return;
    }

    if (selectedChart === "Scholarship Funding") {
        displayScholarshipChart(data);
        return;
    }

    if (selectedChart === "Counseling Topics") {
        displayCounselingChart(data);
        return;
    }

    if (selectedChart === "Form Submissions") {
        displayFormChart(data);
        return;
    }

    if (selectedChart === "Number of Meal Swipes Used") {
        displaySwipeChart(data);
        return;
    }

    if (
        selectedChart === "Workshop Attendance"
    ) {
        displayWorkshopChart(data);
        return;
    }

    resultsContent.innerHTML = `
        <p>
            This visualization is not yet connected
            to backend data.
        </p>
    `;
}

function displayTotalUsage(data) {
    const usageWord =
        data.total_usage === 1 ? "service usage" : "service usages";

    resultsContent.innerHTML = `
        <div class="result-card">
            <h2>Total Service Usage</h2>
            <p class="total-number">
                ${data.total_usage}
            </p>
            <p>
                ${usageWord} during the selected period
            </p>
        </div>
    `;
}

function displayTopServices(data) {
    const topServices = [...data.services]
        .sort((a, b) =>
            b.usage_count - a.usage_count
        )
        .slice(0, 3);

    if (topServices.length === 0) {
        resultsContent.innerHTML = `
            <p>
                No service usage was found
                for this date range.
            </p>
        `;
        return;
    }

    let html = `
        <div class="result-card">
            <h2>Top Three Services</h2>
            <ol class="service-list">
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

    html += `
            </ol>
        </div>
    `;

    resultsContent.innerHTML = html;
}


let filteredFoodChart = null;

function displayFoodChart(data) {
    if (data.data.length === 0) {
        resultsContent.innerHTML = `
            <div class="result-card">
                <h2>Pounds of Food Distributed</h2>
                <p>
                    No food distribution data was found
                    for this date range.
                </p>
            </div>
        `;

        return;
    }

    resultsContent.innerHTML = `
        <div class="result-card">
            <h2>Pounds of Food Distributed</h2>

            <p class="food-total">
                ${data.total_pounds} total pounds
            </p>

            <div class="filtered-chart-container">
                <canvas id="filtered-food-chart"></canvas>
            </div>
        </div>
    `;

    const canvas =
        document.getElementById("filtered-food-chart");

    const labels = data.data.map(item => {
        const date = new Date(
            `${item.usage_date}T00:00:00`
        );

        return date.toLocaleDateString(
            "en-US",
            {
                month: "short",
                day: "numeric"
            }
        );
    });

    const pounds = data.data.map(
        item => item.pounds
    );

    if (filteredFoodChart !== null) {
        filteredFoodChart.destroy();
    }

    filteredFoodChart = new Chart(
        canvas,
        {
            type: "bar",

            data: {
                labels: labels,

                datasets: [
                    {
                        label: "Pounds of Food",
                        data: pounds,
                        backgroundColor:
                            "rgba(254, 181, 22, 0.7)",
                        borderColor:
                            "#FEB516",
                        borderWidth: 1
                    }
                ]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true,

                        title: {
                            display: true,
                            text: "Pounds"
                        }
                    }
                }
            }
        }
    );
}

let filteredSwipeChart = null;

function displaySwipeChart(data) {
    if (data.data.length === 0) {
        resultsContent.innerHTML = `
            <div class="result-card">
                <h2>Number of Meal Swipes Used</h2>
                <p>
                    No meal swipe data was found
                    for this date range.
                </p>
            </div>
        `;

        return;
    }

    resultsContent.innerHTML = `
        <div class="result-card">
            <h2>Number of Meal Swipes Used</h2>

            <p class="food-total">
                ${data.total_swipes} total swipes
            </p>

            <div class="filtered-chart-container">
                <canvas id="filtered-swipe-chart"></canvas>
            </div>
        </div>
    `;

    const canvas =
        document.getElementById(
            "filtered-swipe-chart"
        );

    const labels = data.data.map(item => {
        const date = new Date(
            `${item.usage_date}T00:00:00`
        );

        return date.toLocaleDateString(
            "en-US",
            {
                month: "short",
                day: "numeric"
            }
        );
    });

    const swipes = data.data.map(
        item => item.swipes
    );

    if (filteredSwipeChart !== null) {
        filteredSwipeChart.destroy();
    }

    filteredSwipeChart = new Chart(
        canvas,
        {
            type: "bar",

            data: {
                labels: labels,

                datasets: [
                    {
                        label: "Meal Swipes",
                        data: swipes,
                        backgroundColor:
                            "rgba(254, 181, 22, 0.7)",
                        borderColor:
                            "#FEB516",
                        borderWidth: 1
                    }
                ]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true,

                        title: {
                            display: true,
                            text: "Swipes"
                        },

                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        }
    );
}

let filteredWorkshopChart = null;

function displayWorkshopChart(data) {
    if (data.data.length === 0) {
        resultsContent.innerHTML = `
            <div class="result-card">
                <h2>Workshop Attendance</h2>

                <p>
                    No workshop data was found
                    for this date range.
                </p>
            </div>
        `;

        return;
    }

    resultsContent.innerHTML = `
        <div class="result-card">
            <h2>Workshop Attendance</h2>

            <p class="food-total">
                ${data.total_workshop_usages}
                total workshop usages
            </p>

            <div class="filtered-chart-container">
                <canvas
                    id="filtered-workshop-chart">
                </canvas>
            </div>
        </div>
    `;

    const canvas =
        document.getElementById(
            "filtered-workshop-chart"
        );

    const labels = data.data.map(
        item => item.workshop_name
    );

    const counts = data.data.map(
        item => item.count
    );

    const palette = [
        "rgba(254, 181, 22, 0.85)",
        "rgba(0, 0, 0, 0.75)",
        "rgba(140, 140, 140, 0.75)",
        "rgba(254, 181, 22, 0.55)",
        "rgba(70, 70, 70, 0.65)"
    ];

    if (filteredWorkshopChart !== null) {
        filteredWorkshopChart.destroy();
    }

    filteredWorkshopChart = new Chart(
        canvas,
        {
            type: "doughnut",

            data: {
                labels: labels,

                datasets: [
                    {
                        data: counts,

                        backgroundColor:
                            labels.map(
                                (_, index) =>
                                    palette[
                                        index %
                                        palette.length
                                    ]
                            ),

                        borderWidth: 1
                    }
                ]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );
}

// ----- DASHBOARD NAVIGATION -----

function loadChartFromUrl() {
    const params =
        new URLSearchParams(window.location.search);

    const chart = params.get("chart");

    const chartMap = {
        total: "Total Service Usage",
        top: "Top Three Services",
        food: "Pounds of Food Distributed",
        swipes: "Number of Meal Swipes Used",
        workshops: "Workshop Attendance",
        scholarship: "Scholarship Funding",
        counseling: "Counseling Topics",
        forms: "Form Submissions"
    };

    if (chart && chartMap[chart]) {
        updateChartButton(chartMap[chart]);
    }
}

let filteredScholarshipChart = null;

function displayScholarshipChart(data) {
    if (data.data.length === 0) {
        resultsContent.innerHTML = `
            <div class="result-card">
                <h2>Scholarship Funding</h2>

                <p>
                    No scholarship funding data was found
                    for this date range.
                </p>
            </div>
        `;

        return;
    }

    resultsContent.innerHTML = `
        <div class="result-card">
            <h2>Scholarship Funding</h2>

            <p class="food-total">
                $${data.total_funding.toLocaleString()}
                total funding
            </p>

            <div class="filtered-chart-container">
                <canvas
                    id="filtered-scholarship-chart">
                </canvas>
            </div>
        </div>
    `;

    const canvas =
        document.getElementById(
            "filtered-scholarship-chart"
        );

    const monthNames = [
        "Jan", "Feb", "Mar", "Apr",
        "May", "Jun", "Jul", "Aug",
        "Sep", "Oct", "Nov", "Dec"
    ];

    const periods = [
        ...new Set(
            data.data.map(item =>
                `${item.year}-${item.month}`
            )
        )
    ];

    const labels = periods.map(period => {
        const [year, month] =
            period.split("-").map(Number);

        return `${monthNames[month - 1]} ${year}`;
    });

    const donors = [
        ...new Set(
            data.data.map(item => item.donor)
        )
    ];

    const scholarshipColors = [
        {
            border: "#FEB516",
            background: "rgba(254, 181, 22, 0.25)"
        },
        {
            border: "#000000",
            background: "rgba(0, 0, 0, 0.15)"
        }
    ];

    const datasets = donors.map((donor, index) => {
        const values = periods.map(period => {
            const [year, month] =
                period.split("-").map(Number);

            const match = data.data.find(item =>
                item.year === year &&
                item.month === month &&
                item.donor === donor
            );

            return match ? match.amount : null;
        });

        const color =
            scholarshipColors[
                index % scholarshipColors.length
            ];

        return {
            label: donor,
            data: values,

            borderColor: color.border,
            backgroundColor: color.background,

            pointBackgroundColor: color.border,
            pointBorderColor: color.border,

            borderWidth: 3,
            pointRadius: 4,

            tension: 0.3,
            spanGaps: true
        };
    });

    if (filteredScholarshipChart !== null) {
        filteredScholarshipChart.destroy();
    }

    filteredScholarshipChart =
        new Chart(
            canvas,
            {
                type: "line",

                data: {
                    labels: labels,
                    datasets: datasets
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false,

                    scales: {
                        y: {
                            beginAtZero: true,

                            title: {
                                display: true,
                                text: "Funding ($)"
                            }
                        }
                    }
                }
            }
        );
}

let filteredCounselingChart = null;

function displayCounselingChart(data) {
    if (data.topics.length === 0) {
        resultsContent.innerHTML = `
            <div class="result-card">
                <h2>Counseling Topics</h2>

                <p>
                    No counseling sessions were found
                    for this date range.
                </p>
            </div>
        `;

        return;
    }

    resultsContent.innerHTML = `
        <div class="result-card">
            <h2>Counseling Topics</h2>

            <p class="food-total">
                ${data.total_sessions}
                counseling sessions
            </p>

            <div class="filtered-chart-container">
                <canvas
                    id="filtered-counseling-chart">
                </canvas>
            </div>
        </div>
    `;

    const canvas =
        document.getElementById(
            "filtered-counseling-chart"
        );

    const labels = data.topics.map(
        item => item.topic
    );

    const counts = data.topics.map(
        item => item.count
    );

    const palette = [
        "rgba(254, 181, 22, 0.85)",
        "rgba(0, 0, 0, 0.75)",
        "rgba(140, 140, 140, 0.75)",
        "rgba(254, 181, 22, 0.55)",
        "rgba(70, 70, 70, 0.65)"
    ];

    if (filteredCounselingChart !== null) {
        filteredCounselingChart.destroy();
    }

    filteredCounselingChart =
        new Chart(
            canvas,
            {
                type: "doughnut",

                data: {
                    labels: labels,

                    datasets: [
                        {
                            data: counts,

                            backgroundColor:
                                labels.map(
                                    (_, index) =>
                                        palette[
                                            index % palette.length
                                        ]
                                ),

                            borderWidth: 1
                        }
                    ]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false,

                    plugins: {
                        legend: {
                            position: "bottom"
                        }
                    }
                }
            }
        );
}


let filteredFormChart = null;

function displayFormChart(data) {
    if (data.data.length === 0) {
        resultsContent.innerHTML = `
            <div class="result-card">
                <h2>Form Submissions</h2>

                <p>
                    No form submissions were found
                    for this date range.
                </p>
            </div>
        `;

        return;
    }

    const submissionWord =
        data.total_submissions === 1
            ? "submission"
            : "submissions";

    resultsContent.innerHTML = `
        <div class="result-card">
            <h2>Form Submissions</h2>

            <p class="food-total">
                ${data.total_submissions}
                total ${submissionWord}
            </p>

            <div class="filtered-chart-container">
                <canvas
                    id="filtered-form-chart">
                </canvas>
            </div>
        </div>
    `;

    const canvas =
        document.getElementById(
            "filtered-form-chart"
        );

    const monthNames = [
        "Jan", "Feb", "Mar", "Apr",
        "May", "Jun", "Jul", "Aug",
        "Sep", "Oct", "Nov", "Dec"
    ];

    const labels = data.data.map(item =>
        `${monthNames[item.month - 1]} ${item.year}`
    );

    const counts = data.data.map(
        item => item.count
    );

    if (filteredFormChart !== null) {
        filteredFormChart.destroy();
    }

    filteredFormChart =
        new Chart(
            canvas,
            {
                type: "line",

                data: {
                    labels: labels,

                    datasets: [
                        {
                            label: "Form Submissions",
                            data: counts,

                            borderColor: "#FEB516",
                            backgroundColor:
                                "rgba(254, 181, 22, 0.25)",

                            pointBackgroundColor:
                                "#FEB516",

                            pointBorderColor:
                                "#FEB516",

                            borderWidth: 3,
                            pointRadius: 4,

                            tension: 0.3
                        }
                    ]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false,

                    plugins: {
                        legend: {
                            display: false
                        }
                    },

                    scales: {
                        y: {
                            beginAtZero: true,

                            ticks: {
                                precision: 0
                            },

                            title: {
                                display: true,
                                text: "Submissions"
                            }
                        }
                    }
                }
            }
        );
}

loadChartFromUrl();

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