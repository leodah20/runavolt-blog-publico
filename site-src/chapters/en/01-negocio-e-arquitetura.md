## How to read this guide

The chapters describe a reference installation. The public demo is static and uses fictional examples. In the reference setup, the Ticket Center runs on the computer and can be accessed over HTTPS from a browser or the Android APK. The Operations Console is outside that access path. See the [remote access and Android chapter in Portuguese](https://leodah20.github.io/runavolt-blog-publico/estudos/09-acesso-remoto-e-android.html) for the network path.

## 1.1 What problem are we solving?

A record starts in a channel the team already uses. In the intake prototype, someone selects a photo and writes a sentence about what happened. This lets them continue working without re-entering the caption or attaching each photo to a form. The assistant preserves captured sources, extracts context, suggests categories and helps associate updates with the right ticket. The team checks and adds information when it can. Material with an uncertain link stays in triage.

In the fictional office, someone reports that a meeting-room air conditioner will not start and gets a ticket number. Each client project starts by examining the team's routine: what to record, which inputs are authorized and how to organize categories, stages and permissions. The chat-style screen illustrates the flow.

At month-end, the team checks selected tickets and exports one ZIP with context, evidence and a drafting prompt. Drafting can continue in an authorized assistant, including an existing conversation, or in a local workflow, depending on configuration. Export is initiated by the team and does not automatically send information to other services.

### Domain vocabulary

| Concept | Meaning | Distinction |
| --- | --- | --- |
| Source | Archived record supporting a piece of information | Approval of the underlying fact is a separate step |
| Ticket | Service request tracked with sources and updates | A single message can be one of its sources |
| Extracted fact | Literal excerpt assigned to a field | A technical diagnosis requires confirmation |
| Context | Location, equipment, incident, procedure and outcome or pending item | Context can be collected before a technical conclusion |
| Stage | In progress, waiting, rescheduled, cancelled, completed or unknown | Stage is independent of context completeness |
| Reporting period | Month under review | The actual service date is a separate field |
| Draft | Version prepared for review and printing | Final approval is a separate step |

**Fictional example:** “The meeting-room air conditioner will not start. Awaiting a technician visit.” The record contains an issue and a dependency. The cause, replacement and return to normal operation all remain unconfirmed until review.

## 1.2 Reference installation architecture

```mermaid
flowchart LR
  W[Selected photo and caption] --> A[Validate intake]
  A --> C[Confirm with ticket number]
  A --> D[(SQLite: sources and state)]
  E[Email: authorized conversations and tickets] --> S[Link to corresponding ticket]
  S --> D
  A --> R[Persistent queue]
  R --> I[Assistant and validation]
  I <--> O[Local Ollama]
  I --> D
  B[User browser] <--> H[Local HTTP: interface and API]
  H <--> D
  H --> M[Monthly review / TXT / ZIP / draft]
  P[Python: read-only MCP] --> D
```

Someone selects evidence and describes the incident. Intake validates the material, returns the ticket number and preserves the source. The team reviews the ticket in the Ticket Center before exporting it. A configured, authorized email channel can add information to an existing ticket.

SQLite is a library that opens a local file. The browser displays the interface and communicates with the application over HTTP. Application code accesses the database.

## 1.3 Repository map

| Path | Responsibility | Where to start |
| --- | --- | --- |
| `src/app.mjs` | Component assembly, capture, linking, server and controlled sending | `capture`, `connect`, `http.createServer` |
| `src/config.mjs` | Configuration defaults and validation | `CONFIG` |
| `src/core.mjs` | Encryption, scope and source normalization | `seal`, `open`, `inScope`, `recordOf` |
| `src/assistant/` | Analysis, response linking, questions and confirmations | `ReportAssistant`, `validateAnalysis` |
| `src/cases/board.mjs` | Ticket rules and changes | `CaseBoard.summary`, `change` |
| `src/cases/stage.mjs` | Operational stage based on evidence and human adjustment | `classifyStage`, `currentStage` |
| `src/cases/http.mjs` | Ticket Center routes and delivery of interface files | `createCaseHandler` |
| `src/cases/history.mjs` | Unlinked sources and reviewed links | `HistoricalCases` |
| `src/cases/history-media.mjs` | HTTP responses for historical attachments | `sendHistoryMedia` |
| `src/cases/closing.mjs` | Source review, monthly decisions and draft release | `MonthlyClosing` |
| `src/cases/report-assist.mjs` | Text suggestions through Ollama | `suggestNarrative` |
| `src/cases/report-archive.mjs` | Text extraction, fingerprint and ZIP package | `extractionText`, `buildReportZip` |
| `web/` | HTML, CSS and JavaScript running in the browser | `cases.js`, `closing.js` |
| `integrations/mcp/` | Read-only protocol, Python configuration and vault | `server.py`, `envconfig.py`, `vault.py` |
| `scripts/` | Diagnostics, UI tests and Windows operation | `doctor.mjs`, `windows/start.ps1` |
| `tests/` | Behavior verified with synthetic examples | `core.test.mjs`, `cases.test.mjs` |

### Supporting modules in the assistant

- `followup.mjs` looks for continuity between records and existing tickets.
- `media-context.mjs` suggests nearby text as context for media without a caption.
- `intake.mjs` handles text and recognizes intake confirmations.
- `receipts.mjs` records response confirmations and delivery states.

## 1.4 Three layers for reasoning about changes

1. **Presentation** includes screens, forms and click events in `web/`.
2. **Application and domain** include routing in `http.mjs` and rules in `board.mjs`, `closing.mjs` and the assistant.
3. **Infrastructure** includes SQLite, the filesystem, Chrome, Ollama HTTP and Windows credentials.

A button label belongs to presentation. Rejecting an invalid date is a server-side rule. Recovering a connection belongs to infrastructure. Some implementation classes also access the database directly.

## 1.5 What exists and where it stops

The implementation includes ticket tracking, history, monthly review, TXT and ZIP extraction, local drafting suggestions and a printable draft when review requirements are met. The complete final report generator, interpretation of photos and audio, and an interactive technical explorer are outside the implemented scope.

**Review question:** If the AI extracts all five fields, is the ticket ready for completion? Context completeness and operational stage are separate. The team checks the operational evidence before closing the ticket.
