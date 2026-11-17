// Essentials Hub Visualizations Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

const totalUsageContainer =
    document.getElementById("total-service-usage");

const topServicesContainer =
    document.getElementById("top-services");

const foodChartContainer =
    document.getElementById("food-chart-container");

const foodChartCanvas =
    document.getElementById("food-chart");



async function loadFoodAnalytics() {
    try {
        const response = await fetch(
            "http://127.0.0.1:8000/api/analytics/food"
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
loadFoodAnalytics();