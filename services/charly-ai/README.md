# Charly IA · Olivia 3.6

The Bull Academy preview uses a dedicated Olivia 3.6 service, core revision `3453702`, at `/opt/o7/apps/bullbear-olivia36`. It has its own PostgreSQL/pgvector database, volume and signing secret. Only the reusable core code is recovered from the existing verified core; no other customer's knowledge, database or credentials are copied. The provider key comes from Bull Studio's existing configuration and stays in a mode-0600 server environment file.

The browser calls `https://olivia.o7digitalgroup.com/bullbear-preview/`. Exact allowed origins are localhost/127.0.0.1 port 4321 and Bull's stable preview/dev aliases. Identity tokens are signed, expire after one hour and bind to the caller's origin. Client code, visitor ID, language, consent and payload size are checked on every message. The API exposes only the widget routes and health, never the core administrative API. Provider replies and history are persisted by the engine; browser-supplied assistant messages cannot insert authoritative replies.

The old shared inbox remains a Bull-only bridge for visitor messages, operator takeover and explicit lead submissions. Saving an inbox copy is best effort; a storage failure cannot block an AI answer from the dedicated database. The engine checks known operator takeover before generating an answer. Its genuine replies are copied to the inbox server-side. Contact forms require explicit contact agreement, and no contact form is submitted during QA.

## Knowledge

After the site build, `build-knowledge.mjs` extracts the rendered Spanish pages and complete course, event, webinar, mentor and news catalogues from the published CMS snapshot. The public `charly-knowledge.json` contains already-public website content, never CMS credentials, Stripe IDs or editorial workspaces. Its source is fixed to the Bull dev hostname. The backend checks that fixed publication every minute during chat activity and applies updates atomically; failed downloads or embedding generation retain the existing knowledge. Startup never replaces a newer publication with an older bundled seed. Browser page text and history cannot replace this approved knowledge.

The widget retains the existing session-storage key for conversation continuity. Runtime responses must identify client `bullbear` and version `3.6.0`. Presence comes from service health, not an inactivity timer. Before agreement, pressing Send explains the required checkbox and sends no message. Closing or navigating preserves the consented local session. Core replies follow the visitor's message language, independently of the page language.

## Deployment and rollback

1. Run the website build, Python protocol tests and widget checks. The build prepares ignored `knowledge/` artifacts.
2. Copy this directory to the Bull-only VPS directory, excluding `.env*`, `core/` and Python caches.
3. Run `bootstrap-vps.py` as root with Bull's provider configuration on stdin. It generates dedicated credentials once and verifies the recovered revision. Never print secrets.
4. Run `docker compose up --build -d`. The host binding is loopback-only port 8148. Dedicated private and egress /28 subnets are recorded in the compose file because the host's default Docker address pool is exhausted; check overlaps before initial deployment.
5. Verify the loopback health and a real consented answer, then run `install-proxy.py`. It backs up and validates nginx before adding only the Bull prefix and reloading. Existing routes are retained.
6. Commit with a GitHub-verified signature, push dev, wait for the exact automatic Git deployment to be READY, deploy through Vercel CLI and update only the preview alias. No official-domain DNS change is required.

Rollback the website revision/preview independently. Stop only the Bull compose stack and retain its database volume. Remove only the Bull nginx location if retiring it; never restore a full old proxy configuration over other applications' changes.
