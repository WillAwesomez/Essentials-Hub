// Essentials Hub environment configuration
// Local development calls the FastAPI server directly on port 8000.
// In production, API requests use the current site origin and are
// expected to be proxied by the hosting platform to the FastAPI backend.

window.ESSENTIALS_API_BASE =
    (
        window.location.hostname === "localhost"
        || window.location.hostname === "127.0.0.1"
    )
        ? "http://localhost:8000"
        : "";
