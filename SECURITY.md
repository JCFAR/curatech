# Security Notes

Do not commit secrets, service accounts, private keys, or local environment files.

Ignored local files include:

- `.env`
- `.env.local`
- `.env.*`
- `*admin*.json`
- `*service-account*.json`
- `firebase-service-account*.json`
- `google-application-credentials*.json`

If a Firebase service account key has ever been committed or shared, revoke it in Google Cloud IAM and create a new key only if needed.

Firebase web API keys are not equivalent to private service account keys, but they should still be configured through environment variables for clean deployment and easier rotation.

Gemma is a trademark of Google LLC. CuraTech is an independent project and should not imply endorsement by Google.
