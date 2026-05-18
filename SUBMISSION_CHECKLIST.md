# Submission Checklist

## Required before publishing

- [ ] Rotate/revoke the Firebase service account key that was previously stored locally.
- [ ] Confirm no private service account JSON files are present in the repository.
- [ ] Confirm `.env.local` is not committed.
- [ ] Add Firebase web app values only through `.env.local` or deployment secrets.
- [ ] Run `npm run build`.
- [ ] Test "Quick Access (Judges / Demo)" flow.
- [x] Upload the final video to YouTube as public or unlisted, depending on Kaggle rules.
- [ ] Replace `TODO_ADD_GITHUB_URL` in `YOUTUBE_DESCRIPTION.md`.
- [x] Replace `TODO_ADD_DEMO_URL` if a hosted demo is available.
- [ ] Publish GitHub repository.
- [ ] Add Kaggle writeup content from `KAGGLE_WRITEUP.md`.
- [x] Add CC-BY 4.0 license for the hackathon submission.

## Recommended final checks

- [ ] README has correct model name: `gemma4:e2b`.
- [ ] README includes Gemma attribution.
- [ ] Demo mode works when Ollama is unavailable.
- [ ] Local mode works when Ollama and `gemma4:e2b` are running.
- [ ] Firebase Storage rules only allow authenticated user access.
- [ ] YouTube description includes Gemma attribution.
