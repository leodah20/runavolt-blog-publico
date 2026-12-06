## Three identities to keep separate

Messages, media and tickets have different identities. A repeated reply can appear once in the history while the originals remain archived. Two photos with the same caption remain distinct. Linking a source to a ticket preserves the original record. See [Multimedia evidence](11-evidencias-multimidia.md).

## 3.1 From message to ticket

Follow the symbols in [app.mjs](../src/app.mjs), [core.mjs](../src/core.mjs) and [assistant.mjs](../src/assistant/assistant.mjs):

1. `message_create` delivers a message event to the client.
2. `inScope` checks the configured group, pause state and origin. Outbound messages use the destination (`to`), and received messages use the origin (`from`).
3. `enqueue` orders capture work. `capture` also checks time and recovery conditions.
4. `recordOf` normalizes the ID, timestamp, reporting month, bounded text and review state.
5. SQLite is queried by ID. An existing record is captured again only when certain pending details need to be added.
6. Text is encrypted and saved before media download is attempted.
7. Available media and quoted replies are retrieved when applicable. The record receives states such as `saved`, `failed`, `unavailable` or `too-large`.
8. In normal operation, the record goes through persistent recovery when enabled, or directly to `assistant.accept`.
9. The assistant distinguishes outbound text, linked replies, irrelevant conversation and possible new tickets.
10. Pending inputs are grouped. Local analysis proposes verbatim facts and links.
11. Validation checks sources and quotes. The ticket and links are written in a transaction.
12. Within authorization and configured limits, the workflow can send either a registration confirmation or a question. Replies have their own acknowledgement.

**Historical import follows a separate path.** `importMonth` captures with `override=true`, archiving the sources without automatically triggering the new-intake workflow. The History view lets the team organize those sources later.

## 3.2 The shape of a record

This is a simplified synthetic example.

```json
{
  "id": "fonte-sintetica-1",
  "timestamp": 1793451600,
  "month": "2026-10",
  "text": "Ar-condicionado da sala de reunião aguardando visita.",
  "type": "chat",
  "fromMe": false,
  "hasMedia": false,
  "mediaState": "none",
  "review": "unreviewed"
}
```

The timestamp is in October in São Paulo and November in UTC. The code computes `month` from the timestamp. The record can gain fields such as `quotedId`, `mime` and media state as capture proceeds.

## 3.3 Entities and tables

The modules define the schema in their `CREATE TABLE` statements. Read those declarations to study it.

| Table | Purpose | Definition |
| --- | --- | --- |
| `messages` | Indexable metadata, source payload and media | `app.mjs` |
| `assistant_items` | Proposed tickets, facts and states | `assistant.mjs` |
| `assistant_inbox` | Pending, processed, reply or ignored inputs | `assistant.mjs` |
| `assistant_links` | Message ID to ticket | `assistant.mjs` |
| `assistant_receipts` | Log of acknowledgements for replies | `receipts.mjs` |
| `recovery_meta` | Recovery settings, checkpoint and metadata | `recovery.mjs` |
| `recovery_jobs` | Persistent jobs, state and next attempt | `recovery.mjs` |
| `case_profiles` | Human context, version, events and tasks | `board.mjs` |
| `monthly_closings` | Reviews and adjustments by reporting month | `closing.mjs` |

Source records and human corrections are stored separately. `CaseBoard.detail` combines them for display. A confirmed profile value can take precedence in the view while the original remains available.

Some older documentation mentions `collection_notices`. The inspected code does not create that table. The listed modules describe the current schema. An existing database may also retain older structures.

## 3.4 Parameterized queries, indexes and transactions

```sql
-- Exemplo de consulta presente no desenho do sistema.
SELECT id, payload FROM messages WHERE month = ? ORDER BY ts LIMIT 500;
```

The driver supplies the value for `?`. The value is kept separate from the SQL statement. The `month_ts` index helps queries ordered by reporting month and timestamp.

A transaction uses `BEGIN IMMEDIATE`, `COMMIT` and `ROLLBACK` to keep changes consistent. Creating a ticket and marking its sources as processed belong together. If one step fails, rollback prevents a partial update.

SQLite runs in WAL mode. Reads and writes can coexist with less interference, while writers still compete for exclusive access. A copy of just the main file during active writes is not a verified consistent backup.

## 3.5 Payload encryption

`seal` and `open` in `core.mjs` use AES-256-GCM.

```text
armazenado = IV de 12 bytes + conteúdo cifrado + tag de autenticação de 16 bytes
```

Additional authenticated data (AAD) binds the ciphertext to its expected context, such as a source ID. Node.js and Python must agree on the algorithm, binary format and AAD.

A designated Windows credential holds the key and `vault.py` reads it in the intended workflow. Index metadata such as IDs, timestamps, reporting month and some states remains readable. Encryption covers selected contents.

## 3.6 Queues and failure modes

| Mechanism | Purpose | Survives restart? |
| --- | --- | --- |
| `enqueue` Promise | Orders capture in the process | No |
| `recovery_jobs` | Resumes delivery of archived sources to the assistant | Yes |
| `assistant_inbox` | Holds pending analysis work | Yes |

`RecoveryQueue` moves jobs through `pending → processing → done`. On startup, `processing` returns to `pending`, because the previous process may have stopped before completing work. Failed jobs receive a future attempt. Unique IDs prevent inserting the same job repeatedly.

The recovery checkpoint overlaps the previous window to find events close to the boundary. This requires deduplication. Access to older records depends on the authorized sources and recovery window.

An acknowledgement can be delivered just before a crash prevents local confirmation. `delivery-uncertain` records that uncertainty. Blind retries can duplicate messages even when local state is persistent.

## 3.7 Human edits and version conflicts

`CaseBoard.change` requires the version read by the form.

```text
Janela A lê versão 3 ── salva ──> versão 4
Janela B leu versão 3 ─ tenta salvar ─> HTTP 409; precisa recarregar
```

This is optimistic concurrency. The event records when the change was saved. When supplied, `occurredOn` is the day the event happened. Updating a profile does not send an external message.

## 3.8 From tracking to monthly review

`MonthlyClosing` collects candidates, source reviews, selected attachments, inclusion decisions, narrative and preventive work. A hash (`stamp`) summarizes the relevant state. Changing sources or the profile makes the prior review stale.

- Source confirmation and narrative approval are separate.
- The context package exports reviewed sources and selected attachments as TXT/ZIP.
- A fingerprint checks for changes between preparing and downloading a package.
- The printable draft is released after the required checks.
- Service dates need evidence and the workflow preserves any delivered final file.

**Exercise:** create columns for the source, automatic suggestion and human confirmation. Sort the fields returned by `CaseBoard.detail` into those columns.
