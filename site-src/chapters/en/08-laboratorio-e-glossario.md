# 8. Guided lab and glossary

[Index](README.md)

## Before moving to operations

After the basic exercises, explain the difference between a tunnel and a bridge, an observed IP and a session identity, and making a backup and proving it can be restored. Chapters [9](09-acesso-remoto-e-android.md), [10](10-identidade-e-permissoes.md), and [13](13-backup-e-continuidade.md) cover these distinctions. You can do the exercises without using the live Central.

## 8.1 How to explore any function

Fill out this worksheet:

```text
File and symbol:
Purpose in the product:
Inputs and expected types:
Callers:
Validation and limits:
Data read:
Transformations:
Side effects (database, network, files, messages):
Output:
Failure modes:
Test that covers the behavior:
```

Use the worksheet to trace how one function's output becomes the next one's input.

## 8.2 Progressive exercises

### A. Scope · first steps

Read `groupOf` and `inScope` in [core.mjs](../src/core.mjs). Use only these fictional values:

| Message | Configured group | Paused | Capture? |
| --- | --- | --- | --- |
| `from: estudo@g.us` | `estudo@g.us` | No | ? |
| `from: outro@g.us` | `estudo@g.us` | No | ? |
| `fromMe: true, to: estudo@g.us` | `estudo@g.us` | No | ? |
| `from: estudo@g.us` | `estudo@g.us` | Yes | ? |
| `from: estudo@g.us` | None | No | ? |

**Answer:** yes, no, yes, no, no, assuming all other fields are valid and there is no status field. Explain why outgoing messages use `to`.

### B. Dates · instant versus calendar

Read `monthOf` and its test. At `2026-11-01T01:00:00Z`, what is the reporting month in the São Paulo time zone used by the code?

**Answer:** October. UTC and the local calendar cross the month boundary at different times. The actual date of work mentioned in the message is a separate fact.

### C. Requests · trace the layers

Draw the reporting-month query using these boxes: `web/cases.js`, `createCaseHandler`, `CaseBoard.list`, SQLite, and rendering. Mark where the cookie is checked, the month is validated, summaries are computed, the list is visually filtered by workstream, and the result is serialized to JSON.

**Hint:** the handler checks the cookie and returns JSON. The domain layer validates the month and computes the summaries. `renderList` applies the visual filter. The database returns data.

### D. Conflicts · two windows

Both windows read `version: 2`. The first saves a note. The second tries to save without reloading. Predict the status and what the user should do next.

**Answer:** conflict `409`. Reload, review the change, and decide what to edit. Review the newer version before retrying the write.

### E. AI · structure and evidence

Fictional source: “Test-bench detector awaiting replacement.” The model returns `quote: "Detector replaced and restored to normal"`. Follow `validateAnalysis`.

**Answer:** the quote is absent from the source, so the relevant fields remain missing. Well-formed JSON can carry unsupported claims.

### F. Recovery · interruption mid-job

A job was marked `processing` when the process stopped. What happens the next time `RecoveryQueue` starts? Why does a unique ID matter?

**Answer:** it returns to `pending`. An overlapping time window can rediscover the same source. The primary key prevents a duplicate queue entry. An uncertain external delivery still needs separate handling.

### G. Monthly closing · stale review

A user confirms the sources, then a new reply is linked to the case. Compare the `stamp` calculation with `sourceReviewState` in `MonthlyClosing`.

**Answer:** a relevant change alters the digest and the review becomes `stale`. Review again because the previous approval covered a different set of information.

### H. Architecture · sketch a small improvement

Propose a clearer label for missing context using a fictional source. List:

1. A user-visible acceptance criterion.
2. The files likely to change.
3. Whether the change affects presentation or also changes the API contract.
4. An existing check that would apply.

If you implement it later, isolate the change and use a fictional environment for the exercise.

## 8.3 Reading paths by topic

- **JavaScript:** `core.mjs` → core tests → `stage.mjs` → Central's `api` helper and `renderList`.
- **Backend/API:** server in `app.mjs` → `createCaseHandler` → `CaseBoard.change` → case tests.
- **Database:** `CREATE TABLE` statements → assistant's `save` → `change` transaction → monthly closing.
- **Networking:** process map → browser request → `verifyTransport` → stdio and HTTP.
- **Windows automation:** `start.ps1` → watchdog policy → watchdog loop → runtime functions.
- **AI:** `analyzeSources` → `validateAnalysis` → `suggestNarrative` → context package → MCP tools.

## 8.4 Essential glossary

| Term | Meaning |
| --- | --- |
| API | Contract for one component to request operations or data from another |
| Endpoint | Access point, often an HTTP method plus a path |
| Request / response | The two messages in an interaction |
| Header | Metadata on an HTTP message |
| Payload / body | Content being transported or stored |
| JSON | Text format for objects, arrays, and values |
| Cookie | Data a browser stores and sends according to scope rules |
| Origin | Combination of scheme, host, and port |
| Loopback | A network route back to the same machine |
| Port | Service identifier at a network address |
| DNS | Resolves names to addresses. Literal IPs can be used directly |
| TCP | Connection-oriented transport with an ordered stream of bytes |
| TLS | Cryptographic transport protection used by HTTPS |
| DOM | Structure of elements manipulated by the browser |
| Event loop | Runtime mechanism that schedules callbacks and asynchronous work |
| Promise | Representation of a future result or failure |
| Debounce | Delay and group events before processing them |
| Timeout | Maximum waiting time |
| Retry / backoff | Another attempt and the delay between attempts, often increasing |
| Heartbeat | Periodic signal that a process is active |
| Mutex | Mechanism that grants exclusive access across executions |
| Idempotency | Repeating an operation has the same relevant effect as doing it once |
| Transaction | Set of changes committed or rolled back as a unit |
| Index | Structure that speeds up certain query patterns |
| WAL | SQLite's write-ahead log, separate from the main database file during operation |
| Hash / fingerprint | Digest used to compare content |
| AAD | Associated data authenticated alongside ciphertext and left readable |
| Session token | Random value used to recognize a session |
| Model token | Unit of text representation used by the model and counted for usage |
| MCP | Protocol for AI clients to discover and call tools |
| stdio | A process's standard input and output |
| Mock / fake | Controlled substitute for a dependency used in a test |
| Regression | Behavior that breaks after a change |
| Worktree | Working directory associated with a Git repository |

## 8.5 Further reading

- [JavaScript · MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)
- [HTTP · MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP)
- [Node.js](https://nodejs.org/api/)
- [Python](https://docs.python.org/3/tutorial/)
- [PowerShell](https://learn.microsoft.com/en-us/powershell/)
- [SQLite · TRANSACTION](https://www.sqlite.org/lang_transaction.html)
- [SQLite · WAL](https://www.sqlite.org/wal.html)
- [Git](https://git-scm.com/book/en/v2)
- [Ollama · API](https://docs.ollama.com/api)
- [MCP](https://modelcontextprotocol.io/docs/getting-started/intro)
- [OWASP Top Ten](https://owasp.org/www-project-top-ten/)

Compare external references with the repository's actual contract. Library versions and capabilities may differ from current examples.
