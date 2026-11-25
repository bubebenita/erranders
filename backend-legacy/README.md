# Legacy backend archive

This directory contains the previous Supabase implementation copied out of the active application structure during the backend reset.

Contents include:
- Previous Supabase CLI configuration.
- Previous database migrations.
- Previous payment Edge Functions.
- Previous frontend Supabase client adapter.
- Previous Deno lockfile.

This archive is for inspection and historical reference only. It is not the active backend, is not a clean baseline, and must not be deployed or replayed blindly.

The hosted Supabase project and its database were not changed by this repository cleanup. The archive also does not guarantee that every historical migration accurately represents the current hosted schema. If useful logic is needed, review it, redesign it and implement it as a new migration in the new backend project.
