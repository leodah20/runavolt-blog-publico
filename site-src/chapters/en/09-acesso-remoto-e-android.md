## From 5G to the same Ticket Center

Think of the reception desk in a building. The address gets you there, the door protects the entrance and your credentials determine where you can go. In the pilot, the APK opens the Ticket Center’s HTTPS address. The database and server stay on the computer.

```mermaid
flowchart LR
  A[Android or browser] -->|HTTPS| B[Tunnel gateway]
  B --> C[Agent on the computer]
  C --> D[Ticket Center bridge]
  D -->|Allowed route and session| E[Local API]
  E --> F[(SQLite and evidence)]
```

The **tunnel** brings traffic to the computer without making the collector port public. The **bridge** forwards an explicit set of routes, with login and request checks. The **collector** archives sources and runs the application. Turning the computer off removes the origin, even if the address still resolves. SQLite and Ollama stay local. See the [ngrok HTTPS endpoint documentation](https://ngrok.com/docs/gateway/endpoints/http).

## Two access paths, two boundaries

| Access | First control | Still required |
| --- | --- | --- |
| Private, through Tailscale Serve | Authorized device and account within the tailnet | Application permissions and an available server |
| Pilot without VPN, through an HTTPS tunnel | Public address and valid certificate | Individual login, session, permissions and an available server |
| GitHub Pages | Public documentation | Static pages without a connection to the live API |

A VPN places a device on a private network. The application tunnel delivers only the service explicitly forwarded. Local access remains useful for troubleshooting when the remote edge or mobile connection is unavailable.

## When the APK needs an update

A fix to HTML or CSS served by the Ticket Center can appear in the browser and app without a reinstall. Changes to the launch screen, compiled URL, WebView behavior or bundled resources can require a new APK. Test an authenticated flow in both interfaces and distinguish a fresh install from an upgrade. The [private panel documentation](../docs/PAINEL-PRIVADO.md) describes the private network option.

## Exercise: works on the PC, fails on 5G

The local app opens. On 5G, the login page loads but the ticket list returns 401. Which part has already responded?

**Answer:** DNS, HTTPS and the response path to the browser are working for that request. The 401 points to missing or invalid authentication for the ticket list. Check the session and that request before restarting processes. Failure to establish HTTPS would be a different symptom.
