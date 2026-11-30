# SHILPSETU AI

**An AI-powered digital marketplace for empowering artisans and preserving Indian heritage.**

SHILPSETU AI is an artisan-first marketplace prototype designed to make digital selling easier for traditional craft makers. It brings artisan product listings and management together with buyer discovery and shopping workflows.

## What this prototype demonstrates

- Separate Buyer and Artisan experiences, with an Admin experience for demonstration.
- Product catalogue and product details for handmade Indian crafts.
- Product listing support with image and voice inputs.
- Hindi and English AI-assisted product descriptions and catalogue categorisation through optional Gemini API routes.
- Artisan pricing assistance and listing moderation support.
- Buyer product discovery, cart and order/customisation flows in the prototype UI.
- Browser-local demo workflows and example product data.

> **Prototype scope:** this is a frontend-led demonstration. Browser `localStorage` is used for several workflows. It is not a production marketplace backend; demo data should not be treated as real customer, payment, order or sales records.

## Technology

- HTML5, CSS3 and vanilla JavaScript for the web interface.
- Node.js for the lightweight local/Docker server.
- Server-side JavaScript API handlers in `api/` for optional Gemini-powered features.
- Browser `localStorage` for prototype data and demo interactions.
- Docker and Docker Compose for repeatable startup.

## Run locally

**Requirements:** Node.js 20.6 or newer.

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000).

The marketplace interface starts without an API key. Without `GEMINI_API_KEY`, live AI routes return a configuration message while the main interface remains available.

### Enable live Gemini AI (optional)

1. Copy `.env.example` to `.env`.
2. Add your own key to `GEMINI_API_KEY` in `.env`.
3. Start the app with:

```bash
npm run start:env
```

Never commit `.env` or expose an API key in frontend code. The repository includes `.env.example` only as a placeholder.

## Run with Docker Compose

Docker and the Docker Compose plugin are required.

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000). The container starts without a Gemini key. To enable live Gemini features, place a `.env` file beside `docker-compose.yml` with:

```env
GEMINI_API_KEY=your_key_here
```

Do not commit that `.env` file.

## Project structure

```text
.
├── api/                  # Server-side Gemini API handlers
├── assets/voice/         # Folder for demo voice assets
├── index.html            # Main SHILPSETU AI prototype interface
├── server.js             # Local/Docker HTTP server and API adapter
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

The UI references sample WAV recordings in `assets/voice/`. Those binary demo recordings are not included in this GitHub upload; the `assets/voice/README.md` explains where to add them from the supplied V35 project ZIP. The rest of the prototype UI can be opened without those sample recordings.

## API routes

- `GET /api/ai-status`
- `POST /api/catalog-ai`
- `POST /api/generate-description`
- `POST /api/generate-price`
- `POST /api/identify-product`
- `POST /api/moderate-listing`
- `POST /api/recommendations`

The AI handlers use the server-side `GEMINI_API_KEY` environment variable and do not return the key to the browser. The configured model is `gemini-3.5-flash-lite`.

## Notes for evaluators

- This repository is public for hackathon evaluation.
- The application listens on port `3000` inside Docker and serves the SHILPSETU AI interface at `/`.
- No secret is required to start the app and view the main screen.
- Live Gemini functionality requires the evaluator to provide their own API key; the team does not publish credentials.
- The prototype uses demo content and browser-local storage, not a production database or payment gateway.
- Docker image building has not yet been verified in this environment; use the included workflow checks to validate Node syntax and the HTTP startup path.

## Team

**Team THE HUSTLERS**  
Project: **SHILPSETU AI**
