# FoodRun — Frontend Application

This directory contains the complete, decoupled frontend application for FoodRun.

## Operational Modes
The application supports two operational modes configured in `js/config/app-config.js`:
* **`demo` (Default):** Operates 100% in the browser using static JSON mock data (`data/*.json`) and temporary client storage (`localStorage`). No PHP backend or database required.
* **`api`:** Directs all data requests to the future PHP REST API (`API_BASE_URL`).

## Quick Start (Local Static HTTP Server)
Because modern browsers require HTTP/HTTPS to load ES Modules and JSON datasets, serve this directory using a local static server:

```bash
# Using Node.js
npx serve frontend

# Or using Python
python -m http.server 3000 --directory frontend
```
Then open: `http://localhost:3000` (or `http://localhost:3000/pages/demo.html` for the complete Demo Presentation Hub).

For complete architecture details, deployment guides, and credentials, see the root [README.md](../README.md).
