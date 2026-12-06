## Login, session and authorization

**Authentication** identifies the account. A **session** lets the application recognize that account on later requests. **Authorization** decides whether the account can take this action on this ticket. **Attribution** records who performed the accepted action. A cookie, IP address and role each provide different information.

```mermaid
flowchart LR
  R[Request] --> S{Valid session?}
  S -->|No| N[Login or 401]
  S -->|Yes| P{Permission for action?}
  P -->|No| D[403]
  P -->|Yes| A[Perform and attribute to account]
```

## Least privilege in practice

A collaborator can read the support team’s tickets and add a note while account administration stays separate. The category is specific to this fictional company’s workflow. The server checks permission for the actual ticket being modified. Hiding a button helps users navigate, while authorization is enforced on the server.

The Operations Console has its own boundary. Administrative login to the remote Ticket Center grants no route to that console over the APK or the tunnel. Inventory, traffic and diagnostic data stay outside the remote application. See the [private panel documentation](../docs/PAINEL-PRIVADO.md) for the private network route.

## Record who did what without collecting secrets

The authenticated session provides the profile. The observed address can help diagnose a connection. Multiple accounts may share an egress IP, and one account can alternate between Wi-Fi and 5G. Keep only the trail needed to explain an action. Keep passwords, cookies, tokens and ticket contents out of teaching HTTP logs.

Discard invalid sessions as appropriate and check each action. Session cookies and origin checks cover different controls. A legitimate session still needs authorization. See the [OWASP Top 10](https://owasp.org/projects/top-ten) guidance on access control and authentication.

## Exercise: build the test matrix

Use a fictional database and compare opening the page without a session, saving a note as a read-only account and saving as an authorized account. Compare web and Android.

**Expected:** login or 401 when signed out, denial without a write for read-only, and a saved note with attribution for the authorized account. The administrative console must remain outside the forwarded routes in all cases.
