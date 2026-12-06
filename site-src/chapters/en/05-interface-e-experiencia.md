## What to distinguish in the current interface

Ticket context and photo context are separate. In Evidence, a note can describe an individual attachment while preserving its caption and source. In the Context form, suggestions come from records and become accepted only after human review. Dark mode and responsive layout also need to work in WebView. See [Evidence](11-evidencias-multimidia.md).

## 5.1 Interface components

| Screen | Structure | Behavior | Style |
| --- | --- | --- | --- |
| Setup | `web/setup.html` | `web/setup.js` | `web/setup.css` |
| Ticket Center | `web/cases.html` | `web/cases.js` | `web/cases.css` |
| History | `web/history.html` | `web/history.js` | Stylesheets linked in the HTML |
| Monthly review | `web/closing.html` | `web/closing.js` | `web/closing.css` |
| Draft | `web/draft.html` | `web/draft.js` | `web/draft.css` |

The server delivers these files directly. JavaScript uses the DOM without React or Vue in this code. The DOM is the browser’s in-memory representation of the HTML elements. Changing a node changes the display.

## 5.2 Five steps for reading the Ticket Center

Open [cases.js](../web/cases.js) and follow these steps:

1. **Helpers:** `$` finds an element by ID, `node` creates elements and `button` associates actions.
2. **State:** `model`, `selected`, `detail`, `tab` and `contextDirty` store the current UI state.
3. **Network:** the wrapper adds the API path, applies a timeout and turns HTTP failures into exceptions. Public examples use fictional paths.
4. **Rendering:** `renderList` and `renderDetail` display current state as elements.
5. **Interaction:** events change filters, open tickets or submit actions. The response updates the display.

### Local state and database state

Typing changes the form. Saving persists a change the server accepts. Closing the screen before saving can discard what was entered.

Pressing Tab to take a suggestion only fills the field. Saving records the human confirmation.

## 5.3 An update from click to persistence

```text
clique “Registrar atualização”
  → formulário de nota
  → coleta dos campos e da versão lida
  → POST JSON
  → validação HTTP
  → CaseBoard.change
  → transação SQLite e incremento da versão
  → detalhe atualizado em JSON
  → renderização
```

Form validation guides the user. The server makes the final decision because requests can also arrive without using the UI.

`listRequest` and `detailRequest` help handle asynchronous responses. If a user changes selection quickly, an older response must not replace the current detail. Response ordering matters even for one user.

## 5.4 Render untrusted text safely

The `node` helper sets `textContent`. A message with `<script>` appears as text. `innerHTML` interprets markup and requires additional care around untrusted input.

The CSP restrictions in `src/cases/http.mjs` go to the browser in response headers. Safe rendering and restrictive headers work together.

## 5.5 Interface choices that reflect the workflow

- **Date submitted** and **date of service** have separate labels.
- A **suggested location** must be confirmed.
- **Missing context** and **work in progress** describe different conditions.
- **Evidence** brings attachments and source linking together.
- **More actions** groups occasional operations and keeps the primary action visible.
- **Archive** preserves sources and allows restoration when appropriate. Merging duplicate tickets has a separate trail.

These choices expose product rules in the interface. Clear visual design still needs to distinguish dates, stages and confirmations.

## 5.6 History and monthly review

Opening media in History does not link it to a ticket. Choosing a source, selecting a ticket, creating one and ignoring a source are distinct actions. Proximity in time can suggest context. The link still needs confirmation.

During monthly review:

1. Review sources and attachments under **To review**.
2. Confirm to move the item to **Checked** and advance the queue.
3. Extract context and media for manual use.
4. Optional draft issuance in the dashboard adds decisions, narrative and print checks.
5. Changes to sources require another review.

`web/draft.js` displays a draft the browser can print or save as PDF. DOCX generation and approval of the narrative are separate operations.

## 5.7 Accessibility and responsive behavior in code

Look for native `button` elements, focus after actions, `aria-pressed`, notices and styles for narrow widths. Keyboard navigation and written state make the tool easier to use.

**Exercise:** decide what should persist after a refresh and what can live only during the interaction, such as the selected tab or a search filter. Compare your choices with the interface files.

### One visual identity across different surfaces

In Campo Orbital, accent colors mark focus, selection and action. The ticket queue prioritizes comparing requests. The blog index uses numbers, headings and descriptions to guide reading. Android displays the same web interface, with native launch and connection messaging.

Short motion reinforces state. Under `prefers-reduced-motion`, the blog entrance is static while the content stays available. Test the index by pressing Tab, filtering articles and checking visible focus at a mobile width.
