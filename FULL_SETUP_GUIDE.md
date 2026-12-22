# Standalone WhatsApp Bulk Marketing

This is a separate, reusable edition of the supplied WhatsApp project. It retains the original React/Vite frontend and Python/FastAPI/PostgreSQL marketing functionality, without the lead qualification bot.

## Included
- Administrator login, session cookies, CSRF protection
- Marketing template listing/creation and image/video sample media
- Contacts management, CSV import/export, segmentation, tags, archive/restore, campaign history, consent and unsubscribe handling
- Campaign draft/content management, test messages, bulk launch, schedule, unschedule, pause/resume/cancel, progress and delivery reports/CSV
- Marketing overview and campaign reply inbox with manual replies (including the existing reply-window and template checks)
- Meta webhook signature validation, account/phone-number filtering and delivery-status tracking

Excluded: lead manager, sales team, CRM sync, qualification bot, general lead inbox, follow-up workflows, campaign response automation and global automatic responses. Unrelated messages do not trigger a bot. The campaign reply inbox shows campaign-related replies; unrelated inbound events are recorded but are not shown in a separate general inbox.

Generic contact types: unclassified, customer, prospect, partner, supplier, other. Use tags to create finer industry-specific segments.

## Important account isolation

Do not change the original deployment. Create a new Git repository, database, backend service, frontend deployment and Meta app/WhatsApp configuration for this brand. Do not copy another brand's contacts or marketing permissions. The backend rejects an existing qualification database and binds newly initialized databases to their WhatsApp Business Account ID and Phone Number ID. Changed account IDs require a fresh database. Use PostgreSQL with UTF-8 and its default public search path.

The original production limits are retained: pilot max 10 recipients per campaign, production max 100 recipients per campaign and 100 attempts per rolling 24 hours, minimum 5 seconds between bulk attempts, and no repeated production targeting of the same contact during the prior 24 hours. These are application guardrails, not Meta account limits or an assurance of delivery.

All bulk and production sending are OFF by default. One-to-one test messages require an allowlisted opted-in contact; campaign replies observe the original consent and 24-hour reply-window checks.

## Recommended local setup (Windows, Docker Desktop)

1. Extract the ZIP and open PowerShell in this folder.
2. Copy the sample configuration:

   ```powershell
   Copy-Item .env.example .env
   Copy-Item backend/.env.example backend/.env
   Copy-Item frontend/.env.example frontend/.env
   ```

3. Edit root `.env`: enter a unique long **alphanumeric** database password and the new brand name as `VITE_BRAND_NAME`. The local UI is at port 8085 by default. If you change WEB_PORT, add the new origin to backend ADMIN_ALLOWED_ORIGINS. If running multiple deployments locally, use a unique Compose project name with `docker compose -p brandname` on every command.

4. Fill in the new brand's Meta credentials in `backend/.env`:

   | Variable | Meaning |
   |---|---|
   | WHATSAPP_ACCESS_TOKEN | New brand's WhatsApp access token with relevant permissions |
   | WHATSAPP_PHONE_NUMBER_ID | Meta Phone Number ID (not the displayed phone number) |
   | WHATSAPP_BUSINESS_ACCOUNT_ID | New brand's WhatsApp Business Account ID (WABA ID) |
   | META_APP_ID | New Meta app ID |
   | META_APP_SECRET | New Meta app secret |
   | WHATSAPP_VERIFY_TOKEN | Your own unique random webhook verification secret |
   | WHATSAPP_API_VERSION | API version supported by your app (example retains original project's version) |
   | ADMIN_USERNAME | New administrator username |
   | ADMIN_PASSWORD_HASH | Argon2 hash generated below |
   | ADMIN_ALLOWED_ORIGINS | Exact frontend origins allowed to use browser sessions |
   | CAMPAIGN_TEST_NUMBERS | Comma-separated allowed test recipients, including country code, no plus sign |

   Docker Compose supplies DATABASE_URL for its own database. Do not put another brand's database URL here. For manual deployment use the new database's URL.

5. Generate an administrator hash (the password is not printed or stored):

   ```powershell
   docker compose build backend
   docker compose run --rm --no-deps backend python generate_admin_hash.py
   ```

   Copy the resulting full ADMIN_PASSWORD_HASH line into backend/.env. Do not share the password, token or secrets in chat or commit them to Git. Admin password hashes entered directly in a hosting dashboard should omit the surrounding dotenv single quotes.

6. Start the isolated app:

   ```powershell
   docker compose up --build -d
   docker compose logs -f backend
   ```

   Open http://localhost:8085/ and log in. Backend health via http://localhost:8085/api/health. The local frontend proxy also exposes /webhook/whatsapp for local development, but Meta cannot reach localhost without a suitable public HTTPS endpoint.

7. Stop locally with `docker compose down` (database is retained). Do not use `down -v` unless intentionally deleting this brand's database.

If changing the brand name after a build, edit .env and rebuild the frontend with `docker compose up -d --build frontend`.

## Manual local development (without Docker)

Use Python 3.12+, Node 24+, FFmpeg/FFprobe on PATH, and a new running PostgreSQL database. Copy the two .env.example files to their respective .env files and configure them, including the actual DATABASE_URL and the Argon2 hash.

Backend PowerShell terminal:

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python generate_admin_hash.py
# Enter the printed hash into backend/.env before startup.
uvicorn main:app --host 127.0.0.1 --port 8000
```

Frontend PowerShell terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Visit the Vite URL (usually http://localhost:5173/). Use localhost consistently. The frontend's same-origin /api proxy points at BACKEND_URL in frontend/.env, defaulting to http://127.0.0.1:8000. It must never point to the original brand's backend.

## Separate cloud deployment (Railway + Vercel example)

1. Deploy backend/ to a new backend service and provision a fresh PostgreSQL service. The backend Dockerfile includes FFmpeg and timezone data. Backend runs uvicorn on port 8000; expose/target that port or configure the platform's port accordingly. Add backend/.env.example variables in hosting settings, with the correct new DATABASE_URL and safe real credentials.
2. Deploy frontend/ to a new Vercel project. From frontend/, generate a new per-project rewrite file:
   ```powershell
   node scripts/configure-vercel.mjs https://YOUR-NEW-BACKEND-HOST
   ```
   Commit the resulting vercel.json to the new repository. Configure VITE_BRAND_NAME as a frontend build variable. Keep all Meta and database secrets on the backend service only.
3. Set ADMIN_ALLOWED_ORIGINS on the backend to the new frontend HTTPS origin. The frontend uses a same-origin /api proxy for cookies, CSV downloads and media. Do not swap this proxy for direct API calls without redesigning session and media handling.
4. In the new Meta app, configure the WhatsApp webhook callback using the new backend's public HTTPS URL plus /webhook/whatsapp. Set the verification token equal to WHATSAPP_VERIFY_TOKEN, subscribe to WhatsApp messages events and connect the new WABA/phone number. Use the new brand's correct approved templates.
5. Replace the original brand's privacy policy and data deletion pages with genuine new-brand policies/URLs; those old files were intentionally not copied. Supply applicable contact information and disclosures before publishing the new Meta app. Confirm the new brand's Meta permissions, verification requirements, billing, limits and policies in its own account.
6. Verify /health and login, create a draft, use your own opted-in test number and validate the test delivery, read status and inbound reply. No production deployment or live message was performed as part of this refactor.

## Controlled sending

- First add a contact that already opted in to receive WhatsApp marketing from this brand.
- Add your authorized test contact number to CAMPAIGN_TEST_NUMBERS. Test-send does not require bulk to be enabled.
- Enable a pilot only after a test works: CAMPAIGN_BULK_ENABLED=true, CAMPAIGN_SEND_MODE=pilot, CAMPAIGN_PRODUCTION_ENABLED=false. Restart the backend and select only allowlisted recipients.
- To enable production later, explicitly set CAMPAIGN_BULK_ENABLED=true, CAMPAIGN_SEND_MODE=production, CAMPAIGN_PRODUCTION_ENABLED=true and restart. Use only approved templates, valid permissions, and opted-in contacts; honor opt-outs. Existing application caps remain in place.

## Verification

Frontend: `npm ci`, `npm run build`, and `npm run lint` completed. Lint reported pre-existing React effect/purity and unused-variable warnings; no build errors.

Backend: Python compilation, FastAPI import, and OpenAPI inspection completed. The integration test in backend/tests/test_marketing.py was run against a fresh local PostgreSQL 16 database with all external Meta API requests mocked/blocked. Covered startup and isolation, login/CSRF, contact opt-in, draft, disabled sending, test-send, schedule/unschedule, pause/resume, mocked bulk send, signed account-scoped webhooks, duplicate reply handling, STOP, reports and overview.

To rerun the integration test, install httpx in your backend environment, set MARKETING_TEST_DATABASE_URL to a **new disposable empty** PostgreSQL UTF-8 database, and run from backend/:
```powershell
pip install httpx
$env:MARKETING_TEST_DATABASE_URL = "postgresql://user:password@localhost:5432/disposable_test_db"
python -m unittest discover -s tests -v
```
Do not use a production database. A real Meta token, live delivery, media upload and cloud deployment are not tested. Docker Compose files were prepared, but Docker was unavailable in the verification environment.

## File layout
```
backend/             FastAPI, PostgreSQL, template and campaign services
backend/.env.example
backend/tests/       Mocked-Meta integration test
frontend/            React/Vite marketing dashboard
frontend/.env.example
frontend/scripts/    Per-brand Vercel proxy setup
compose.yaml         Separate local PostgreSQL, API and web services
.env.example         Docker database password and brand label
```
