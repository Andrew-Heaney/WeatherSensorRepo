# Weather Data API

A lightweight REST API for ingesting and querying weather sensor metrics, built with Fastify, Zod, TypeScript, and Node's built-in SQLite driver (`node:sqlite`).

## Tech Stack

- **Runtime:** Node.js `>=24.0.0` (native TypeScript execution, `node:sqlite`, `node:test`)
- **Framework:** Fastify v5
- **Validation & OpenAPI:** Zod v4, `fastify-type-provider-zod`, `@fastify/swagger`, `@fastify/swagger-ui`
- **Database:** SQLite with Write-Ahead Logging (WAL)

## Getting Started

### Prerequisites

- Node.js **24.0.0** or higher

### Install & Run

```bash
npm install
npm run dev
```

The server starts on `http://localhost:3000` by default (override with the `PORT` environment variable). A local `weather.db` file is created automatically on first run.

### Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| `npm run dev` | `node --watch src/server.ts` | Start the server with auto-reload |
| `npm start` | `node src/server.ts` | Start the server |
| `npm test` | `node --test tests/*.test.ts` | Run the integration test suite against in-memory SQLite |
| `npm run typecheck` | `tsc --noEmit` | Run strict TypeScript type-checking |

## Interactive API Docs (Swagger)

Once the server is running, interactive OpenAPI documentation is available at:

- **Swagger UI:** `http://localhost:3000/docs`
- **OpenAPI JSON:** `http://localhost:3000/docs/json`

## API Endpoints

### `GET /ping`

Health check endpoint.

```bash
curl http://localhost:3000/ping
```

```json
{
  "message": "pong"
}
```

---

### `POST /api/v1/readings`

Store one or more numeric metrics for a sensor. Both `sensorId` and metric names are trimmed and normalized to lowercase on write, and `timestamp` is normalized to UTC (defaults to the current time if omitted).

**Request Body**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `sensorId` | `string` | Yes | Sensor identifier (1–100 chars, trimmed & lowercased) |
| `timestamp` | `string` | No | ISO-8601 datetime with timezone offset (defaults to now in UTC) |
| `metrics` | `Record<string, number>` | Yes | Non-empty map of metric names (1–64 chars) to finite numeric values |

**Example**

```bash
curl -X POST http://localhost:3000/api/v1/readings \
  -H "Content-Type: application/json" \
  -d '{
    "sensorId": "sensor-1",
    "timestamp": "2026-11-25T12:00:00+01:00",
    "metrics": {
      "temperature": 14.5,
      "humidity": 78
    }
  }'
```

**Response (`201 Created`)**

```json
{
  "sensorId": "sensor-1",
  "recordedAt": "2026-11-25T11:00:00.000Z",
  "metricsStored": 2
}
```

---

### `GET /api/v1/readings`

Retrieve all stored sensor readings.

```bash
curl http://localhost:3000/api/v1/readings
```

**Response (`200 OK`)**

```json
[
  {
    "sensorId": "sensor-1",
    "metric": "temperature",
    "value": 14.5,
    "recordedAt": "2026-11-25T11:00:00.000Z"
  }
]
```

---

### `GET /api/v1/summary`

Query an aggregated statistic for one or more metrics across a time window, optionally filtered by one or more sensors.

> **Note:** The `statistic` parameter uses uniform 3-letter identifiers: `avg`, `min`, `max`, and `sum`.

**Query Parameters**

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `metric` | `string \| string[]` | Yes | One or more metric names (repeat param for multiple, case-insensitive) |
| `statistic` | `avg \| min \| max \| sum` | Yes | Statistic to compute |
| `period` | `day \| week \| month \| custom` | Yes | Time window (`day`, `week`, `month` are relative to now) |
| `sensorId` | `string \| string[]` | No | Filter by one or more sensor IDs; omit to aggregate across all sensors |
| `from` | `YYYY-MM-DD` | When `period=custom` | Start date (UTC) |
| `to` | `YYYY-MM-DD` | When `period=custom` | End date (UTC, must be on or after `from`) |

**Example (Custom Range, Multiple Metrics)**

```bash
curl "http://localhost:3000/api/v1/summary?period=custom&from=2026-11-20&to=2026-11-28&sensorId=sensor-1&metric=temperature&metric=humidity&statistic=avg"
```

**Response (`200 OK`)**

```json
[
  {
    "metric": "humidity",
    "statistic": "avg",
    "value": 78
  },
  {
    "metric": "temperature",
    "statistic": "avg",
    "value": 14.5
  }
]
```

**Example (Relative Period, All Sensors)**

```bash
curl "http://localhost:3000/api/v1/summary?period=week&metric=temperature&statistic=max"
```

## Project Structure

```text
src/
├── app.ts                             # Fastify app factory, Swagger & DI wiring
├── server.ts                          # HTTP entrypoint
├── db/
│   └── database.ts                    # SQLite connection, WAL pragma, schema & index
├── repositories/
│   └── readingRepository.ts           # Parameterized SQLite queries & transactional inserts
├── routes/
│   └── WeatherData.ts                 # HTTP route definitions & Zod schema bindings
├── schemas/
│   ├── AddWeatherData.ts              # POST /readings request & response schemas
│   ├── GetAllWeatherData.ts           # GET /readings response schema
│   └── WeatherDataSummary.ts          # GET /summary querystring & response schemas
└── services/
    ├── WriteWeatherDataService.ts     # Input normalization & write orchestration
    ├── GetAllWeatherDataService.ts    # Full readings retrieval
    └── WeatherDataSummaryService.ts   # Period resolution & statistic selection
tests/
├── ping.test.ts                       # Health check & OpenAPI spec tests
├── readings.test.ts                   # Ingestion & validation tests
└── summary.test.ts                    # Aggregation, filtering & error handling tests
```
