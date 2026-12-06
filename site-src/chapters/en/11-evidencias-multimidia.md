## Four records can describe one visit

In the sample intake, staff choose the relevant photo or video and add one sentence. They do not need access to other people’s conversations. An authorized email thread can supply a PDF for the same ticket. Each source supports something different. In **Evidence**, a reviewer can describe what each attachment shows while preserving the original. Evidence selected during monthly review can be included in the export.

```mermaid
flowchart LR
  A[Message and available media] --> B[Preserve source]
  B --> C[Text or transcribed speech]
  C --> D{Ticket identified?}
  D -->|Enough evidence| E[Link to ticket]
  D -->|Ambiguous| F[Triage]
  E --> G[Add attachment context manually]
```

## Strong links, candidates and duplicates

Start with a ticket number, quoted reply or tracked thread. A combination such as **equipment and location** can distinguish similar assets. An update covering the same test on two existing assets may belong on both tickets. A bare “it’s back” with two possible tickets belongs in triage rather than being assigned on timing alone.

Avoid repeated replies or duplicate copies of the same evidence within one ticket. Different photographs with an identical caption are two visual sources. Message identity and content identity serve different purposes. See the [historical media handler](../src/cases/history-media.mjs) and the [email integration](../src/cases/support-mail.mjs). Public source copies may predate the pilot described here.

## A transcript covers speech

Local transcription, when available, extracts speech within the processing limits. It cannot establish what a display showed when characters were not read aloud. It may miss a negation, confuse an asset name or capture unrelated speech. Check the original or a verified note. For media still in the queue, check capture and analysis status before taking action on the app.

## Email can change what remains pending

Replies in an authorized thread extend the history, and accepted attachments can become evidence. “I’ll send a revised quote” can move the next step to waiting for a quote. Purchase, installation and service recovery still require evidence.

## Exercise: three messages, two destinations

Two different photos arrive with the same caption, together with a video explaining a test on the units in rooms A and B. How should you store them?

**Expected:** preserve both photos, link them where the sources support that connection, and treat the transcript as supporting text. Update both tickets if the message supports the result for both. Leave any unassignable image in triage and ask for context from the application by default.
