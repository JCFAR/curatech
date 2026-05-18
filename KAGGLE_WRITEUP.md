# Kaggle Writeup - CuraTech

## Project Summary

CuraTech is an AI-assisted wound monitoring app built for caregivers and healthcare professionals. It organizes patient records, wound photos, clinical controls, consent, AI analysis, follow-up comparisons, and PDF reports in one workflow.

The project was inspired by a real experience: Aurora's recovery after heart surgery. During care, wound photos were taken repeatedly, but they were difficult to track in a clear clinical timeline. CuraTech addresses that gap by turning wound images into structured follow-up data.

Demo: https://curatech-289ec.web.app

Video: https://youtu.be/NVqmihwKgxI

Repository: TODO_ADD_GITHUB_URL

## Problem

Wound monitoring is visual and longitudinal. A single image can be useful, but the most important signal is often how a wound changes over time.

Common issues:

- Photos are scattered across phones and chats.
- There is no standardized wound timeline.
- Follow-up depends on manual comparison.
- Sensitive images may be shared through unsafe channels.
- Caregivers and clinical teams need clearer communication.

## Solution

CuraTech provides:

- Patient and wound management
- Consent before photographic analysis
- Initial wound image analysis
- Follow-up analysis using previous metrics
- Clinical dashboard and timeline
- PDF report generation
- Local-first AI analysis with Gemma 4 through Ollama
- Demo fallback for judge evaluation

## How Gemma 4 Is Used

CuraTech uses Gemma 4 multimodal through an Ollama-compatible endpoint.

Model:

```txt
gemma4:e2b
```

Endpoint:

```txt
http://localhost:11434/api/chat
```

Workflow:

1. The app receives or captures a wound image.
2. The image is converted to base64.
3. The image and a clinical prompt are sent to Gemma 4 through Ollama.
4. Gemma 4 returns structured JSON.
5. The app renders and stores the clinical result.

The structured output includes wound summary, tissue, edges, periwound skin, warnings, wound classification, granulation percentage, wound area estimate, and a suggested care plan.

For follow-up controls, CuraTech sends current context and previous metrics so the model can classify progress as improving, stagnant, or worsening.

## Architecture

Frontend:

- React
- TypeScript
- Vite

Backend and data:

- Firebase Auth
- Firestore
- Firebase Storage

AI:

- Ollama-compatible local endpoint
- Gemma 4 model variant
- Demo fallback service for unavailable local model environments

Reporting:

- `@react-pdf/renderer`

## Responsible AI and Privacy

CuraTech is designed as a support tool, not a diagnostic replacement. The app frames AI output as clinical observation support that must be reviewed by a healthcare professional.

Privacy choices:

- Local-first analysis when Ollama is available.
- No unnecessary third-party image API for wound photos.
- Consent flow before photographic analysis.
- Demo mode avoids requiring judges to process real patient data.

Limitations:

- Image quality affects analysis.
- Wound area estimation requires a reliable visual reference.
- Outputs must be reviewed by clinicians.
- The app is not a medical device or replacement for professional diagnosis.

## Demo Mode

If Ollama or the model is unavailable, CuraTech uses pre-generated realistic analysis from `services/demoModeService.ts`. This lets judges test the full product experience without local hardware requirements.

The UI includes a Gemma status badge that communicates whether the app is connected to local Gemma 4 or running in demo mode.

## Impact

CuraTech can help families, caregivers, nurses, and clinical teams by making wound evolution easier to see, document, and communicate. The goal is to provide clarity during vulnerable moments and support earlier recognition of meaningful changes.

## Attribution

Gemma is a trademark of Google LLC. CuraTech is an independent project created for the Kaggle Gemma 4 Good Hackathon and is not endorsed by or affiliated with Google.
