## Closing an approved feature

Group implementation, tests and documentation in a coherent commit. Verify changes that affect the experience in the web app and Android. Native behavior changes require a new APK. Record the difference between validated, pilot and planned in the relevant chapter. Check public links and keep operational data out of the publication. See [Continuity](13-backup-e-continuidade.md).

## 7.1 npm scripts are named commands

The [package manifest](../package.json) contains commands npm can run by name. Consult the [command reference](../COMANDOS.md) before running operational commands.

| Script | Current expansion | Purpose |
| --- | --- | --- |
| `start` | `node src/app.mjs` | Starts the application and accesses installation resources |
| `resume` | `node src/app.mjs --retry-authorized-link --enable-recovery` | Resumes an authorized link and enables recovery |
| `doctor` | `node scripts/doctor.mjs` | Checks runtime, dependencies, browser and local model |
| `test` | `node --test tests/*.test.mjs` | Runs the automated suite |

Starting opens the database, reads the key and writes state. For a syntax check, use tools that do not start the application. `doctor` reads local configuration and checks the Ollama catalogue without opening source records or the key.

## 7.2 Direct and transitive dependencies

Direct dependencies vary by installed connector. Puppeteer can support UI tests. Node.js provides native HTTP, cryptography and SQLite modules.

- `package.json` describes intent, scripts and constraints.
- `package-lock.json` records resolved versions for reproducible installs.
- `node_modules` holds installed packages. Start with the application’s own source.
- `requirements.txt` describes Python dependencies.
- Installation can execute package scripts. Treat it as an operation with side effects.

Begin in `src/` and investigate a dependency when you need the contract it supplies.

## 7.3 Starting on Windows

```text
start.ps1
  → carrega runtime.ps1
  → resolve esta instalação
  → inicia watchdog.ps1
      → mutex por instalação
      → consulta processo, heartbeat e transporte
      → aplica watchdog-policy.ps1
      → inicia/recupera coletor quando cabível
  → abre a Central, salvo opção Background
```

| File | Responsibility | Concept |
| --- | --- | --- |
| [start.ps1](../scripts/windows/start.ps1) | Starts supervision and optionally the browser | Arguments and process creation |
| [runtime.ps1](../scripts/windows/runtime.ps1) | Resolves configuration and identifies installation processes | Paths, identity and lifecycle |
| [watchdog.ps1](../scripts/windows/watchdog.ps1) | Supervises and retries with increasing delays | Heartbeat, mutex and backoff |
| [watchdog-policy.ps1](../scripts/windows/watchdog-policy.ps1) | Chooses how to respond to observed state | Policy separated from execution |
| [restart.ps1](../scripts/windows/restart.ps1) | Restarts the identified collector | Recovery with session preservation |
| [opencode.ps1](../scripts/windows/opencode.ps1) | Opens the coding client with a named model | Catalogue validation and CLI execution |

`runtime.ps1` identifies Node by executable and path and the browser by profile. This distinguishes the collector from unrelated processes on the same computer. A supervisor mutex prevents two supervisors from competing for the same installation.

A recent heartbeat shows code wrote state. The transport check separately verifies connectivity. Pause and a requested reconnection are valid states to respect. Supervision runs in the signed-in Windows user session and depends on the computer being awake.

## 7.4 Other tools

| File | Purpose | Detail |
| --- | --- | --- |
| [doctor.mjs](../scripts/doctor.mjs) | Prerequisites | Returns failure while anything is outstanding |
| [ui-smoke.mjs](../scripts/ui-smoke.mjs) | Browser UI tests with synthetic sources | Needs a browser and creates test state |
| [probe.py](../scripts/probe.py) | Checks HTTP and MCP contracts | Queries a local server and requires separate operational authorization |

The probe queries operational state and starts the read-only MCP process. It does not link external channels or retrieve messages. Use an isolated suite when a check should avoid the installation altogether.

Untracked local files may be compatibility shims or private material. For new installations, use the documented `scripts/windows/` and `integrations/mcp/` entry points.

## 7.5 Tests as executable documentation

A test sets up state, runs a behavior and checks a property. This suite uses `node:test` and `node:assert/strict`.

| Files under `tests/` | Topic |
| --- | --- |
| `core.test.mjs` | Encryption, integrity, scope and reporting month in local time |
| `assistant.test.mjs` | Validated extraction, replies, questions and acknowledgements |
| `recovery.test.mjs` | Persistent recovery and resumption |
| `transport.test.mjs`, `compat.test.mjs` | Connection and ID compatibility |
| `cases.test.mjs`, `case-workflow.test.mjs` | Ticket UI, domain rules and HTTP operations |
| `history-cases.test.mjs`, `media-context.test.mjs` | History, links and nearby media context |
| `stage.test.mjs` | Stages based on operational evidence |
| `context-shortcut.test.mjs` | Keyboard acceptance of a suggestion |

In `core.test.mjs`, distinguish decryption, rejection of other AAD and rejection of tampered ciphertext. Each proves a different property.

Mocks and fakes can supply a clock or an analysis function, so a domain test avoids real AI and messaging services. Automated tests provide evidence for the scenarios exercised. External history coverage and the real monthly close need their own evidence.

## 7.6 Git and change quality

Git versions code and documentation. Dependencies, credits and conversation state live elsewhere. Check for work in the working tree before editing.

A scoped change has a clear objective, known impact, proportionate verification and matching documentation. `git diff --check` finds whitespace problems. Functional and secret checks are separate.

**Exercise:** choose a test, describe the protected behavior in plain language and name a defect that would make the test fail. Avoid duplicating the implementation in the assertion.
