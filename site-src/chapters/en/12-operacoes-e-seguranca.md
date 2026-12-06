## Read one inspector row

The example uses a fictional route and an IP address reserved for documentation.

| Field | Example | What the value tells you |
| --- | --- | --- |
| Layer | HTTPS bridge | The exchange was seen at the remote entry point |
| Origin | 198.51.100.24 | External address seen through trusted forwarding |
| Local peer | Loopback | TCP peer connected to the local service |
| Method, route and status | GET /api/exemplo/cases → 200 | This read received a response |
| Profile | Editor | Profile assigned to the authenticated session at capture time |
| Input, output and duration | 0 B, 2.4 KiB, 18 ms | Measurements for this HTTP exchange |

A proxy can forward an origin address. Trust it only when the request arrives through the configured trusted path. If the origin cannot be determined reliably, mark it unavailable and report the local peer separately. An Android or web classification describes the apparent client. It grants no permission.

## Application inspection and packet capture

One HTTP exchange may span several packets, and a packet with an ACK does not correspond to a whole web page. The same exchange may appear at the bridge and collector. The inspector’s scope is application metadata. Ethernet frames, unrelated network traffic and message contents are outside that scope. Use layer, route and status filters to compare equivalent measurements.

## Check the signal before blocking

An isolated 401 may be an expired session. A 403 can show authorization working as designed. A 429 marks a limit being reached. Review the sequence, route, available profile and expected behavior. Repeated failures may merit investigation. A shared IP or a legitimate automation can make a blanket block disruptive.

A local port inventory and real external exposure are different measurements. A loopback listener stays on the host, while an HTTPS tunnel can publish a selected path. The console stays local and excludes passwords, sensitive parameters and request bodies. Review controls against the [OWASP Top 10](https://owasp.org/projects/top-ten) and compare the concepts with the [HTTP chapter](04-http-apis-e-redes.md).

## Investigate each connection separately

In the lab-tested local console, compare **last attempt**, **last successful read** and **next run** for each flow. A flow without a linked thread is inactive. A flow that has never completed a read remains unconfirmed. A successful read can return zero messages.

In a fictional lab case, the ticket connector cannot load its credential while the conversation flow continues working. The summary indicates attention and the detail directs the administrator to the local vault. The timeline records the result and error category while omitting the credential, message and provider response. An administrator can request another read within its rate limit. The scope and sending permissions remain the same.

These features describe the version evaluated in the local lab. Public source may be older.

## Exercise: 200, 401 and 502 in the same minute

A check sees 200 for the login page, 401 for a ticket list request without a session and then 502 at the bridge for an authorized request. Where would you look first?

**Answer:** the first two may be expected. The 502 points to the path between the bridge and the local server. Check service health, timestamp and observation layer before resetting a password or blocking an IP.
