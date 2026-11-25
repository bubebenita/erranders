# Erranders

Erranders is a campus-focused errands and services marketplace. The current repository contains the React frontend and a demo-mode authentication flow. Backend implementation is being restarted separately.

## Current status

- Frontend: existing React + TypeScript + Vite application.
- Authentication: demo-only, stored in browser localStorage. It is not production authentication.
- Backend: fresh implementation pending. See [backend/README.md](backend/README.md).
- Previous Supabase implementation: preserved in [backend-legacy/](backend-legacy/) for reference only. It is not the active backend and must not be deployed as the new implementation.

## Local development

```bash
npm install
npm run dev
```

## Validation

```bash
npm run build
npm run lint
```

## Important

Keep frontend pages, components, styles, assets and route behavior intact while backend integration is planned. Do not use demo authentication or localStorage as a security boundary. Backend authorization must be enforced server-side.
