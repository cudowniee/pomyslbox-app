# PomyslBox — API Starter

Minimalny starter **Next.js + Supabase** z gotowymi endpointami i prostymi stronami:
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET  /api/v1/companies/[slug]`
- `GET  /api/v1/companies/[slug]/ideas`
- `POST /api/v1/companies/[slug]/ideas`
- `POST/DELETE /api/v1/ideas/[id]/vote`

## Szybki start (Vercel + Supabase)
1) Supabase → utwórz projekt → skopiuj `PROJECT_URL`, `ANON_KEY`, `SERVICE_ROLE_KEY`.
2) Supabase → SQL → uruchom `supabase/schema.sql`.
3) Zrób repo na GitHub i wgraj całą zawartość tego folderu.
4) Vercel → Importuj repo → dodaj zmienne env z `.env.example`.
5) Odwiedź `/signup` i utwórz pierwszą firmę.

> Pakiet z dnia: 2025-10-30
