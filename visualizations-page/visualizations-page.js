// Essentials Hub Visualizations Page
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

const totalUsageContainer =
    document.getElementById("total-service-usage");

const topServicesContainer =
    document.getElementById("top-services");

const foodChartContainer =
    document.getElementById("food-chart-container");

const foodChartCanvas =
    document.getElementById("food-chart");

const scholarshipChartContainer =
    document.getElementById(
        "scholarship-chart-container"
    );

const scholarshipChartCanvas =
    document.getElementById(
        "scholarship-chart"
    );

const counselingChartContainer =
    document.getElementById(
        "counseling-chart-container"
    );

const counselingChartCanvas =
    document.getElementById(
        "counseling-chart"
    );

const formChartContainer =
    document.getElementById(
        "form-chart-container"
    );

const formChartCanvas =
    document.getElementById(
        "form-chart"
    );

const swipeChartContainer =
    document.getElementById(
        "swipe-chart-container"
    );

const swipeChartCanvas =
    document.getElementById(
        "swipe-chart"
    );

const workshopChartContainer =
    document.getElementById(
        "workshop-chart-container"
    );

const workshopChartCanvas =
    document.getElementById(
        "workshop-chart"
    );


const insightsPeriod =
    document.getElementById(
        "insights-period"
    );

const foodInsight =
    document.getElementById(
        "food-insight"
    );

const swipeInsight =
    document.getElementById(
        "swipe-insight"
    );

const counselingInsight =
    document.getElementById(
        "counseling-insight"
    );

const workshopInsight =
    document.getElementById(
        "workshop-insight"
    );

const formInsight =
    document.getElementById(
        "form-insight"
    );

const scholarshipInsight =
    document.getElementById(
        "scholarship-insight"
    );


function displayPercent(
    element,
    changePercent
) {
    element.classList.remove(
        "pos-percent",
        "neg-percent",
        "neutral-percent"
    );

    if (changePercent === null) {
        element.textContent = "N/A";
        element.classList.add(
            "neutral-percent"
        );
        return;
    }

    const rounded =
        Number.isInteger(changePercent)
            ? changePercent
            : changePercent.toFixed(1);

    if (changePercent > 0) {
        element.textContent =
            `+${rounded}%`;

        element.classList.add(
            "pos-percent"
        );
    }

    else if (changePercent < 0) {
        element.textContent =
            `${rounded}%`;

        element.classList.add(
            "neg-percent"
        );
    }

    else {
        element.textContent = "0%";

        element.classList.add(
            "neutral-percent"
        );
    }
}

async function loadInsights() {
    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/analytics/insights`,
            {
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail ||
                "Unable to retrieve insights."
            );
        }

        insightsPeriod.textContent =
            `${data.current_period} / ` +
            `${data.previous_period}`;

        displayPercent(
            foodInsight,
            data.food.change_percent
        );

        displayPercent(
            swipeInsight,
            data.swipes.change_percent
        );

        displayPercent(
            counselingInsight,
            data.counseling_hours
                .change_percent
        );

        displayPercent(
            workshopInsight,
            data.workshops.change_percent
        );

        displayPercent(
            formInsight,
            data.forms.change_percent
        );

        displayPercent(
            scholarshipInsight,
            data.scholarships.change_percent
        );

    } catch (error) {
        console.error(
            "Insights error:",
            error
        );

        insightsPeriod.textContent =
            "Unable to load";

        foodInsight.textContent = "--";
        swipeInsight.textContent = "--";
        counselingInsight.textContent =
            "--";
    }
}

async function loadFormAnalytics() {
    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/analytics/forms`,
            {
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail ||
                "Unable to retrieve form analytics."
            );
        }

        displayFormChart(data);

    } catch (error) {
        console.error(
            "Form analytics error:",
            error
        );

        formChartContainer.textContent =
            "Unable to load form submission data.";
    }
}

function displayFormChart(data) {
    if (data.data.length === 0) {
        formChartContainer.textContent =
            "No form submission data available.";

        return;
    }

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

    new Chart(
        formChartCanvas,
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

                        pointBackgroundColor: "#FEB516",
                        pointBorderColor: "#FEB516",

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
    
async function loadCounselingAnalytics() {
    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/analytics/counseling`,
            {
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail ||
                "Unable to retrieve counseling analytics."
            );
        }

        displayCounselingChart(data);

    } catch (error) {
        console.error(
            "Counseling analytics error:",
            error
        );

        counselingChartContainer.textContent =
            "Unable to load counseling data.";
    }
}

function displayCounselingChart(data) {
    if (data.topics.length === 0) {
        counselingChartContainer.textContent =
            "No counseling data available.";

        return;
    }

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

    new Chart(
        counselingChartCanvas,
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

async function loadScholarshipAnalytics() {
    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/analytics/scholarships`,
            {
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail ||
                "Unable to retrieve scholarship analytics."
            );
        }

        displayScholarshipChart(data);

    } catch (error) {
        console.error(
            "Scholarship analytics error:",
            error
        );

        scholarshipChartContainer.textContent =
            "Unable to load scholarship data.";
    }
}


function displayScholarshipChart(data) {
    if (data.data.length === 0) {
        scholarshipChartContainer.textContent =
            "No scholarship funding data available.";

        return;
    }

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

    new Chart(
        scholarshipChartCanvas,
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

async function loadFoodAnalytics() {
    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/analytics/food`,
            {
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Unable to retrieve food analytics."
            );
        }

        displayFoodChart(data);

    } catch (error) {
        console.error("Food analytics error:", error);

        foodChartContainer.textContent =
            "Unable to load food distribution data.";
    }
}


function displayFoodChart(data) {
    if (data.data.length === 0) {
        foodChartContainer.textContent =
            "No food distribution data available.";

        return;
    }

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

    new Chart(
        foodChartCanvas,
        {
            type: "bar",

            data: {
                labels: labels,

                datasets: [
                    {
                        label: "Pounds of Food",
                        data: pounds,
                        backgroundColor: "rgba(254, 181, 22, 0.7)",
                        borderColor: "#FEB516",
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

async function loadSwipeAnalytics() {
    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/analytics/swipes`,
            {
                credentials: "include"
            }
        );
        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail ||
                "Unable to retrieve meal swipe analytics."
            );
        }

        displaySwipeChart(data);

    } catch (error) {
        console.error(
            "Meal swipe analytics error:",
            error
        );

        swipeChartContainer.textContent =
            "Unable to load meal swipe data.";
    }
}

function displaySwipeChart(data) {
    if (data.data.length === 0) {
        swipeChartContainer.textContent =
            "No meal swipe data available.";

        return;
    }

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

    new Chart(
        swipeChartCanvas,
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


async function loadWorkshopAnalytics() {
    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/analytics/workshops`,
            {
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail ||
                "Unable to retrieve workshop analytics."
            );
        }

        displayWorkshopChart(data);

    } catch (error) {
        console.error(
            "Workshop analytics error:",
            error
        );

        workshopChartContainer.textContent =
            "Unable to load workshop data.";
    }
}

function displayWorkshopChart(data) {
    if (data.data.length === 0) {
        workshopChartContainer.textContent =
            "No workshop data available.";

        return;
    }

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

    new Chart(
        workshopChartCanvas,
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


async function loadDashboardData() {
    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/usage/summary`,
            {
                credentials: "include"
            }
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

loadInsights();
loadDashboardData();
loadFoodAnalytics();
loadScholarshipAnalytics();
loadCounselingAnalytics();
loadFormAnalytics();
loadSwipeAnalytics();
loadWorkshopAnalytics();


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