# SmartAutos – Implementation Plan (from SRS v1.0 + SDD v1.0)

## 0. Where the project stands

| Layer (SDD §3.1) | Status |
| :--- | :--- |
| Presentation (React + Vite + Tailwind) | **Done in demo mode.** All 20 use cases, 3 layouts, ~60 routes. |
| Application (Node/Express `/api/v1`) | **Not started.** |
| Data (MongoDB, image storage) | **Not started.** Data lives in `localStorage` via `src/mocks/initialData.js`. |
| AI services (6 × FastAPI) | **Not started.** Simulated with rules in `src/services/aiEngine.js`. |
| External (payment sandbox, email, LLM API) | **Not started.** |
| DevOps (Docker, Git, tests, backups) | **Not started.** The folder is not a git repository yet. |

**Important finding:** the pages do **not** call `src/services/*.js`. Every action goes through
`src/context/AppContext.jsx` (`loginUser`, `saveSellerListing`, `placeOrder`, …), which changes
mock state directly. The `services/` files are thin stubs. So connecting the backend means
**rewriting the inside of each AppContext action** to call the matching service when
`DATA_MODE === 'api'`. The function names and return shapes stay the same so the pages don't change.
Setting `VITE_DATA_MODE=api` on its own does nothing useful today.

What is left to build:
1. Express + MongoDB backend
2. Six AI services
3. Frontend wiring
4. Infrastructure, tests and AI evaluation

---

## 1. Target repository layout

```
smartAutos/
├── frontend/              ← move the current Vite app here
├── backend/               ← Node.js + Express + Mongoose
│   ├── src/
│   │   ├── config/        env, db, logger
│   │   ├── middleware/    auth(JWT), requireRole, validate, rateLimit, errorHandler, upload
│   │   ├── modules/       auth, users, garage, catalogue, listings, search, cart, orders,
│   │   │                  reviews, payments, requests, wishlist, notifications, compare,
│   │   │                  advisor, admin, audit, stats
│   │   │   └── <module>/  model.js · routes.js · controller.js · service.js · schema.js
│   │   ├── ai/            AIServiceClient.js (timeouts, fallbacks, logging, health)
│   │   ├── jobs/          requestExpiry.js, wishlistAlerts.js, emailRetry.js
│   │   └── app.js / server.js
│   ├── migrations/        migrate-mongo scripts (MNT-4)
│   ├── seed/              ports src/mocks/initialData.js into MongoDB
│   └── tests/             Jest + Supertest + mongodb-memory-server
├── ai-services/
│   ├── common/            schemas, logging, health, auth key
│   ├── compatibility/  condition/  pricing/  fraud/  recommender/  summarizer/
│   ├── training/          notebooks + scripts per model
│   └── eval/              scripts that produce AIQ-1…AIQ-4 numbers
├── docker-compose.yml     mongo, backend, 6 ai services, frontend(nginx), caddy(HTTPS)
└── docs/                  SRS, SDD, test report, AI evaluation report
```

---

## 2. Backend (Node.js / Express / MongoDB)

**Libraries:** express, mongoose, zod (validation), jsonwebtoken, bcrypt, helmet, cors,
express-rate-limit, express-mongo-sanitize, multer + sharp (uploads), nodemailer (Mailtrap or
Ethereal in dev), node-cron, pino (logs with passwords and tokens redacted, SEC-2), migrate-mongo.

**Common API contract (SI-1):** every error is `{ code, message, details }`, which is the shape
`apiClient.normalizeApiError` already expects. Lists are paginated as `?page=&limit=` and return
`{ items, page, total }`. Protected routes take `Authorization: Bearer <jwt>`.

### 2.1 Collections (SDD §5.1)
`User` (roles[], status, failedAttempts, lockUntil, embedded `cart[]`, notificationPrefs) ·
`Vehicle` (owner, make/model/year/variant, isDefault) · catalogue: `VehicleModel`, `Category`,
`Brand`, `Fitment` (category/partNumber → make, model, yearFrom–yearTo, variant) ·
`VehicleAdditionRequest` · `Listing` (status: Draft / Published / HeldForReview / Rejected /
Paused / OutOfStock / Removed, fraudScore, riskLevel, isUniversal, declaredFitments[]) ·
`ListingImage` (url, pHash, seller) · `ConditionReport` (listing, version, detections[], grade,
confidence) · `PriceSuggestion` · `FraudFlag` (reason, riskLevel, reviewStatus) ·
`Order` + embedded `items[]` (unitPrice snapshot) · `Review` (unique on orderItem) ·
`WishlistItem` (priceAtAdd, alertPrefs) · `PartRequest` (expiresAt = +30 days) ·
`RequestOffer` · `Notification` · `AdviceSession` · `AuditLog` (insert-only) · `AiCallLog` (AIQ-5).

**Indexes:** text index on listing title, brand and partNumber; `{status, category, price}`;
`{pHash}`; `{make, model, yearFrom, yearTo}` on Fitment; TTL or cron on PartRequest.expiresAt.

**AuditLog append-only (BR-17):** the model exposes only `create()` and finds. A Mongoose
pre-hook rejects `update*`, `delete*` and `replace*`. Create a MongoDB user with insert/find
privileges only on that collection.

### 2.2 Endpoints per module
Reuse the paths already defined in `frontend/src/services/*.js`. Those files are the contract,
including the ones marked `[PROPOSED]`.

| Module | Key rules to enforce on the server |
| :--- | :--- |
| auth | bcrypt, email verify token (24 h), lockout after 5 failures for 15 min, single-use reset token, JWT expiry, rate limits (SEC-4) |
| users / garage | seller activation requires phone (BR-2); switch role; garage CRUD; one default vehicle |
| listings | verified seller only (BR-1); image count rules (1 for New, 3 for Used/Refurb, max 8, JPG/PNG, size limit) (BR-3); create pipeline = Algorithm 6.3; edits re-run fraud scoring; pause, reactivate, delete |
| search | Algorithm 6.4: Published + stock > 0, keyword, filters, vehicle filter via Fitment, sort, **20 per page** (match SDD) |
| cart / orders | Algorithm 6.10: re-check status, stock and price at checkout; Mongo **transaction** for stock decrement; state machine of Algorithm 6.11; restore stock on cancel/decline (BR-13); seller sees delivery address only for own items (BR-18) |
| payments | sandbox gateway: initiate, then a webhook with signature check; never store card data (BR-16) |
| reviews | only for a Completed order item, once (BR-14); recalculate seller and listing rating |
| requests | Algorithm 6.12: matching by category, keywords and fitment; notify without buyer PII; offers; daily expiry cron; re-match on every publish (FR-M8-07) |
| wishlist | Algorithm 6.13: hooks on price/stock change, dedupe one alert per event per channel, within 10 min (PER-6) |
| notifications | Algorithm 6.17: save in-app, email per prefs, retry queue on failure |
| admin | users (suspend/reactivate/roles), moderation (approve, reject, request changes, remove), catalogue and fitment CRUD with active-listing guard, stats with date filter, AI monitoring, audit log on **every** admin action |

### 2.3 AIServiceClient (MNT-1, BR-19, REL-1, AIQ-5)
A single class handles all six services. Each call has:
- a per-service timeout: compat 3 s, pricing 5 s, condition 15 s, fraud 30 s, LLM 15 s;
- one retry, logging to `AiCallLog`, and a health ping used by `/admin/ai-monitoring`;
- a defined fallback when the call fails:

| Service | Fallback |
| :--- | :--- |
| compatibility | seller-declared fitment + "Service unavailable" |
| condition | "Not analyzed" (manual entry) |
| pricing | "Not enough data / enter manually" |
| fraud | **HeldForReview** |
| recommender | category browsing |
| summarizer | table without summary |

The admin "Demo Outage" toggle becomes a real per-service `enabled` flag in the DB. Changing
it writes to the audit log (BR-17).

---

## 3. AI services (Python 3.11 + FastAPI)

Each service has the endpoints `POST /predict`, `GET /health` and `GET /version`, and is
protected by an internal API key. The services share one repo folder and run as six containers.
`aiEngine.js` is the reference for each service's input and output: port its logic first, then
replace it with models.

| # | Service | Approach (realistic for an FYP) | Data needed | Target |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Compatibility** (M4) | Deterministic rule engine over fitment records sent by the backend: match → Compatible, record for other vehicle → Not compatible, none → Uncertain. Optional: fuzzy part-number normalisation. | Fitment table for popular PK cars (Corolla, Civic, City, Mehran, Alto, Cultus, Swift, WagonR, Hilux…) from OEM and aftermarket catalogues | AIQ-1 ≥ 85%, Uncertain is never shown as Compatible |
| 2 | **Condition analyzer** (M5) | ① OpenCV quality gate: Laplacian-variance blur, mean brightness, min resolution, and a lightweight "is a car part" classifier (fine-tuned MobileNet or a CLIP zero-shot score). ② **YOLOv8n/s** (Ultralytics) fine-tuned for rust / scratch-dent / crack with bounding boxes. ③ Rule-based grade (Excellent, Good, Fair, Poor) from detection count, area and confidence. | Public car-damage sets (e.g. CarDD; Roboflow rust/crack sets) **plus ~300–600 of your own labelled part photos** (scrapyards, workshops), labelled in Roboflow or CVAT | AIQ-2 F1 ≥ 0.60 |
| 3 | **Price estimator** (M6) | scikit-learn `GradientBoostingRegressor` / `RandomForest` on brand, category, condition, grade, warranty, make, model and year; min/max from quantile regression or ± residual spread; return top feature importances as "factors" and comparable listing IDs; "Not enough data" below N comparables. | 1,500–3,000 PKR price records collected by hand from public listings (follow each site's terms) plus your seed data | AIQ-3 MAPE ≤ 30% |
| 4 | **Fraud detection** (M7) | `imagehash` pHash with Hamming distance ≤ 8 against other sellers' hashes (BR-8); keyword and regex rules plus a small TF-IDF + LogisticRegression text model; price z-score versus the estimator range; weighted sum mapped to Low/Medium/High. | ~100 synthetic or known fake listings for the test set | AIQ-4 recall ≥ 70% |
| 5 | **Recommender** (M10) | LLM API with structured JSON output (`causes[]`, `relevance`, `partCategories[]`, `safetyCritical`); strip PII before sending (SI-4); a hard-coded safety-critical keyword list (brakes, steering, airbags, tyres…) **overrides** the model; backend maps categories to compatible listings. | Prompt + ~30 test problems | Qualitative + safety-flag recall |
| 6 | **Comparison summarizer** (M11) | LLM given **only** the table JSON; post-check that every number or spec in the summary appears in the input, otherwise drop the summary (BR-12). | — | 0 invented specs on the test set |

Any current LLM API works for services 5 and 6. Keep the provider behind an interface so it can
be swapped, and keep the key only in the AI service's env.

**Start collecting and labelling data now.** Model training is the step that takes longest,
not the code.

---

## 4. Frontend integration

1. Move the app to `frontend/` and implement every stub in `services/*.js` (most already have the axios call).
2. Refactor `AppContext.jsx` one domain at a time: `if (DATA_MODE === 'api') { await service…; refetch } else { existing mock code }`.
   Keep mock mode working for demos and fallback.
3. Add server-state loading (initial fetch of catalogue, listings, cart, notifications) and loading/error states. TanStack Query is optional but makes this easier.
4. Store the JWT in memory plus a refresh-token httpOnly cookie, instead of `sessionStorage`.
5. Use real multipart image upload with progress (PER-3 progress indicator).
6. Change `ShopPage` `PAGE_SIZE` to 20 to match SDD §6.4.

---

## 5. Phased schedule (follows SDD §2.2 increments)

The weeks are a suggestion for about 20 weeks. Adjust them to your FYP-II deadline.

| Phase | Weeks | Backend | AI / Data | Frontend wiring | Demo at end |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **0. Setup** | 1 | git + GitHub, monorepo, docker-compose (Mongo), Express skeleton, error format, logger, seed script | Start data collection plan; FastAPI skeleton + `/health` | Move to `frontend/`, `.env` | `docker compose up` runs all |
| **Inc 1 – Core** (M1, M2, M3 basics) | 2–5 | auth (verify/lockout/reset), users, garage, catalogue, listings CRUD + uploads (local disk / MinIO), search, product detail | Compatibility rule service; label condition images | Auth, garage, shop, product, seller listings on API | Register → verify → login → list → search |
| **Inc 2 – Ordering & trust** (M3, M5) | 6–9 | cart, checkout transaction, order state machine, payments sandbox, notifications + email, reviews | OpenCV quality gate; train YOLO v1; grading rules | Cart, checkout, orders, reviews, notifications | Full purchase flow + condition report |
| **Inc 3 – Pricing & safety** (M4, M6, M7) | 10–13 | AIServiceClient with fallbacks, create-listing pipeline (Alg 6.3), moderation queue, AiCallLog | Price model; fraud service (pHash + text + price); improve YOLO | Listing wizard steps 2/4/5/6 on real AI | Fraud → Held / Published routing |
| **Inc 4 – Buyer assistance** (M8, M9) | 14–15 | part requests + matching + expiry cron; wishlist alerts | — | Requests, offers, wishlist | Request → seller offer → buyer notified |
| **Inc 5 – Advice & admin** (M10–M12) | 16–17 | admin users, moderation, catalogue, stats, audit log, AI monitoring | Recommender + summarizer (LLM) | Advisor, compare, all admin pages | Admin console end-to-end |
| **6. Hardening** | 18–20 | security pass (SEC-1…6), rate limits, backups (REL-2), HTTPS via Caddy | Run `eval/` → AIQ report | Bug fixes, 360 px check | Load test, AI evaluation report, final demo |

**Splitting work across three members:**
- **Member A — Backend core:** auth, orders, payments, requests, wishlist, notifications.
- **Member B — AI/ML:** data collection, condition, pricing and fraud models, evaluation.
- **Member C — Integration:** catalogue and admin APIs, AIServiceClient, LLM services, AppContext wiring, Docker.

All three own the tests for their own area.

---

## 6. Testing and evidence (needed for the final report)

| Area | Tools and checks |
| :--- | :--- |
| Backend unit + API (MNT-3) | Jest + Supertest + mongodb-memory-server. Must cover: checkout stock and price race, order transitions (valid and invalid), moderation + audit log, BR-14 review rule, BR-18 PII visibility, lockout. |
| AI | pytest per service; `ai-services/eval/*.py` prints the AIQ-1…4 numbers on a held-out test set. Report honest numbers even if a target is missed (SRS §5.2 says so). |
| Fallback (REL-1) | Stop each AI container and check the documented fallback appears. |
| Performance | k6 script: search under 100 virtual users, p95 < 3 s (PER-1); time each AI endpoint (PER-2…5). |
| Security | OWASP ZAP baseline scan; check rate limits, upload type and size, NoSQL-injection sanitising. |
| Usability (USA-2) | 5 users: find → check compatibility → order in under 5 minutes; record times. |
| CI | GitHub Actions running lint + tests on every push. |

---

## 7. Decisions to settle with your supervisor early

1. **Payment sandbox:** Stripe test mode (easiest) or a local JazzCash/Easypaisa sandbox, or your own mock gateway with a signed callback.
2. **Image storage:** local volume or MinIO (S3-compatible) in Docker, or Cloudinary free tier.
3. **LLM provider** for M10/M11, and who pays for the API key.
4. **Moderation actions:** the SDD lists Approve/Reject only, while the SRS adds Request Changes and Remove. Update the SDD to match what the UI already has.
5. **Six separate containers or one FastAPI app with six routers?** The SDD says six independent services; one image started six times with different entrypoints satisfies the SDD without adding much work.
