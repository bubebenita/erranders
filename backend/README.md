# Erranders backend — fresh implementation

This folder is the clean starting point for the new backend. The previous implementation has been moved to `backend-legacy/` and is retained only as historical reference.

## Before implementation

1. Review the existing frontend routes, pages, components, forms and current demo data.
2. Confirm the product requirements and unresolved decisions with the frontend owner.
3. Propose the backend stack and architecture before writing migrations or production services.
4. Agree on API contracts, authentication/session behavior, role permissions, error formats and realtime events.
5. Work in a separate development environment. Do not modify or delete the existing hosted database or its data as part of this repository cleanup.

## Frontend facts

- App: React + TypeScript + Vite.
- Routing: React Router.
- Existing roles represented in the UI: customer, tasker, business and admin.
- Current auth provider: `src/context/AuthContext.tsx`.
- Current auth is explicitly demo-only. It simulates sign-in/registration and stores a demo user in localStorage.
- Route guards in `src/components/auth/ProtectedRoute.tsx` are UI navigation guards only; they are not authorization.
- `src/lib/authUtils.ts` maps roles to dashboard routes.
- The previous Supabase client adapter was not wired into the current frontend flow and has been archived.

## Product capabilities to support

- Student account registration and verification, with manual review where required.
- Separate tasker application and admin approval; only approved taskers can accept work.
- Customer-created tasks with customer-proposed pricing.
- Tasker offers and price negotiation.
- Automatic matching and manual task browsing.
- Matching based on task location/service zone, task category, approval and availability.
- Atomic task assignment so a task cannot be claimed twice.
- Payment initiation, provider-side verification, webhook processing, refunds and auditable financial records.
- Task lifecycle, cancellation and dispute handling.
- Task-related messaging, notifications and reviews.
- Admin user, verification, task, dispute and platform management.

Confirm the final product rules with the frontend owner before treating this list as a frozen contract.

## Suggested implementation order

1. Architecture proposal and API contract.
2. Database schema and migrations.
3. Authentication, profiles, roles and server-side authorization.
4. Student verification and tasker approval.
5. Task creation, offers, negotiation and atomic assignment.
6. Task lifecycle, cancellation and disputes.
7. Payment provider integration and ledger.
8. Messaging, notifications and reviews.
9. Admin operations, automated tests and deployment documentation.

## Integration rules

- Preserve the existing frontend UI and routes unless changes are agreed first.
- Replace demo auth behind a clearly defined frontend adapter; avoid spreading provider-specific calls across page components.
- Never trust role values, prices, task status changes or payment confirmations supplied only by the browser.
- Keep service credentials and payment secrets server-side.
- Document every endpoint/event with request, response, errors and authorization requirements.
- Provide migrations, seed instructions, environment variable names (never secret values), tests and local setup steps.
- Use a separate development project/database. Do not reset, drop or overwrite the existing hosted Supabase project or its records.

## Legacy reference

See `backend-legacy/README.md` before consulting archived code. Legacy migrations are historical artifacts and must not be blindly replayed against a new database.
