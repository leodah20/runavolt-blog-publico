## When another language enters the stack

On Android, Java starts the application and provides the bridge to WebView. The interface and business rules remain in the web and Node.js layers. Enforce authorization on the server. Read [Interface and experience](05-interface-e-experiencia.md) before [Remote access and Android](09-acesso-remoto-e-android.md).

## 2.1 Languages, runtimes, libraries and protocols

| Term | In this project |
| --- | --- |
| Language | JavaScript, Python, PowerShell and SQL |
| Runtime | Node.js runs JavaScript outside the browser. Python runs integrations |
| Library | `cryptography`, test utilities and integration libraries |
| Protocol | HTTP between browser and Node.js, MCP over stdio |
| Persistence | SQLite stores tables in a file |
| Markup and style | HTML describes structure and CSS controls presentation |

JavaScript is the language and Node.js is a runtime. Two processes on the same computer can communicate through an API.

## 2.2 Modern JavaScript in the source

The [package manifest](../package.json) declares `type: "module"`. Server modules use `.mjs`, `import` and `export`. The current npm scripts declare neither a TypeScript compilation step nor a bundler.

### Variables, objects and functions

```js
// Exemplo didático independente, com dados fictícios.
const fonte = { text: 'Equipamento em teste', hasMedia: false };
const texto = String(fonte.text || '').trim();
const temTexto = valor => valor.length > 0;
console.log(temTexto(texto)); // true
```

- `const` prevents reassignment of the variable. The object can still change.
- `let` allows a reference to be reassigned.
- An object groups properties. A function takes values and returns a result or produces an effect.
- `Object.freeze` on `CONFIG` prevents direct changes to the frozen object’s properties. The freeze is shallow.

### Syntax you will encounter

| Syntax | Meaning | Example location |
| --- | --- | --- |
| `const { Client } = pkg` | Destructures a property | `src/app.mjs` |
| `{ ...r, isClarification: true }` | Creates a shallow copy with an additional field | `src/assistant/assistant.mjs` |
| `item.answerIds?.length` | Optional access when `answerIds` may be null or missing | Assistant and dashboard |
| `valor ?? fallback` | Uses the fallback only for `null` or `undefined` | History and monthly review |
| `valor || fallback` | Uses the fallback for any falsy value, including `0` and `''` | Configuration and text |
| `!!valor` | Converts to boolean | `inScope` |
| `a === b` | Strict equality without type coercion | Validation |
| `array.map(fn)` | Transforms each item | Building responses |
| `array.filter(fn)` | Keeps items accepted by a predicate | Queues and filters |
| `new Set(ids)` | Collection of unique values | Sources and links |
| `new Map()` | Maps keys to values | Ticket Center sessions |

### Dynamic typing needs runtime validation

Incoming JSON can contain an object, array, `null` or unexpected values. Check types, lengths, formats and allowed fields. See `CaseBoard.change` and `validateAnalysis` for examples of runtime contracts.

`JSON.parse` turns text into values. Validation checks those values against a contract. `JSON.stringify` turns values into text, while encryption requires a separate operation.

## 2.3 Asynchronous work with Promise, async and await

`fetch` returns a Promise for a future result. `await` suspends that function until the result arrives. Other work can continue while the network request is pending.

```js
// Esboço didático; não é uma chamada para executar em produção.
async function consultar(fetcher, caminho) {
  const resposta = await fetcher(caminho);
  if (!resposta.ok) throw new Error('Consulta falhou');
  return resposta.json();
}
```

- `enqueue` chains Promises to serialize message capture.
- `schedule` uses a timer to group nearby inputs before analysis.
- `busy` prevents overlap for a specific operation.
- `try/catch/finally` handles failures and releases state when an exception occurs.
- `void connect()` discards the Promise value at that point while the operation continues. The HTTP response may arrive before linking finishes.
- `AbortSignal.timeout` bounds the wait. Remote processing may still continue.

An in-memory Promise queue is lost when the process exits. The SQLite queue lets work resume after a restart.

## 2.4 Classes, composition and dependency injection

`ReportAssistant`, `CaseBoard`, `MonthlyClosing` and `RecoveryQueue` group state and related operations. `src/app.mjs` creates instances and provides dependencies through configuration objects.

`RecoveryQueue` receives `deliver` and `now`. The class can work with a supplied delivery function, and a test can supply a controlled clock. `ReportAssistant` accepts an alternative `analyze` function so tests can simulate AI without running the real model.

This is **dependency injection**. It makes behavior testable and reduces direct coupling to network, time and external services.

## 2.5 Python and interoperability

In [server.py](../integrations/mcp/server.py), `def` declares a function, indentation defines blocks and `@mcp.tool(...)` registers a function as a tool. An annotation such as `month: str` describes the contract. Runtime validation still applies.

`with connection() as db` defines the connection’s usage context. Queries use parameters. Python and Node.js can exchange information through distinct representations:

- **Bytes:** binary data.
- **Base64:** a text encoding for bytes.
- **JSON:** a textual representation of structures.
- **Encryption:** protection using a key.

Node.js invokes `vault.py` with `execFileSync` and separate arguments. The Python process retrieves the specified credential. Keep that script inside its intended call path, because its output contains a key.

## 2.6 PowerShell, HTML, CSS and SQL

- **PowerShell:** `$variavel`, `param`, functions and object pipelines automate Windows. Dot sourcing (`. arquivo.ps1`) loads functions into the current scope. See `start.ps1` and `runtime.ps1`.
- **HTML:** structures buttons, fields, sections and the five screens. See `web/cases.html`.
- **CSS:** controls layout, responsiveness and printing. `web/draft.css` handles the draft’s presentation and print styling.
- **SQL:** defines queries and table changes. `SELECT` reads, `INSERT` creates and `UPDATE` modifies. A transaction groups changes.

## 2.7 Principles you can see in the code

| Principle | Example | Benefit |
| --- | --- | --- |
| Bounded responsibility | `core.mjs` groups small shared operations | Easier reading and tests |
| Validate at boundaries | API and AI output have validation | Invalid input stays outside accepted state |
| Deny outside scope | `inScope` requires the configured group and active capture | Bounded intake |
| Preserve before enrichment | Save text before downloading media | Attachment failure preserves the text |
| Traceability | Facts keep `sourceId` and profiles record events | Reviewers can verify the source |
| Idempotency | Primary keys and `INSERT OR IGNORE` | Repeating some operations avoids duplicates |
| Optimistic concurrency | Profiles require the current `version` | A stale edit cannot overwrite another window |

These guarantees have limits. Deduplicating a local record leaves external delivery semantics as a separate concern.
