# subscription-billing-simuator

A minimal subscription billing simulator microservice built with Express and TypeScript. It simulates recurring billing cycles, normalizes donation amounts to USD using illustrative exchange rates, tags/summarizes campaigns via a mock LLM, and logs audit/application events to files.

## Quick start

1. Copy environment file (optional – sensible defaults exist):
   
   ```bash
   cp .env.example .env || true
   ```

2. Install dependencies:
   
   ```bash
   npm install
   ```

3. Start in development (ts-node-dev):
   
   ```bash
   npm run start:dev
   ```

4. Or build and run production bundle:
   
   ```bash
   npm run build
   npm start
   ```

The API listens on `PORT` (default `3000`). Health check: `GET /health`.

## Docker

Build and run using the provided multi-stage Dockerfile:

```bash
# Build image
docker build -t subscription-billing-simulator .

# Run container (maps port 3000)
docker run --rm -p 3000:3000 \
  -e NODE_ENV=production \
  -e PORT=3000 \
  -v $(pwd)/logs:/app/logs \
  subscription-billing-simulator
```

Notes:
- The container starts `node dist/cluster.js` which forks a small worker pool and the billing processor.
- Logs are written under `/app/logs`; the `-v` mount persists them to your host.

## Configuration

Environment variables (all optional with defaults):
- `NODE_ENV` (default: `development`)
- `PORT` (default: `3000`)
- `LOG_LEVEL` (default: `debug`)
- `LOG_DIR` (default: `./logs/app`)
- `AUDIT_LOG_DIR` (default: `./logs/audit`)

## Endpoints

- `GET /health` – Liveness probe.
- `POST /subscriptions` – Create a subscription.
  - Body:
    ```json
    {
      "donorId": "string",
      "amount": 25.5,
      "currency": "USD|INR|EUR|GBP",
      "interval": "daily|weekly|monthly",
      "campaignDescription": "string (>=5 chars)",
      "startImmediately": true
    }
    ```
  - Responses:
    - `201` with created subscription (amounts include both original currency and normalized USD)
    - `400` validation error
    - `409` if an active subscription already exists for the donor
    - `500` on unexpected errors
- `DELETE /subscriptions/:donorId` – Cancel active subscription for a donor.
  - `404` if not found.
- `GET /subscriptions` – List active subscriptions (paginated via `page`, `pageSize`).
- `GET /transactions` – List processed transactions (paginated via `page`, `pageSize`).
  - In non-production, `POST /transactions/process-now` triggers immediate processing for testing.

Pagination query params:
- `page` (1-based), `pageSize` (default 20, max 100). Response includes `meta` with totals.

## How it works (logic overview)

- In-memory stores (`models/subscription.ts`, `models/transaction.ts`) hold subscriptions and transactions for the life of the process.
- Creating a subscription (`SubscriptionService.create`):
  - Validates uniqueness per `donorId` for active subscriptions.
  - Calls a mock LLM (`MockLlmService`) to derive `tags` and a `summary` from `campaignDescription`.
  - Converts the provided amount to minor units (e.g., cents) and also computes a normalized USD minor-amount using illustrative exchange rates.
  - Schedules `nextChargeAt` based on `interval`; optional `startImmediately` charges on the next processor tick.
- Billing processor (`jobs/billing.processor.ts`):
  - Runs on an interval (default 10s) and calls `SubscriptionService.processDueCharges`.
  - For any active subscription with `nextChargeAt <= now`, it appends a `Transaction`, updates `lastChargedAt`, advances `nextChargeAt`, and logs an audit event.
- Currency and exchange:
  - Minor unit factors are `100` for `USD|INR|EUR|GBP`.
  - Default exchange rates to USD are illustrative: `USD=1`, `INR=0.012`, `EUR=1.1`, `GBP=1.27`.
- Logging:
  - Application logs (`debug/info/warn/error`) go to dated files in `LOG_DIR` and to pretty console in development.
  - Audit logs (immutable event trail) go to dated files in `AUDIT_LOG_DIR`.
- Clustering:
  - `dist/cluster.js` forks up to 4 workers (or available CPUs). Each worker runs the HTTP server and the billing processor.

## Local testing examples

Create a subscription:

```bash
curl -s localhost:3000/subscriptions -H 'content-type: application/json' -d '{
  "donorId": "donor-123",
  "amount": 15,
  "currency": "USD",
  "interval": "daily",
  "campaignDescription": "Disaster relief in Nepal",
  "startImmediately": true
}' | jq
```

List transactions:

```bash
curl -s localhost:3000/transactions | jq
```

In non-production, trigger immediate processing:

```bash
curl -s -X POST localhost:3000/transactions/process-now | jq
```

## Assumptions and trade-offs

- In-memory persistence: Data resets on process restart; chosen for simplicity of a simulator. For real systems, use durable storage and idempotent processing.
- Exchange rates: Static, illustrative values for normalization. Real systems should fetch and cache rates from a reliable provider and track effective dates.
- LLM analysis: Mocked for determinism and zero external dependencies. Replace `MockLlmService` with a real LLM integration with retries, timeouts, and observability.
- Concurrency & clustering: Each worker runs its own in-memory store and processor; this can double-charge in clustered mode. Kept for simplicity to showcase structure. In production, centralize state and use a single scheduler/queue with distributed locks.
- Money arithmetic: Minor-unit integers are used to avoid floating point errors; exposed major-unit amounts are formatted from minor units.
- Rate limiting & security: Basic middleware (helmet/cors/hpp/rate-limit) included. For production, enhance authentication/authorization, input validation, abuse detection, and request tracing.
- Time handling: Uses server local time; for production prefer UTC, explicit timezones, and drift-safe scheduling.

## Development

- Lint: `npm run lint`
- Test: `npm test` (Mocha + Supertest), coverage via `npm run coverage`
