# Backend Notes

## Access Model

MoimPick uses server-only Supabase access for the MVP.

The browser never receives the Supabase service role key. All database reads and writes go through Next.js server components or API routes, where requests are validated with zod before touching Postgres.

This is simpler than client-side RLS for the first MVP because guests vote without login, and the app still needs to distinguish participants by generated participant ids rather than auth users. RLS is enabled in the schema with no public policies, so direct browser access is blocked by default. A later authenticated or anonymous-key client can add narrow RLS policies when needed.

Required environment variables:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

Optional:

- `NEXT_PUBLIC_APP_URL` for absolute share/admin URLs in API responses.
- `KAKAO_REST_API_KEY` for Kakao Local API place search.

## Admin Token

Admin tokens are generated once when an event is created. Only the SHA-256 hash is stored in `events.admin_token_hash`; the raw token is returned to the creator once in the create response.

## Vote Semantics

Duplicate nicknames are allowed. A participant is identified by `participants.id`.

Date and location votes use composite primary keys:

- `date_votes(participant_id, date_option_id)`
- `location_votes(participant_id, location_option_id)`

The vote API upserts on those keys, so the same participant can change a vote without creating duplicates.

## Place Search Provider

Place search is separated behind a provider interface:

- `app/lib/place-providers/types.ts`
- `app/lib/place-providers/kakao.ts`

The app currently uses Kakao Local API because Korean users are the first priority and queries such as "강남역 맛집" or "성수 카페" work well there. The client calls only `GET /api/places/search?q=...`; the Kakao REST API key stays on the server in `KAKAO_REST_API_KEY`.

Search results are normalized into:

- `name`
- `address`
- `lat`
- `lng`
- `provider`
- `placeId`
- `category`
- `url`

Google Places can be added later by implementing the same `PlaceSearchProvider` interface and swapping the default provider factory.
