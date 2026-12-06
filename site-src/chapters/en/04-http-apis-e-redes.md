## How to study the contract

All paths in this chapter are fictional. OpenAPI describes methods, inputs and responses. Swagger UI is a local interface for reading that contract. Separate the API contract, remote access and HTTP measurements with [Remote access](09-acesso-remoto-e-android.md) and [Operations](12-operacoes-e-seguranca.md).

## 4.1 Which components communicate?

| From → to | Transport | Purpose |
| --- | --- | --- |
| Browser → Node.js | HTTP over loopback in the lab | UI files and application API |
| Node.js → Ollama | Local HTTP configured by the operator | Model catalogue and text inference |
| Browser → intake API | HTTPS or a local isolated environment | Validate the selected photo and description |
| AI client → Python MCP process | stdio | Call read-only tools |
| Node.js or Python → SQLite | Local file access | Persistence without a database port |
| OpenCode → selected provider | Remote API for remote models | Coding and conversation with separate billing |

Loopback stays on the host. External integrations and remote models still require connectivity. The collector operates independently of OpenCode.

## 4.2 Anatomy of a URL and an HTTP request

```text
http://localhost:8080/api/exemplo/cases?month=2026-11
│      │         │    │          └─ query string
│      │         │    └─ caminho (path)
│      │         └─ porta do processo servidor
│      └─ endereço de loopback
└─ protocolo
```

`GET` reads a representation. `POST` submits an operation. The handler defines what the operation does. This project also uses POST to request an extraction with a selection in the body.

**Fictional example** for an established session, with credentials omitted:

```http
GET /api/exemplo/cases?month=2026-11 HTTP/1.1
Host: localhost:8080
Cookie: case_session=<cookie omitido>
```

A simplified fictional response:

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Cache-Control: no-store

{"untrusted":true,"month":"2026-11","items":[]}
```

The status is the HTTP result, `Content-Type` describes the representation and the body contains data. A JSON response with `ok: true` can mean a task started while a connection or import is still running.

## 4.3 The path of a request

```mermaid
sequenceDiagram
  participant U as User
  participant B as web/cases.js
  participant H as createCaseHandler
  participant C as CaseBoard
  participant D as SQLite
  U->>B: Selects reporting month
  B->>H: GET /api/exemplo/cases?month=...
  H->>H: Checks Host and session
  H->>C: list(month, carry, archived)
  C->>D: Queries items and profiles
  D-->>C: Metadata and encrypted payloads
  C->>C: Decrypts and builds summaries
  C-->>H: List object
  H-->>B: JSON and HTTP status
  B->>B: Applies filters and renders DOM
```

The browser receives summaries and sources allowed by the route. Application code queries SQLite. `node:http` and project handlers provide routing in this path.

## 4.4 Route catalogue

These are fictional lab paths. Use your authorized local API documentation for the actual installation contract. `:code` denotes `R-` followed by eight uppercase hexadecimal characters. `:n` denotes the numeric source index.

### Screens

| GET | Screen |
| --- | --- |
| `/` | Setup and connection |
| `/exemplo/chamados` | Ticket Center |
| `/exemplo/historico` | Unlinked sources |
| `/exemplo/fechamento` | Monthly review |
| `/exemplo/minuta` | Printable draft |

### Setup and intake (`session` session)

| Method and path | Main input | Effect or response |
| --- | --- | --- |
| `GET /api/exemplo/status` | No parameters | Operational state, potentially private |
| `GET /api/exemplo/month` | Query `month` | Up to 500 sources for the period |
| `GET /api/exemplo/assistant` | No parameters | Assistant state and items |
| `POST /api/exemplo/connect` | `consent: true` | Starts asynchronous linking |
| `POST /api/exemplo/select` | Available group `id` | Pins group and enables capture |
| `POST /api/exemplo/pause` | JSON body | Toggles pause, with a different effect if repeated |
| `POST /api/exemplo/questions` | Boolean `enabled` | Allows automatic messages |
| `POST /api/exemplo/context` | Source `id` | Rechecks a source under authorization |
| `POST /api/exemplo/history` | `month` | Starts import for the period |

### Ticket Center, history and monthly review (`case_session` session)

| Method and path | Main input | Effect or response |
| --- | --- | --- |
| `GET /api/exemplo/cases` | `month`, `carry=1`, `archived=1` | List and metadata |
| `GET /api/exemplo/cases/runtime` | No parameters | Connection and synchronization summary |
| `GET /api/exemplo/cases/:code` | Code in the path | Detail, context, sources and events |
| `POST /api/exemplo/cases/:code` | `kind`, `version` and action fields | Change profile, context, note, task, resolution, archive/restore or merge |
| `GET /api/exemplo/cases/:code/media/:n` | Index | Validated image preview |
| `GET /api/exemplo/cases/:code/attachment/:n` | Index, optional `download=1` | Archived attachment |
| `POST /api/exemplo/cases/:code/photo` | JPEG, PNG or WebP bytes | Local photo, limit 5 MB |
| `GET /api/exemplo/cases/history` | `month`, `offset`, `ignored=1` or `targets=1` | Unlinked sources or available destinations |
| `POST /api/exemplo/cases/history` | `kind`: `prepare`, `assign`, `ignore`, `restore` or `recheck` | Local operation on history |
| `GET /api/exemplo/cases/history/media` | `month`, `id`, `ignored`, `download` | Eligible preview or download |
| `GET /api/exemplo/cases/closing` | `month` | Reviews, candidates and checks |
| `POST /api/exemplo/cases/closing` | `version`, `kind` and action fields | Saves sources, preventive work, adjustments or decisions |
| `POST /api/exemplo/cases/closing/context` | `codes` | Extraction text and fingerprint |
| `POST /api/exemplo/cases/closing/package` | `codes`, `fingerprint` | ZIP consistent with the prepared extraction |
| `POST /api/exemplo/cases/closing/local` | `codes` with one code | Local text suggestion for review |
| `GET /api/exemplo/cases/closing/draft` | `month` | Draft data after approval checks |
| `GET /api/exemplo/cases/closing/cover` | `month` | Private cover after draft conditions are met |

Monthly review routes use `month` in the query string, including on POST. See `CaseBoard.change` and `MonthlyClosing.save` for the validation applied to each `kind`.

## 4.5 Inside a POST update

This example of a note uses a fictional ticket and is for study.

```http
POST /api/exemplo/cases/R-1234ABCD HTTP/1.1
Host: localhost:8080
Origin: http://localhost:8080
Content-Type: application/json
Cookie: case_session=<cookie omitido>

{"kind":"note","version":0,"text":"Aguardando componente para teste.","occurredOn":"2026-11-10"}
```

The handler checks session, origin, content type and body size. The domain validates fields, version and date. A transaction writes the event and increments the version. The response returns the updated detail. A nonexistent ticket code returns an error. Use synthetic data for write tests.

## 4.6 Status and troubleshooting

| Status | Meaning in this project |
| --- | --- |
| `200` | Operation or query received a response |
| `202` | Work accepted for processing |
| `400` | Invalid input or unfinished operation in the setup handler |
| `401` | Missing or expired local session |
| `403` | Host, origin or operation rejected |
| `404` | Route, ticket or resource unavailable |
| `409` | Version conflict, changed sources or review prerequisite |
| `413` | Body or package exceeds the limit |
| `422` | Context or suggestion output cannot be used |
| `500` / `503` | Internal failure or suggestion service unavailable |

The frontend checks `response.ok` because `fetch` can resolve after an HTTP error. Transport errors typically reject the Promise.

## 4.7 Browser and server protections

- **Loopback binding:** the local server listens on `127.0.0.1` without direct LAN access.
- **Host:** the handler checks the expected request address.
- **Origin:** POST requires the exact origin and expected content type.
- **Cookies:** setup uses `session` and the Ticket Center uses `case_session`. They are separate sessions.
- **HttpOnly and SameSite=Strict:** restrict JavaScript access to the cookie and limit sending it across sites.
- **CSP:** restricts scripts, connections, framing and other sources as an additional layer.
- **Static allowlist:** served assets are known files. Arbitrary paths are outside its scope.

These are controls for the local panel. Public user authentication and isolation from processes running under the same Windows account require separate controls. Exact origin checks distinguish `localhost` from `127.0.0.1`. Use the documented URL.

## 4.8 Learning with DevTools

Start with the `api` helper in `web/cases.js`. When authorized to observe a local screen, open the browser’s **Network** panel and identify method, path, query, status, content type and duration. **Initiator** points to the originating function.

Real exchanges may contain records, cookies or QR information. Reproduce the structure with fictional data when sharing examples. Study handlers and synthetic tests directly, keeping production HAR captures private.
