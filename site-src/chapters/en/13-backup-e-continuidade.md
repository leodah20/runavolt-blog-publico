## Three different signals

| Signal | Check | Still unverified |
| --- | --- | --- |
| Service responds | Process and a recent local heartbeat | Whether work has drained from every queue |
| Ollama and model available | Model appears in catalogue without inference | Whether analysis interprets individual cases correctly |
| Copy verified | Integrity of a copy made in a consistent state | Whether evidence can be restored and opened |

The [Ollama model catalogue](https://docs.ollama.com/api/tags) does not require text generation. Use a separate, on-demand synthetic analysis to check whether inference works. Measure latency and extraction quality separately.

## Restore rehearsal with fictional data

1. Create a disposable database with a ticket, an update and a fictional piece of evidence. Use lab-only keys.
2. Make a consistent copy using a mechanism that understands SQLite. In WAL mode, copying only the main file while writes are in progress can omit recent changes.
3. Restore to an isolated directory. Check integrity, counts, links and whether a media file opens. Keep this work separate from the active collector and database.
4. Record time, result and scope. A lab pass establishes the result of that rehearsal. A production schedule and actual backup recovery require separate evidence.

The [SQLite WAL documentation](https://www.sqlite.org/wal.html) explains the database file, write state and checkpoints. The [persistence chapter](03-fluxo-de-dados.md) explains the roles of plaintext columns and keys in recovery.

## What it takes to operate independently of the PC

GitHub Pages hosts the documentation. A lab VM can test CPU architecture, the collector browser and session, SQLite, media, model performance and measured costs with invented data. Before making a production decision, cover persistence, restoration, access control, key custody, privacy, monitoring and rollback. Identify who can recover each secret with authorization.

## Exercise: a green backup and no restore evidence

A file was created today, but there is no recovery report. What status would you present?

**Expected:** recent copy, restoration unverified. Plan an isolated rehearsal and keep the active environment out of the restore test.
