# CuraTech - AI Wound Monitoring with Gemma 4

CuraTech is a privacy-first clinical support app for wound monitoring. It helps caregivers and healthcare professionals organize patients, wound records, photographic controls, consent, AI-assisted analysis, follow-up comparisons, and PDF-ready clinical reports.

This project was created for the Kaggle Gemma 4 Good Hackathon and was inspired by a real family experience during Aurora's recovery from heart surgery.

Demo: https://curatech-289ec.web.app

Video: https://youtu.be/NVqmihwKgxI

Repository: https://github.com/JCFAR/curatech

## Why CuraTech

Wound follow-up often depends on photos taken over days or weeks. In real care settings, those images can end up mixed with personal photos, without a clear timeline, structured metrics, or objective comparison between controls.

CuraTech turns scattered wound photos into a structured clinical workflow:

- Patient and wound organization
- Signed consent before photographic analysis
- Initial wound analysis from an image
- Follow-up comparison against previous records
- Clinical warnings and care plan suggestions
- Timeline and dashboard views
- PDF report generation for documentation

## Gemma 4 Integration

CuraTech uses Gemma 4 multimodal through Ollama for local wound image analysis.

Current model identifier:

```txt
gemma4:e2b
```

The app sends the wound image as base64 plus a clinical prompt to an Ollama-compatible chat endpoint:

```txt
http://localhost:11434/api/chat
```

Gemma 4 returns structured JSON that the app stores and renders as clinical UI:

- Summary
- Tissue description
- Wound edges
- Periwound skin
- Warning
- Wound classification
- Estimated granulation percentage
- Estimated wound area
- Cleaning, dressing, and frequency plan

For follow-up records, CuraTech compares the current evaluation with previous metrics to classify progress as improving, stagnant, or worsening.

## Demo Mode

Judges may not have Ollama or the model installed locally. For that reason, CuraTech includes a demo fallback.

If the app cannot reach Ollama or the model is unavailable, it returns realistic pre-generated analysis from `services/demoModeService.ts`. This allows reviewers to test the complete workflow without GPU setup.

The UI badge indicates whether the app is running with local Gemma 4 or demo mode.

## Tech Stack

- React 19
- TypeScript
- Vite
- Firebase Auth
- Firestore
- Firebase Storage
- Ollama-compatible local AI endpoint
- Gemma 4 model variant
- `@react-pdf/renderer` for report generation
- Capacitor Android project scaffold

## Run Locally

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy the example environment file:

```bash
cp .env.example .env.local
```

Fill in the Firebase web app configuration values:

```txt
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
```

Optional remote Ollama-compatible endpoint:

```txt
VITE_OLLAMA_REMOTE_URL=
```

When `VITE_OLLAMA_REMOTE_URL` is empty, the app uses local Ollama at `http://localhost:11434`.

### 3. Start Gemma 4 with Ollama

Install Ollama and pull/run the model used by CuraTech:

```bash
ollama run gemma4:e2b
```

If the model is not available in your environment, the app will still work in demo mode.

### 4. Start the app

```bash
npm run dev
```

Open:

```txt
http://localhost:5173
```

Use the "Quick Access (Judges / Demo)" button on the login screen to enter the demo flow.

## Build

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Privacy and Safety

CuraTech is designed as a clinical support tool, not as a diagnostic replacement. AI-generated outputs should be reviewed by qualified healthcare professionals.

Sensitive wound photos are processed through a local-first architecture when Ollama is available. Demo mode exists only to let judges evaluate the workflow without local model setup.

Do not commit `.env.local`, Firebase service account files, or other private credentials.

## Attribution

Gemma is a trademark of Google LLC. CuraTech is an independent project created for the Kaggle Gemma 4 Good Hackathon and is not endorsed by or affiliated with Google.

## License

This hackathon submission is licensed under CC-BY 4.0. See `LICENSE`.
