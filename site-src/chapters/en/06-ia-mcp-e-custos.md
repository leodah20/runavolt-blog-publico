## Model, transcription and monitoring

Qwen is the language model. Capture and transcription are separate parts of the system. When enabled, local transcription can provide excerpts of speech. Partial transcription cannot establish what appears visually. Checking the Ollama catalogue verifies model availability without running inference. See [Evidence](11-evidencias-multimidia.md) and [Continuity](13-backup-e-continuidade.md).

## 6.1 Two independent uses of AI

| Use | Component | Context | Billing |
| --- | --- | --- | --- |
| Coding and studying the code | Model selected in OpenCode, Codex or Claude | Conversation, files and tool results | Depends on provider and authentication |
| Organizing sources and suggesting narrative | Model configured for the collector in Ollama | Text provided by the application | A genuinely local model uses hardware and energy without remote API token charges |

An OpenAI API key in your coding environment leaves the collector model unchanged. Analysis uses `CONFIG.ollamaURL` and `CONFIG.model`. The collector runs independently of the coding client.

## 6.2 Verbatim extraction request

In [assistant.mjs](../src/assistant/assistant.mjs), `analyzeSources` sends an inference request to Ollama. The body includes model, messages, output schema, options and `stream: false`. Sample paths are fictional.

- **System message:** defines the task and the boundary for untrusted data and unsupported deductions.
- **User message:** provides JSON with indices, text, type, date and clarification status.
- **`format`:** requests JSON constrained by a schema.
- **`temperature: 0`:** reduces variation. Truth and strict determinism still require separate consideration.
- **`num_ctx`:** configured context window.
- **`num_predict`:** requested generation limit.
- **Timeout:** bounds the client's wait.

`validateAnalysis` checks the number of cases, valid indices, source links and that quotations occur in the supplied text. Invalid facts are filtered, absent fields remain empty and some structural violations reject the analysis.

A literal quote establishes what was written. Technical verification of the event requires evidence and human review.

## 6.3 Narrative suggestions use a separate contract

[report-assist.mjs](../src/cases/report-assist.mjs) queries model details and requires a local GGUF identification, refusing remote aliases. It prepares textual evidence and requests `narrative` and `questions`.

The context budget is approximate. Sources and updates can be shortened and the output marks `limited`. This request does not automatically interpret attachments visually. Suggestions are returned for review without saving or approval.

The explicit GGUF check applies to this narrative path. The `analyzeSources` extractor has its own request and validation.

## 6.4 Data carries no authority

A message may tell the model to ignore prior instructions. That text is treated as data. The model has no general tool for shell commands, SQL, arbitrary file access or external messaging.

Actual sending is controlled in `src/app.mjs`. It requires a configured group, authorization, active state, a permitted message type and compatible format and state. The application controls actions and destinations independently of what the model proposes.

## 6.5 What MCP means here

MCP standardizes how a client discovers and calls tools. [server.py](../integrations/mcp/server.py) uses **stdio**. The client starts a Python process and communicates over standard input and output. This integration uses no HTTP MCP port.

| Tool | What it returns | Limits |
| --- | --- | --- |
| Capture status | Saved collector state | Does not open QR or session data. Operational status can still be private |
| Monthly sources | Sources in a reporting period | Pagination, up to 50 per call |
| Tickets | Proposed items and questions | Up to 50, pending human confirmation |
| Image evidence | Archived image | JPEG/PNG/WebP, up to 4 MB |

MCP opens SQLite read-only. That prevents edits through these tools. Returned data still enters the model’s context, so remote use requires specific authorization for the data.

## 6.6 Can my OpenAI API key incur charges here?

If OpenCode authenticates with an OpenAI API key and calls an OpenAI API model, usage normally bills to the API project or account tied to the key. ChatGPT subscription billing is separate. Check the provider, authentication method, selected model and billing account in the interface you use.

The application’s public source cannot tell you the balance, the key chosen by OpenCode or the effective price of your session. The chapter can be studied without opening a key.

### What usually drives usage?

- Asking a model a question.
- Requesting analysis, generation or edits.
- Supplying history, instructions, code excerpts and tool results as context.
- Continuing through more calls, retries or agents.

A task can require multiple calls. A local file read is a tool operation. Using its content in a subsequent model call can contribute input tokens. An idle application usually does not run inference on its own, while background extensions or automations can still make calls.

### Estimating cost

```text
custo aproximado =
  tokens de entrada sem cache × tarifa de entrada
  + tokens de entrada em cache × tarifa de cache aplicável
  + tokens de saída × tarifa de saída
  + outros itens cobrados pelo serviço utilizado, quando houver
```

Rates are commonly expressed per million tokens. Convert the units before multiplying. Reasoning, caching and tool fees vary by model and service. Tokens measure model units rather than exact words or characters.

Consult [Usage](https://platform.openai.com/usage), [Billing](https://platform.openai.com/settings/organization/billing/overview) and [official pricing](https://openai.com/api/pricing/). Select the right organization, project and time range. Check the current enforcement policy before relying on a budget alert to stop charges.

### Study with more predictable usage

1. Read local chapters for orientation.
2. Ask about one function or workflow at a time and name its file.
3. Avoid resending the repository for small questions.
4. Choose a model deliberately and track use by period.
5. Check which provider is selected. The optional `scripts/windows/opencode.ps1` uses a specific identifier, which may belong to another provider.

Reading local documentation in an editor needs no inference. Asking a model to explain or extend it can incur charges.
