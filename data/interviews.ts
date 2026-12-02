import type { InterviewsMap } from '../lib/types'
// Interview questions per skill — each item is {q, doc} where doc is the canonical reference URL
export const INTERVIEWS: InterviewsMap = {

// ── API Design ────────────────────────────────────────────────────────────────
'rest': {
  junior: [
    {q:'What is the difference between PUT and PATCH? When would you use each?', hint:'PUT = full replacement, idempotent · PATCH = partial update, may not be idempotent · same URL, different intent'},
    {q:'Why should a successful POST return 201 instead of 200?', hint:'201 = resource created · include Location header or body with new resource · 200 only means "ok", not "created"'},
    {q:'What is the difference between a path parameter and a query parameter? Give an example of each.', hint:'path = identity (/users/42) · query = filtering/pagination (/users?status=active) · path is required, query is optional'},
    {q:'What HTTP status code do you return for a validation error? For an unauthenticated request?', hint:'422 Unprocessable Entity = validation · 401 Unauthorized = not authenticated · 403 Forbidden = authenticated but not allowed'},
  ],
  middle: [
    {q:'What is cursor-based pagination and why is it preferred over offset pagination at scale?', hint:'OFFSET N re-scans N rows each time · cursor = WHERE id > last_seen_id, constant cost · stable under concurrent inserts'},
    {q:'What does idempotency mean? Which HTTP methods should be idempotent by design?', hint:'same request N times = same result as once · GET, PUT, DELETE are idempotent · POST is not · important for safe retries'},
    {q:'What is an Idempotency-Key header and when do you use it?', hint:'client-generated UUID per request · server caches response keyed by it · prevents duplicate charges/emails on retry · used on POST/PATCH'},
    {q:'What is spec-first API design with OpenAPI and what problems does it solve?', hint:'write YAML before handler · enables code generation, contract tests, breaking-change detection · forces design decisions upfront'},
  ],
  senior: [
    {q:'How would you version a REST API across teams? What are the trade-offs between URL, header, and query-param versioning?', hint:'URL (/v1/) = visible, cacheable, simple · header (Accept-Version) = clean URLs, harder to test · query (?v=1) = easiest but pollutes params · most teams use URL'},
    {q:'What is a BFF (Backend for Frontend) and when does one API for all clients become a problem?', hint:'mobile needs minimal payload, web needs richer data · shared API forces slowest client to dictate contract · BFF = API shaped for one surface · trade-off: more services'},
    {q:'What does it mean to "design for evolution"? What changes are safe vs breaking in a REST API?', hint:'safe = add optional field, add endpoint · breaking = remove field, change type, add required param · Deprecation + Sunset headers · additive-only principle'},
    {q:'How do you govern API design consistency across multiple teams at scale?', hint:'Spectral linting in CI · oasdiff for breaking change detection · API design reviews · shared style guide · centralized OpenAPI registry'},
  ],
},

'graphql': {
  junior: [
    {q:'What is the N+1 problem in GraphQL? Give a concrete example.', hint:'1 query for posts + N queries for each post\'s author · happens when resolvers call DB per field · solution = DataLoader batching'},
    {q:'What is a GraphQL resolver?', hint:'function that returns data for one field · receives (parent, args, context) · composes into a tree · execution = walking resolver tree'},
    {q:'What is the difference between a query and a mutation in GraphQL?', hint:'query = read, side-effect free · mutation = write, returns updated state · both can return complex types · mutations run serially, queries in parallel'},
  ],
  middle: [
    {q:'How does DataLoader solve the N+1 problem? What does "batching within one execution tick" mean?', hint:'collects all keys within one event loop tick · fires single WHERE id IN (...) · per-request instance to avoid cross-request caching · deduplicates duplicate keys'},
    {q:'Why should you limit query depth and complexity in a GraphQL API?', hint:'unbounded nesting = exponential DB queries · complexity score per field · depth limit (e.g. 7) · reject before execution · prevents DoS'},
    {q:'What are persisted queries and why are they used in production?', hint:'client registers query hash at deploy time · sends only hash at runtime · prevents arbitrary query strings · eliminates injection · enables analysis'},
    {q:'Why should mutations return result unions instead of bare types?', hint:'union CreateOrderResult = Order | ValidationError | InsufficientStockError · errors in type system · callers forced to handle all cases · no exceptions to catch'},
  ],
  senior: [
    {q:'What is GraphQL Federation and how does it let teams own their own slice of the graph?', hint:'each service defines its own subgraph · gateway composes them · @key directive = entity boundary · teams deploy independently · Apollo Federation / Hive'},
    {q:'What is field-level authorisation and why is gateway auth alone insufficient?', hint:'gateway = is user authenticated · field = can this user see User.ssn · resolver-level check · context carries permissions · gateway can\'t see field context'},
    {q:'How do you govern schema evolution in a GraphQL API used by multiple consumers?', hint:'schema registry (Apollo Studio / Hive) · breaking change CI check · deprecate fields, never remove · consumer notification · usage tracking before removal'},
  ],
},

'grpc': {
  junior: [
    {q:'What is the difference between gRPC and REST?', hint:'gRPC = binary (protobuf), HTTP/2, strongly typed, code-generated clients · REST = text (JSON), HTTP/1.1+, flexible, manual clients · gRPC = internal services, REST = public APIs'},
    {q:'What is a Protocol Buffer and why are field numbers important?', hint:'binary serialisation format · field number = wire identity, not field name · enables forward/backward compatibility · never reuse a number · name can change, number cannot'},
    {q:'What happens if you change or reuse a proto field number?', hint:'old clients decode new data as old type = silent corruption · use reserved to retire numbers · only add new fields at the end · buf breaking detects this in CI'},
  ],
  middle: [
    {q:'Why must you always set a deadline on outgoing gRPC calls?', hint:'without deadline = goroutine blocked forever if downstream hangs · context.WithTimeout · propagated through the call chain · missing deadline = cascading slow failure'},
    {q:'How do gRPC interceptors work? How are they similar to HTTP middleware?', hint:'UnaryInterceptor wraps handler · ChainUnaryInterceptor composes them · same pattern as HTTP middleware · use for: auth, logging, tracing, retry · applied at server and client'},
    {q:'What is the difference between server streaming and bidirectional streaming in gRPC?', hint:'unary = 1 req / 1 resp · server streaming = 1 req / N resp (large datasets) · client streaming = N req / 1 resp · bidi = N req / N resp (chat, real-time)'},
    {q:'What does buf.build provide for protobuf schema governance?', hint:'buf lint = style rules · buf breaking = breaking change detection · buf generate = code gen · replaces protoc scripts · CI-friendly · schema registry'},
  ],
  senior: [
    {q:'What is gRPC-Gateway and when would you use it alongside a gRPC service?', hint:'generates HTTP/JSON reverse proxy from proto annotations · internal callers use gRPC · external / browser callers use REST · one proto = two protocols · no duplicate logic'},
    {q:'What is client-side load balancing in gRPC and why does the default long-lived connection create a problem?', hint:'gRPC reuses one long-lived HTTP/2 connection · all traffic goes to one backend · need name resolver + round_robin balancer · or use service mesh (Envoy)'},
    {q:'How do you detect and prevent breaking changes in a proto schema in CI?', hint:'buf breaking --against .git#branch=main · exits non-zero on removed fields, type changes, number reuse · blocks PR merge · combine with lint for style'},
  ],
},

'websockets': {
  junior: [
    {q:'How does a WebSocket connection differ from a standard HTTP request?', hint:'HTTP upgrade (101 Switching Protocols) · full-duplex TCP after handshake · persistent connection · server can push without client request · not request/response'},
    {q:'When would you choose SSE over WebSockets?', hint:'SSE = server-push only, one direction · auto-reconnect built in · works over HTTP/2 · simpler client (EventSource) · WebSocket = bidirectional · SSE for feeds/notifications, WS for chat/games'},
    {q:'What is a heartbeat ping and why do you need one for WebSocket connections?', hint:'TCP FIN may not arrive on silent disconnect · ping every 30s, expect pong within 10s · no pong = close connection · prevents ghost connections leaking goroutines'},
  ],
  middle: [
    {q:'How would you broadcast a message to all clients connected across multiple server nodes?', hint:'in-process hub doesn\'t reach other nodes · Redis Pub/Sub as message bus · each node subscribes, publishes on message · fire-and-forget vs Redis Streams for durability'},
    {q:'Why must you authenticate the WebSocket connection during the HTTP upgrade, not after?', hint:'upgrade request is HTTP = normal auth middleware applies · JWT in query param or first message · never send data to unauthenticated socket · no second chance after upgrade'},
    {q:'What is backpressure in the context of WebSockets and how do you handle a slow consumer?', hint:'send buffer fills when client reads slower than server writes · options: block briefly, then drop message · never block goroutine indefinitely · monitor send buffer depth'},
  ],
  senior: [
    {q:'How do you implement a presence system (online/offline) across multiple WebSocket nodes using Redis?', hint:'SET online:{userID} 1 EX 60 · client heartbeat every 30s refreshes TTL · TTL expiry = user offline · no explicit disconnect event needed · works across all nodes'},
    {q:'What is the message ordering guarantee (or lack thereof) across partitioned pub/sub?', hint:'Redis Pub/Sub is fire-and-forget, no ordering guarantee across nodes · add sequence numbers if order matters · buffer out-of-order on client · or use Kafka for strict ordering'},
    {q:'How do you handle graceful shutdown of a WebSocket server without dropping active connections?', hint:'stop accepting new connections · drain active connections: close after current message · set deadline on existing connections · SIGTERM → drain → exit · connection counter'},
  ],
},

'rate-limiting': {
  junior: [
    {q:'What HTTP status code should a rate-limited request receive? What header tells the client when to retry?', hint:'429 Too Many Requests · Retry-After: N seconds or epoch · X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset · well-behaved clients back off automatically'},
    {q:'Why should you rate limit by user ID rather than IP address?', hint:'NAT / office networks share one IP · mobile carriers = many users one IP · IP limit punishes innocent users · prefer API key or authenticated user ID · IP as fallback only'},
    {q:'What is the difference between a fixed window and a sliding window rate limiter?', hint:'fixed window resets at :00, :01, etc. · sliding window = rolling last N seconds · fixed is simpler, has burst edge case · sliding = smoother but more memory (sorted set)'},
  ],
  middle: [
    {q:'What is the burst edge case in a fixed window rate limiter?', hint:'60 req/min window resets at :00 · send 60 at :59 + 60 at :00 = 120 in 2 seconds · window boundary allows double-rate burst · sliding window eliminates this'},
    {q:'How would you implement a distributed sliding-window rate limiter using Redis?', hint:'sorted set keyed by user · ZREMRANGEBYSCORE to evict old entries · ZADD current timestamp · ZCARD = count in window · pipeline = one round trip · EXPIRE on key'},
    {q:'What is a circuit breaker and how does it relate to rate limiting?', hint:'open after N failures, stop calling downstream · probe with single request after timeout · closed = normal, open = fail-fast, half-open = probing · prevents cascading failure · complements rate limiting'},
  ],
  senior: [
    {q:'What is adaptive rate limiting and when does static rate limiting become insufficient?', hint:'tighten limits when DB queue depth / CPU / latency exceeds threshold · static limits can\'t react to load spikes · dynamic = loop between metrics and limit config · Envoy + Prometheus integration'},
    {q:'Why is rate limiting better implemented at the API gateway level than per-service?', hint:'per-service implementations drift · gateway = single enforcement point · Kong, Envoy, NGINX plugins · consistent limits with zero per-service code · easier to audit and change'},
    {q:'How do you monitor for rate limit abuse without generating alert noise?', hint:'alert when 429 rate > 1–2% of traffic · track by client ID to find offenders · distinguish intentional retry (good) from buggy client (bad) · dashboard + slow-burn alert'},
  ],
},

'api-docs': {
  junior: [
    {q:'What is an OpenAPI specification? What does it describe?', hint:'YAML/JSON schema for REST APIs · paths, methods, request/response shapes, auth · machine-readable · foundation for code gen, mocking, contract tests · Swagger UI renders it'},
    {q:'Why should API documentation be generated from the same source as the server code?', hint:'hand-written docs diverge from code · single source of truth = spec file · oapi-codegen generates Go server stubs · drift = broken client integrations'},
    {q:'What fields in an API response most commonly need explicit documentation?', hint:'enum values (what does status mean?) · units (cents not dollars) · nullable vs optional · timezone on timestamps · error code meanings · format (UUID, ISO 8601)'},
  ],
  middle: [
    {q:'What does "spec-first" mean? What advantage does writing the YAML before the handler give you?', hint:'design the API contract before writing code · forces explicit decisions on shape, errors, auth · reviewable as a diff · generate stubs so spec is always in sync · catch design mistakes cheaply'},
    {q:'How do you detect breaking API changes automatically in CI?', hint:'oasdiff breaking old.yaml new.yaml · exits non-zero on: removed field, type change, added required param · Spectral for style rules · blocks merge on violations'},
    {q:'What is Schemathesis and what kind of tests does it generate?', hint:'reads OpenAPI spec, generates property-based HTTP tests · fuzzes inputs, checks status codes, response shapes · finds edge cases spec says should work but code rejects · runs in CI'},
  ],
  senior: [
    {q:'What is the difference between the Deprecation header and the Sunset header?', hint:'Deprecation: true = endpoint is deprecated now · Sunset: date = when it will be removed · machine-readable, clients can act on them · must be on every response from deprecated endpoint'},
    {q:'How do you run a successful API deprecation workflow from announcement to removal?', hint:'add Deprecation + Sunset headers → notify consumers → monitor usage (who still calls it?) → reminder emails → remove on sunset date · measure usage before removing'},
    {q:'What makes a developer portal more than just a rendered OpenAPI spec?', hint:'getting-started guides · auth walkthrough · code samples in multiple languages · sandbox / try-it-out · changelog · SDKs · the spec is the foundation, not the product'},
  ],
},

// ── Auth ──────────────────────────────────────────────────────────────────────
'session-auth': {
  junior: [
    {q:'What are the three cookie attributes that make a session cookie secure? What does each one protect against?', hint:'Secure = HTTPS only · HttpOnly = JS can\'t read it (XSS-proof) · SameSite=Lax = blocks cross-site POST (CSRF)'},
    {q:'Why must you store sessions in Redis instead of in-process memory?', hint:'in-process = sticky sessions required · Redis = any node reads same session · horizontal scaling needs shared state · also survives process restarts'},
    {q:'What is session fixation and how do you prevent it?', hint:'attacker sets a known session ID before login · victim logs in with attacker\'s ID · attacker hijacks the now-authenticated session · fix: regenerate session ID on login'},
  ],
  middle: [
    {q:'What is the difference between sliding and absolute session expiry? Why do you need both?', hint:'sliding = TTL resets on every request, keeps active users in · absolute = hard expiry regardless of activity · use both: slide 1 day, absolute 7 days · prevents infinite sessions'},
    {q:'How would you let users view and revoke their active sessions from their account settings?', hint:'store metadata per session: IP, user-agent, created_at, last_seen · list sessions in UI · revoke = DEL session:{id} in Redis · common in Google, GitHub account settings'},
    {q:'What is a concurrent session limit and when would a product use it?', hint:'limit N active sessions per user · on N+1 creation, revoke oldest · SaaS products use it to prevent credential sharing · notify user of new device login'},
  ],
  senior: [
    {q:'How do you immediately invalidate all active sessions for a user in a distributed system?', hint:'store session IDs in a Redis set per user · on compromise: DEL all keys in that set · or bump a "password_changed_at" version in user record and validate against each session · must be synchronous'},
    {q:'When would you choose session-based auth over JWTs? What are the trade-offs?', hint:'sessions = instant revocation, Redis lookup per request · JWT = stateless, no lookup, but revocation requires blocklist · sessions win for: admin tools, sensitive ops, instant logout · JWT wins for: microservices, scale'},
    {q:'How do you handle session invalidation on password change without disrupting legitimate users?', hint:'invalidate all sessions except current · give current session a 5-min grace period · or force re-auth on next request · send notification to other devices · log the event'},
  ],
},

'jwt': {
  junior: [
    {q:'A JWT has three parts. What are they? Is the payload encrypted?', hint:'header (alg, typ) · payload (claims) · signature · base64-encoded, NOT encrypted · anyone can decode the payload · use HTTPS, never put secrets in payload'},
    {q:'Why should JWTs never contain passwords or PII?', hint:'payload is base64, trivially decoded · token may be logged, stored in browser history, passed to third-party services · treat JWT as a signed but public document'},
    {q:'What claims must you validate when receiving a JWT?', hint:'exp = not expired · iss = correct issuer · aud = intended for this service · signature = valid key · nbf = not-before if present · all must pass, not just signature'},
  ],
  middle: [
    {q:'What is the access token + refresh token pattern? Why is the access token short-lived?', hint:'access token: 15min, used on every request · refresh token: 7–30 days, stored in httpOnly cookie, only used to get new access token · short access token = stolen token expires quickly'},
    {q:'What is an algorithm confusion attack on JWTs and how do you prevent it?', hint:'attacker changes alg header from RS256 to HS256 · server uses public key as HMAC secret · attacker can forge tokens · fix: explicitly validate alg in keyFunc, never trust header alg'},
    {q:'What is RS256 vs HS256? When do you use each?', hint:'HS256 = shared secret, symmetric · RS256 = private key signs, public key verifies · RS256: multiple services can verify without the secret · HS256: simpler, single-service only'},
  ],
  senior: [
    {q:'What is refresh token rotation? What does it protect against?', hint:'issue new refresh token on every use · mark old one as consumed · if consumed token is presented again → revoke entire family (theft signal) · protects against stolen refresh token being used silently'},
    {q:'What is a JWKS endpoint and how does it enable zero-downtime key rotation?', hint:'/.well-known/jwks.json publishes public keys · introduce new key → dual-accept old + new for one TTL cycle → retire old · verifiers fetch keys dynamically · no restarts or config changes needed'},
    {q:'Can a JWT be revoked before expiry? What are the trade-offs of a blocklist?', hint:'pure JWT = not revocable · blocklist = check token ID (jti) against Redis set · adds a lookup per request (partially stateful) · or: short expiry + refresh rotation eliminates most revocation needs'},
  ],
},

'oauth': {
  junior: [
    {q:'What is the difference between OAuth 2.0 and OIDC?', hint:'OAuth 2.0 = authorization framework (who can do what) · OIDC = identity layer on top (who is the user) · OIDC adds ID token, userinfo endpoint, standard claims · OAuth alone cannot tell you who the user is'},
    {q:'What is the difference between an ID token and an access token?', hint:'ID token = proves identity, for your app to know who logged in · access token = authorization, for calling APIs on user\'s behalf · never use access token to identify a user · they have different audiences'},
    {q:'What is the purpose of the state parameter in an OAuth authorization request?', hint:'random value stored in session before redirect · verified on callback · prevents CSRF on the redirect · attacker cannot forge a callback that the server accepts · mandatory, not optional'},
  ],
  middle: [
    {q:'What is PKCE and what attack does it prevent?', hint:'Proof Key for Code Exchange · client generates code_verifier, sends code_challenge (SHA-256 hash) · on exchange, sends verifier · prevents auth code interception by malicious app or proxy · mandatory for public clients'},
    {q:'Why is the Implicit flow deprecated in OAuth 2.1?', hint:'access token returned in URL fragment → logged by browser, proxies, history · no client authentication · PKCE + Authorization Code is strictly better · Implicit cannot be made secure'},
    {q:'What claims must you validate when receiving an ID token?', hint:'signature · iss = expected issuer · aud = your client_id · exp = not expired · nonce = ties token to this login attempt (prevents replay) · all six must pass'},
  ],
  senior: [
    {q:'What is Token Exchange (RFC 8693) and how does it enable service-to-service delegation?', hint:'service A presents its token → auth server issues token scoped for service B · no credential sharing between services · each service has its own identity · useful in microservices for propagating user context'},
    {q:'What is SCIM and how does it automate user lifecycle management across connected apps?', hint:'System for Cross-domain Identity Management · IdP pushes create/update/delete to connected apps · offboarding: one action deactivates user everywhere · without SCIM: manual offboarding misses systems'},
    {q:'How do you implement narrow scopes in practice and why does it matter for trust?', hint:'openid profile email = minimal · avoid requesting calendar, contacts, drive unless needed · users see permission screen · excessive scopes reduce trust · principle of least privilege for delegated access'},
  ],
},

'api-keys': {
  junior: [
    {q:'How should API keys be stored in the database? Why not store the raw key?', hint:'SHA-256 hash the key, store only the hash · raw key shown once and discarded · if DB is leaked, hashes are not directly usable · lookup: hash incoming key, compare hash · no bcrypt needed (32B random key is not guessable)'},
    {q:'What is the prefix trick for API keys and why is it useful?', hint:'sk_live_abc1**** shown in UI · prefix (first 8 chars) visible, rest masked · user can identify which key is which without exposing it · also useful in logs: log prefix only · GitHub uses this pattern'},
    {q:'Why must you never log the full API key value?', hint:'keys appear in access logs, error logs, tracing spans · logs are often shipped to third-party aggregators · assume logs are readable by many people · log only the prefix (first 8 chars)'},
  ],
  middle: [
    {q:'What is an API key scope and how does it reduce blast radius if a key is leaked?', hint:'orders:read, webhooks:write, admin:* · stolen read-only key cannot create/delete · enforce in middleware not in handlers · scope mismatch = 403 · Stripe, GitHub, AWS all use scopes'},
    {q:'How would you implement key rotation without causing downtime for existing integrations?', hint:'issue new key → dual-accept old + new for 24–48h → retire old · no forced downtime window · client migrates at own pace during grace period · similar to rolling secret rotation'},
    {q:'What does "last-used timestamp" enable for key hygiene?', hint:'UPDATE api_keys SET last_used_at = NOW() on each use · surface in dashboard · key unused 90 days = candidate for rotation/deletion · users can\'t track this themselves · drives security hygiene conversations'},
  ],
  senior: [
    {q:'What is IP allowlisting per key and when would a product offer it?', hint:'key only valid from specific CIDR ranges · stolen key from different network = useless · optional per-key restriction · useful for server-to-server integrations with known IPs · adds operational complexity'},
    {q:'What events related to API keys should appear in an audit log?', hint:'create, rotate, revoke, scope change · who did it (admin ID) · when · from which IP · using which admin session · immutable, append-only log · required for SOC 2 · searchable by key prefix or user'},
    {q:'How do you use constant-time comparison when verifying a key and why does it matter?', hint:'normal string compare exits early on first mismatch · timing difference leaks how many chars matched · attacker can brute-force character by character · crypto/subtle.ConstantTimeCompare in Go · same time regardless of where mismatch is'},
  ],
},

'rbac': {
  junior: [
    {q:'What is the difference between authentication and authorisation?', hint:'authentication = proving identity (who are you?) · authorisation = checking permissions (what can you do?) · auth happens first · they are separate problems with separate failure modes'},
    {q:'When should you return 403 vs 404 for a resource a user cannot access?', hint:'403 = authenticated but forbidden · 404 = resource doesn\'t exist (or you\'re hiding it) · returning 404 to hide existence is "security through obscurity" · be consistent: pick one and document it'},
    {q:'What is an IDOR vulnerability? Give a concrete example.', hint:'Insecure Direct Object Reference · GET /orders/42 works even when order belongs to another user · authentication passed but ownership not checked · most common authorisation bug · fix: check resource.owner_id == current_user.id on every read/write'},
  ],
  middle: [
    {q:'Why is a role check in middleware not sufficient on its own for write operations?', hint:'middleware: is user an "editor"? · handler: does user own THIS resource? · role check = coarse · ownership check = fine-grained · "editor" role doesn\'t mean edit OTHER USERS\' resources · both checks required'},
    {q:'What is a policy library (OPA, Casbin) and how does it externalise authorisation logic?', hint:'rules as data, not code · allow if user.role == "admin" OR resource.owner == user.id · rule change = no redeploy · testable in isolation · OPA: Rego language · Casbin: models in .conf files · single source of truth for policies'},
    {q:'Why should you audit authorisation decisions and what fields must each log entry have?', hint:'who (user_id) · what (action: read/write/delete) · which resource (resource_type + id) · decision (allow/deny) · timestamp · IP · required for GDPR, SOC 2 data access audits · also invaluable for incident investigation'},
  ],
  senior: [
    {q:'What is the ReBAC (Zanzibar) model and when is it needed over traditional RBAC?', hint:'relationship-based · "can X view Y if X is in a group that has viewer access to Y" · Google\'s Zanzibar paper · SpiceDB, Authzed implement it · needed when permissions form a graph (folders, teams, orgs) not flat roles'},
    {q:'What is a centralised Policy Decision Point (PDP) and what is the main trade-off of using one?', hint:'all services query a central PDP for allow/deny · consistent policies, single place to update · trade-off: latency (one extra network hop) + availability dependency · cache decisions locally to mitigate · OPA sidecar pattern'},
    {q:'How do you handle role proliferation and keep your permission model maintainable?', hint:'too many roles = nobody understands the model · audit which roles are actually used · merge redundant roles · prefer attribute-based rules over role explosion · document what each role means in plain language · review quarterly'},
  ],
},

'mfa': {
  junior: [
    {q:'What is TOTP and how does the time window work?', hint:'Time-based One-Time Password (RFC 6238) · HMAC-SHA1 of shared secret + current 30s time window · ±1 window accepted for clock skew · changes every 30s · Google Authenticator implements this'},
    {q:'Why is SMS OTP considered weaker than TOTP? What attack does it enable?', hint:'SIM swap attack: attacker calls carrier, takes over your phone number · SS7 network vulnerabilities allow interception · TOTP secret is local to device, not interceptable over phone network · use TOTP or WebAuthn instead'},
    {q:'How should recovery codes be stored?', hint:'hash with bcrypt (not SHA-256, brute-forceable) · mark each as used on consumption · generate at enrollment, never regenerate silently · user stores them safely · 8 codes of 8 random chars each is standard'},
  ],
  middle: [
    {q:'What is WebAuthn/passkeys and why are they phishing-resistant while TOTP is not?', hint:'TOTP: real-time phishing proxy relays code in <30s · WebAuthn: credential bound to origin URL in hardware · phishing site has different origin → different credential → useless · private key never leaves device'},
    {q:'What is the correct TOTP clock-skew window and why does it exist?', hint:'accept current ±1 time window (±30s) · device clocks drift slightly · wider window = more security risk (valid codes for 90s) · track last-used code to prevent replay within the window'},
    {q:'What is the difference between SAML 2.0 and OIDC for enterprise SSO?', hint:'SAML = XML assertions, older, complex, browser-redirect based · OIDC = JSON/JWT, simpler, REST-friendly, modern · prefer OIDC for new integrations · support SAML for legacy enterprise IdPs (Active Directory, Okta SAML)'},
  ],
  senior: [
    {q:'What is step-up authentication and for which operations should it be required?', hint:'active session is not enough for sensitive ops · re-verify MFA before: change email, change password, view API keys, payment method, export data · session proves "was authenticated" · step-up proves "is present now"'},
    {q:'What is adaptive MFA? What signals feed into the risk score?', hint:'risk signals: new country, new device, unusual hour, failed logins, VPN, tor · high risk → require MFA even in trusted session · low risk → skip MFA for frictionless UX · don\'t expose signals to attacker (no "MFA required because new country" message)'},
    {q:'How would you enforce MFA for admin accounts while keeping the UX smooth for regular users?', hint:'require MFA enrollment for admin role · step-up on admin actions · session-level MFA flag · regular users: optional MFA, incentivise with features · hardware key (YubiKey) for highest-privilege accounts · separate admin portal'},
  ],
},

// ── Databases ─────────────────────────────────────────────────────────────────
'sql': {
  junior: [
    {q:'What is the difference between INNER JOIN and LEFT JOIN? When does each drop rows?', hint:'INNER = only matching rows on both sides · LEFT = all left rows, NULL for unmatched right · right-side NULL = no match · common bug: using INNER when LEFT needed, data silently disappears'},
    {q:'What does GROUP BY do? Which columns must appear in it?', hint:'collapses rows with the same key into one · every non-aggregate SELECT column must be in GROUP BY · aggregate functions (SUM, COUNT, AVG) are exempt · error if you forget'},
    {q:'Why should you always include a WHERE clause on DELETE and UPDATE?', hint:'DELETE FROM users deletes every row · run as SELECT first to preview affected rows · use LIMIT as extra safety · in prod: wrap in transaction, verify count, then commit'},
  ],
  middle: [
    {q:'What is a window function? How does SUM() OVER (PARTITION BY …) differ from GROUP BY?', hint:'window function computes across rows without collapsing them · GROUP BY = one row per group · OVER(PARTITION BY user_id ORDER BY date) = running total per user, all rows preserved · LAG(), RANK(), DENSE_RANK() also window functions'},
    {q:'How do you read a PostgreSQL EXPLAIN ANALYZE output? What does "Seq Scan" indicate?', hint:'Seq Scan = full table scan, no index used · Index Scan = good · "rows=" estimate vs actual = planner accuracy · "actual time=" in ms · Buffers: shared hit = cache, read = disk · look for Seq Scan on large tables with WHERE'},
    {q:'What is a CTE and when can it hurt query performance in PostgreSQL?', hint:'WITH name AS (...) = named subquery · pre-Postgres 12: always materialised = planner can\'t push WHERE through it · post-12: default inline = optimisable · use MATERIALIZED keyword to force old behaviour · subqueries often faster when planner needs to optimise across them'},
  ],
  senior: [
    {q:'How do you find and fix the slowest queries in a live production database?', hint:'pg_stat_statements: ORDER BY mean_exec_time DESC · look at total_exec_time = mean × calls · EXPLAIN ANALYZE the top offenders · add missing indexes · rewrite N+1 patterns · ANALYZE to refresh statistics'},
    {q:'What schema decisions today become migration constraints at 100M rows?', hint:'NOT NULL column = requires default or backfill, table lock on old PG · adding index = CREATE INDEX CONCURRENTLY · column rename = two-deploy expand-contract · removing column = remove from code first, drop column second · data type changes require shadow column pattern'},
    {q:'What does pg_stat_statements show and when should you enable it?', hint:'per-query aggregate stats: calls, mean/total exec time, rows, blk_read_time · enable in postgresql.conf: shared_preload_libraries = pg_stat_statements · reset with pg_stat_statements_reset() · must-have in production from day one'},
  ],
},

'nosql': {
  junior: [
    {q:'What does "eventual consistency" mean? Give a scenario where it could cause a bug.', hint:'write propagates to replicas asynchronously · read from replica may return stale value for seconds · bug: user updates profile, immediately reads = sees old data · fix: route read-your-own-write to primary, or use strong consistency at cost'},
    {q:'Name three NoSQL database types and the access pattern each is best for.', hint:'key-value (Redis): sub-ms single-key lookup · document (MongoDB): flexible JSON, rich queries · wide-column (Cassandra): high-write throughput, time-series · graph (Neo4j): relationship traversal · choose by access pattern, not familiarity'},
    {q:'What does TTL on a document do in MongoDB or DynamoDB?', hint:'document auto-deleted after TTL expires · DynamoDB: ExpiresAt Unix timestamp attribute, deleted within 48h · MongoDB TTL index on date field, fires within 60s · no cleanup job needed · use for sessions, OTP codes, cache entries'},
  ],
  middle: [
    {q:'What is DynamoDB single-table design? Why must access patterns be defined before the table?', hint:'all entities in one table, PK/SK encode the access pattern · PK=USER#42, SK=ORDER# → get all orders for user · can\'t add new access pattern without a GSI or new PK/SK scheme · upfront design is the price of DynamoDB\'s performance'},
    {q:'What is an aggregation pipeline in MongoDB? How does $lookup relate to SQL JOIN?', hint:'$match (WHERE) → $group (GROUP BY + aggregate) → $sort → $project (SELECT) · $lookup = left outer join on a field · embed what you always read together, $lookup what you rarely need · minimise $lookup in hot paths'},
    {q:'What is a hot partition in Cassandra and how do you avoid it?', hint:'partition key with low cardinality → all data for that value on one node · e.g. country = "US" routes 90% of writes to one shard · fix: use high-cardinality key (user_id) or composite key (date + user_id) · monitor partition size with nodetool'},
  ],
  senior: [
    {q:'When would you choose DynamoDB over PostgreSQL for a new feature and why?', hint:'DynamoDB: known access patterns, single-digit ms at any scale, serverless-friendly, infinite storage · PostgreSQL: ad-hoc queries, JOINs, transactions, evolving schema · DynamoDB = operationally simpler at scale, less flexible · key question: do you know every query you\'ll run?'},
    {q:'What is polyglot persistence? What is the main operational cost of it?', hint:'Postgres for transactions, Elasticsearch for search, Redis for cache, S3 for blobs · each store is best-in-class for its use case · cost: more infra to operate, more failure modes, data sync complexity, more on-call knowledge required'},
    {q:'How do you handle a NoSQL schema change when millions of documents already exist?', hint:'lazy migration: check version field on read, upgrade in-place · background job: batch-update in chunks · dual-read: code handles both old and new shapes · write new shape on every write · never block on full migration before deploying'},
  ],
},

'indexing': {
  junior: [
    {q:'What columns should you index? Why does high selectivity matter?', hint:'index columns you filter and sort on · high selectivity = many distinct values (user_id) · low selectivity = few values (status: active/inactive) · low-selectivity index often ignored by planner · measure with EXPLAIN before and after'},
    {q:'What is a composite index? Does column order matter?', hint:'index on (user_id, created_at) · leading column must be in WHERE clause for index to be used · (user_id, created_at) serves WHERE user_id=? but NOT WHERE created_at>? alone · order = most selective / most filtered first'},
    {q:'How do you create an index on a large production table without locking it?', hint:'CREATE INDEX CONCURRENTLY = no exclusive lock · takes longer, uses more CPU · can fail on long-running transactions · safe to run on live table · regular CREATE INDEX holds exclusive lock for entire duration'},
  ],
  middle: [
    {q:'What is a partial index? Give an example where it is more efficient than a full index.', hint:'CREATE INDEX ON orders(user_id) WHERE status=\'active\' · indexes only active rows · if 90% of orders are completed, the index is 10× smaller · fits in memory more easily · only useful for queries that include the WHERE clause'},
    {q:'What is a covering index (INCLUDE in PostgreSQL)? How does it eliminate heap fetches?', hint:'CREATE INDEX ON users(email) INCLUDE (name, created_at) · query reads only the index, never touches the main table (heap) · index-only scan · include columns you SELECT but don\'t filter on · eliminates one I/O round trip'},
    {q:'How do you confirm the planner actually uses an index after creating it?', hint:'EXPLAIN ANALYZE your query after CREATE INDEX · look for "Index Scan using idx_name" · if still Seq Scan: selectivity too low, or stats stale (run ANALYZE) · check pg_stat_user_indexes.idx_scan after a few hours of traffic'},
  ],
  senior: [
    {q:'How do you find unused indexes and why should you drop them?', hint:'SELECT indexname, idx_scan FROM pg_stat_user_indexes WHERE idx_scan=0 · idx_scan=0 since last stats reset = never used · each index slows INSERT/UPDATE/DELETE (must maintain the B-tree) · unused indexes = pure overhead · reset stats after schema changes'},
    {q:'What is index bloat and how does MVCC cause it in PostgreSQL?', hint:'MVCC keeps dead row versions for concurrent readers · dead rows accumulate in heap and index · bloat = index grows even as live rows stay constant · VACUUM reclaims space · autovacuum should run regularly · monitor with pgstattuple or bloat queries'},
    {q:'A query is fast in dev on 10k rows but slow in prod on 10M rows. Walk through your investigation.', hint:'EXPLAIN ANALYZE in prod (or staging copy) · look for Seq Scan on large tables · check if index exists and is used · run ANALYZE to refresh statistics · check row estimate vs actual in EXPLAIN · look at pg_stat_statements for the query'},
  ],
},

'transactions': {
  junior: [
    {q:'What does ACID stand for? Explain each property.', hint:'Atomic = all or nothing · Consistent = constraints always satisfied · Isolated = concurrent transactions don\'t see each other\'s partial state · Durable = committed data survives crash · all four required for safe multi-step writes'},
    {q:'Why should you never open a DB transaction and then call an external HTTP service?', hint:'transaction holds row locks for its entire duration · external call takes 100ms–10s · other writers queue behind locked rows · one slow HTTP call stalls many other requests · do external calls before or after the transaction, never inside'},
    {q:'What does "rolling back" a transaction mean?', hint:'undo all changes made since BEGIN · database returns to state before transaction started · automatic on error or explicit ROLLBACK · in Go: defer tx.Rollback() is no-op after Commit() · protects against partial writes'},
  ],
  middle: [
    {q:'What is the difference between Read Committed and Serializable isolation?', hint:'Read Committed (default): non-repeatable reads allowed (same row, different value on re-read) · Serializable: transactions appear to run one-at-a-time, no anomalies · Serializable = more conflicts, retries · most apps work fine at Read Committed'},
    {q:'How does SELECT FOR UPDATE work and when do you need it?', hint:'locks the selected rows until transaction commits · prevents another transaction from updating them · use when: read a value, make a decision, then write back (e.g. check balance then deduct) · without it: two transactions read same balance, both deduct, balance goes negative'},
    {q:'What is optimistic locking? How does it differ from SELECT FOR UPDATE?', hint:'add version column to row · read row + version · before writing, check version unchanged · if changed, someone else wrote → retry · no lock held between read and write · better for low-contention · SELECT FOR UPDATE holds lock = better for high-contention'},
  ],
  senior: [
    {q:'What is the Outbox pattern and what dual-write problem does it solve?', hint:'dual-write: write to DB + publish to Kafka in sequence → if Kafka publish fails, DB committed but event lost · Outbox: write business row + outbox event in same DB transaction → relay reads outbox, publishes to Kafka → atomic by construction'},
    {q:'What is the Saga pattern and how does it handle distributed transaction failure?', hint:'sequence of local transactions, each publishes an event or sends a command · failure triggers compensating transactions in reverse order · no 2PC, no distributed lock · orchestration (central coordinator) vs choreography (events) · each step must be idempotent'},
    {q:'How do deadlocks happen and how do you prevent them in a multi-table write scenario?', hint:'T1 locks A then B, T2 locks B then A → circular wait → deadlock → one is rolled back · prevention: always acquire locks in the same order across all code paths · e.g. always lock lower user_id first · also: keep transactions short to reduce window'},
  ],
},

'migrations': {
  junior: [
    {q:'Why should you never modify an already-applied migration file?', hint:'other environments already ran it · modifying creates divergence · migration state (version number) says "applied" but content changed · always write a new migration to fix a previous one · treat applied migrations as immutable history'},
    {q:'What tool do you use for database migrations in Go? What does it track?', hint:'golang-migrate · schema_migrations table stores applied version numbers · runs .up.sql files in version order · .down.sql for rollback · embed SQL in binary with go:embed for single-artifact deployment'},
    {q:'What is the schema_migrations table used for?', hint:'tracks which migrations have been applied · version = timestamp or sequential number · dirty = migration failed mid-run · tools refuse to run if dirty, require manual resolution · never manually edit this table'},
  ],
  middle: [
    {q:'What is the expand-contract pattern? Walk through adding a NOT NULL column to a 100M-row table without downtime.', hint:'deploy 1: add column as nullable (no lock) · background job: backfill NULL rows in batches of 1000 · deploy 2: add NOT NULL constraint once all rows filled · never add NOT NULL with DEFAULT in one step on large table (rewrites all rows)'},
    {q:'Why should data backfills run in batches instead of a single UPDATE?', hint:'UPDATE orders SET col = X runs in one huge transaction → exclusive lock for minutes · batches: UPDATE … WHERE id BETWEEN … LIMIT 1000 in a loop · each batch commits quickly, releases lock · other writes proceed between batches · add sleep between batches to reduce load'},
    {q:'How do you test a migration\'s performance before running it in production?', hint:'restore prod backup to staging · run migration on staging with similar data volume · measure time with EXPLAIN ANALYZE · test rollback too · check lock wait times · never assume "works on 100k rows dev DB = works on 100M rows prod"'},
  ],
  senior: [
    {q:'What is gh-ost and what problem does it solve for large table schema changes?', hint:'copies rows to shadow table in background while applying binlog changes · atomic rename at end · only needs brief metadata lock, not full table lock · safe for live traffic · GitHub\'s solution for altering huge MySQL tables · pg_repack is the PostgreSQL equivalent'},
    {q:'What does it mean for a migration to be idempotent and why is it useful?', hint:'CREATE INDEX IF NOT EXISTS · ALTER TABLE … ADD COLUMN IF NOT EXISTS · running the migration twice produces the same result · safe to re-run if interrupted · important for automated rollout pipelines where retry is automatic'},
    {q:'During a rolling deploy, old and new code run simultaneously. How does this constrain your migration strategy?', hint:'both old and new code run against the same schema simultaneously · schema must be valid for both versions at every point · add column before code references it · remove column only after no code references it · rename = add + dual-write + remove (three deploys)'},
  ],
},

'replication': {
  junior: [
    {q:'What is the difference between replication and backups? Can replication replace backups?', hint:'replication propagates all writes including DROP TABLE → replica inherits the disaster · backup = point-in-time snapshot, can restore to before the bad write · replicas = high availability, not disaster recovery · always have both'},
    {q:'What is replication lag? How could it cause a bug in your application?', hint:'replica receives writes asynchronously, may be seconds behind · bug: user updates profile, reads from replica = sees old data · solution: route read-your-own-write reads to primary · monitor lag with pg_stat_replication.write_lag'},
    {q:'Why would you route reads to a replica?', hint:'primary handles all writes + some reads → replica offloads read-heavy traffic · reports, analytics, search → replica · real-time reads with write consistency → primary · trade-off: replication lag on replica'},
  ],
  middle: [
    {q:'What is PgBouncer? What problem does it solve and what pool mode is recommended for most workloads?', hint:'connection pooler sitting between app and Postgres · 100 pods × 100 connections = 10k connections exceeds max_connections · PgBouncer: 10k app connections → 25 real DB connections · transaction mode: connection held only for one transaction duration · most apps use transaction mode'},
    {q:'What is "read your own write" consistency and when does it break with replicas?', hint:'user writes, then immediately reads their own write · if read goes to replica, lag means old data returned · fix: route write + next read to primary · or use sticky routing: if session just wrote, route reads to primary for N seconds · or use synchronous replication (slower)'},
    {q:'How do you monitor replication lag and what alert threshold makes sense?', hint:'pg_stat_replication.write_lag / replay_lag · or SELECT now() - pg_last_xact_replay_timestamp() on replica · alert at >10s for user-facing apps, >30s for analytics · lag grows if replica IO is saturated or primary has very high write throughput'},
  ],
  senior: [
    {q:'What is the difference between hash sharding and range sharding? When does each fail?', hint:'hash: CRC16(key) % N_shards = even distribution, but range queries need all shards · range: shard by date range or ID range = range queries go to one shard, but hot recent ranges create hot shards · choose based on dominant access pattern'},
    {q:'Why do cross-shard transactions require Saga or 2PC, and why are both expensive?', hint:'2PC: locks held across network round trips → slow, and if coordinator crashes, locks held indefinitely · Saga: no atomicity guarantee, only eventual consistency + compensation · both add complexity and latency · design to avoid cross-shard transactions by choosing the right shard key'},
    {q:'When should you shard vs when should you keep scaling vertically or using replicas?', hint:'most apps never need sharding · vertical scaling (more RAM, CPU) often 10× cheaper than sharding · read replicas scale read throughput · sharding = last resort for write throughput or data volume · premature sharding is the most expensive mistake in DB architecture'},
  ],
},

'connection-pooling': {
  junior: [
    {q:'Why is opening a new DB connection per request a problem at scale?', hint:'each connection = TCP handshake + TLS + Postgres process fork = 10–50ms overhead · 1000 req/s = 1000 new connections/s = Postgres thrashes · also limited by max_connections (default 100) · pool reuses connections across requests'},
    {q:'What do SetMaxOpenConns and SetMaxIdleConns do in Go\'s database/sql? What is the default?', hint:'MaxOpenConns: max simultaneous connections to DB (default: unlimited = bad) · MaxIdleConns: how many idle connections to keep warm (default: 2) · set MaxOpenConns first, it is the most critical · MaxIdleConns ≤ MaxOpenConns'},
    {q:'What happens if your pool is exhausted and a new request arrives?', hint:'request queues waiting for a connection to be returned · db.Stats().WaitCount grows · if context times out before getting a connection = error returned to user · fix: increase pool size, or reduce query time, or add replicas'},
  ],
  middle: [
    {q:'What is the formula for a starting connection pool size? Why is it just a starting point?', hint:'PostgreSQL rule of thumb: CPU_cores × 2 + disk_spindles · but I/O-bound queries benefit from more, CPU-bound from fewer · benchmark under realistic load and tune · start conservative, increase while monitoring DB CPU and connection wait time'},
    {q:'Why do you need separate read and write pools when using replicas?', hint:'write pool → primary only · read pool → replicas (larger, since reads dominate) · size them independently · prevents a read spike from consuming all primary connections · also enables different timeout policies per pool'},
    {q:'How do you monitor connection pool health? What metric indicates the pool is undersized?', hint:'db.Stats().WaitCount growing = requests queuing for connections · db.Stats().WaitDuration p99 > 50ms = pool too small or queries too slow · MaxOpenConnections - InUse = available connections · alert on high WaitCount or WaitDuration'},
  ],
  senior: [
    {q:'Why do serverless functions need a connection proxy like RDS Proxy instead of a standard pool?', hint:'Lambda functions are ephemeral, each instance opens its own connections · 1000 concurrent Lambdas × 5 connections = 5000 connections · Postgres max_connections exceeded · RDS Proxy: accepts thousands of Lambda connections, maintains small pool to DB · also handles failover'},
    {q:'How does ConnMaxLifetime prevent the pool from holding stale connections?', hint:'DB or network may close idle connections after N minutes (e.g. 5min RDS idle timeout) · app pool holds connection longer → next use gets "connection closed" error · ConnMaxLifetime: recycle connections before DB closes them · set to 80% of DB\'s idle timeout'},
    {q:'A spike in traffic causes requests to queue for DB connections. Walk through how you diagnose and resolve it.', hint:'db.Stats().WaitCount spike → pool exhausted · EXPLAIN ANALYZE most frequent queries → slow queries holding connections longer · check DB CPU, I/O · short-term: increase MaxOpenConns · medium-term: add read replica, add indexes · long-term: caching layer'},
  ],
},

// ── Caching ───────────────────────────────────────────────────────────────────
'redis': {
  junior: [
    {q:'Why must every Redis key have a TTL?', hint:'Redis lives in RAM · without TTL, keys accumulate until memory full · eviction policy kicks in, silently evicting useful data · default: noeviction = errors on write when full · rule: every key gets EXPIRE or EX when set'},
    {q:'What is the cache-aside (lazy loading) pattern? Walk through a read and a write.', hint:'read: GET key → hit = return · miss = query DB → SET key value EX ttl → return · write: update DB → DEL key (invalidate, not update) · simple to reason about · cache populated on demand'},
    {q:'What is the difference between Redis Pub/Sub and a message queue like RabbitMQ?', hint:'Pub/Sub: fire-and-forget, no persistence, subscriber must be online · if subscriber disconnects = messages lost · RabbitMQ: durable, messages survive restart, delivery guarantees, DLQ · use Pub/Sub for ephemeral fan-out (real-time), queue for reliable processing'},
  ],
  middle: [
    {q:'How does SET key value NX PX implement a distributed lock? What does each option do?', hint:'NX = only set if Not eXists (atomic acquire) · PX 30000 = expire in 30s (auto-release if holder crashes) · value = random UUID (only holder knows it) · release with Lua script: if GET == uuid then DEL (atomic check-and-delete)'},
    {q:'What is Redis pipelining and when should you use it?', hint:'batch multiple commands in one network round trip · without pipeline: 100 commands = 100 round trips · with pipeline: 1 round trip · use for bulk operations: multi-key GET, multi-INCR, multi-SET · not atomic (use MULTI/EXEC for that)'},
    {q:'Which Redis data structure would you use for a leaderboard and why?', hint:'Sorted Set (ZSET) · ZADD leaderboard score member · ZRANGEBYSCORE or ZRANK for position · O(log N) operations · ZINCRBY to update score atomically · purpose-built for ranked data, no need for custom sorting logic'},
  ],
  senior: [
    {q:'What are Redis hash tags and why do you need them in a Cluster?', hint:'Cluster distributes keys by CRC16(key) % 16384 · {user:42}.profile and {user:42}.orders hash on {user:42} → same slot · enables MGET, MSET, Lua scripts across related keys · without hash tags, cross-slot operations fail'},
    {q:'What is a multi-layer cache (L1 in-process + L2 Redis)? When is each layer appropriate?', hint:'L1: in-process map, ~0.001ms, per-node, volatile (dies on restart) → immutable reference data, config · L2: Redis, ~0.1ms, shared across all nodes → session data, user objects, computed results · L1 read-through to L2 read-through to DB'},
    {q:'What is cache warming and why is it a deployment concern after a Redis failover?', hint:'after failover, new Redis = empty cache → hit rate drops to 0 → all requests hit DB simultaneously → DB overwhelmed · fix: warming job pre-populates hot keys before traffic cuts over · or: circuit breaker on DB to shed load during cold start'},
  ],
},

'cache-patterns': {
  junior: [
    {q:'What is the cache-aside pattern? When is the cache populated?', hint:'lazy = only on cache miss · read: check cache first → miss → query DB → populate cache → return · cache is never pre-filled → cold start has 0% hit rate · simplest pattern, most common'},
    {q:'What data should you never cache?', hint:'financial balances (stale = wrong charge) · one-time tokens (OTP, password reset links) · inventory counts during checkout · anything where stale data causes incorrect business decisions · per-user personalised data in shared CDN cache'},
    {q:'What is a TTL and what role does it play in cache invalidation?', hint:'Time-To-Live: key auto-deleted after N seconds · last-resort invalidation mechanism · not a substitute for explicit invalidation on write · set TTL proportional to acceptable staleness: profile=5min, exchange rate=10s, config=1h'},
    {q:'What does cache invalidation mean? Why is it considered one of the two hard problems in computer science?', hint:'"invalidate when data changes" requires knowing every write path that affects a cached key · multiple services, background jobs, migrations can all write → cache must know about all of them · any missed write = stale data · the coordination problem is what makes it hard'},
  ],
  middle: [
    {q:'What is the difference between write-through and write-behind caching?', hint:'write-through: write to DB + update cache in same operation → cache always warm · write-behind (write-back): write to cache immediately, flush to DB async → fast writes, risk of data loss if cache crashes before flush · write-through is safer'},
    {q:'What is stale-while-revalidate and when is it appropriate?', hint:'return stale data instantly, refresh in background · user sees immediate response, no wait · refresh is async (goroutine/worker) · acceptable when brief staleness is invisible: dashboards, feeds, analytics · not OK for: account balances, inventory, sensitive data'},
    {q:'What is event-driven (proactive) invalidation? How do you subscribe to DB write events to invalidate Redis keys?', hint:'on order.updated event → DEL cache:order:{id} · subscribe via: DB triggers + outbox → Kafka/Redis Pub/Sub → cache invalidation consumer · more precise than TTL: no stale window · requires knowing which keys map to which entities'},
    {q:'What is the difference between invalidating a key (delete) vs updating the cached value in-place on write?', hint:'DEL on write = next read must hit DB (cache miss) but data is always fresh · SET on write = cache stays warm but adds coupling (writer must know cache format) · delete is simpler and safer · update-in-place is used in write-through pattern'},
    {q:'A user updates their profile. Your service has L1 (in-process) and L2 (Redis) caches. Walk through invalidating both consistently.', hint:'write DB → DEL Redis key → publish invalidation event → each pod receives event → clears own L1 map for that user ID · Redis keyspace notifications or a dedicated invalidation pub/sub channel · L1 can also use short TTL (1–5s) as fallback'},
  ],
  senior: [
    {q:'What is a cache stampede? Describe two ways to prevent it.', hint:'hot key expires → 500 concurrent requests all miss → all hit DB simultaneously · fix 1: singleflight (one goroutine fetches, rest wait for the result) · fix 2: stale-while-revalidate (never let key expire, always serve stale while refreshing async) · fix 3: TTL jitter (spread expiry times)'},
    {q:'If you cache at both an in-process L1 and a Redis L2, how do you keep them consistent on writes?', hint:'on write: DEL Redis L2 key → publish invalidation message (Redis Pub/Sub or Kafka) → all pods receive message → each clears its own L1 map · L1 can also use short TTL (5–10s) as fallback for missed invalidations · consistency window = pub/sub propagation latency'},
    {q:'When is tag-based invalidation (grouping related keys under a cache tag) more practical than invalidating individual keys?', hint:'product page cache = product + price + inventory + reviews → all tagged with product:{id} · on any update: purge all keys with tag product:42 → one operation invalidates whole related set · CDN: Cache-Tag header + purge by tag API · Redis: maintain a set of keys per tag, DEL all on invalidation'},
    {q:'How do you handle a scenario where a background job modifies data that is cached by a web service running on a different node?', hint:'background job cannot access in-process L1 of web nodes · job: write DB → DEL Redis L2 → publish invalidation event to shared channel · web nodes subscribe to channel → receive event → clear their own L1 · or: short L1 TTL (10–30s) as eventual consistency fallback'},
    {q:'How do you test that cache invalidation is working correctly in an integration test?', hint:'write entity → read (cache populated) → update entity → read again → assert new value returned (not stale) · use real Redis in test (Testcontainers or embedded Redis) · assert cache miss after invalidation: mock Redis, verify DEL called on write · test both the hit and the invalidation path'},
  ],
},

'cdn': {
  junior: [
    {q:'What is the difference between Cache-Control: no-store and no-cache?', hint:'no-store = never cache, not even in browser · no-cache = cache but revalidate with server on every use (conditional GET) · no-store for sensitive data (auth responses) · no-cache for HTML (want freshness but conditional GET is efficient)'},
    {q:'What does Cache-Control: max-age=3600 tell the browser and the CDN?', hint:'cache for 3600 seconds (1 hour) without revalidation · both browser and CDN honour it · after 1h: stale, must revalidate · for static assets: combine with immutable to signal content will never change at this URL'},
    {q:'Why do static assets use content-hashed filenames?', hint:'main.8f3a1b.js: hash changes when content changes → new URL → browser fetches fresh · old URL cached forever: Cache-Control: immutable, max-age=31536000 · immutable = browser never re-requests · hash ensures correctness, max-age ensures performance'},
  ],
  middle: [
    {q:'What does the Vary header do? Why does Vary: Authorization effectively disable CDN caching?', hint:'Vary: Accept-Encoding → CDN stores separate cache entries for gzip vs plain · Vary: Authorization → different cache entry per Authorization header value → every user gets their own entry → cache has no hits → effectively bypasses CDN · never Vary on high-cardinality headers at CDN layer'},
    {q:'What are surrogate keys (cache tags) and how do they enable targeted CDN purges?', hint:'Cache-Tag: product-42 product-category-electronics on response · on product update: purge all edges with tag product-42 → one API call invalidates all cached pages for that product · Cloudflare, Fastly, Varnish support this · fine-grained purge without wildcard cache busting'},
    {q:'What is an origin shield in a CDN and what problem does it solve?', hint:'without shield: 200 edge PoPs all miss simultaneously on expiry → 200 requests hit origin at once · with shield: all 200 PoPs route misses to one shield PoP → only one request reaches origin · shield acts as L2 cache · reduces origin load by 100–200×'},
  ],
  senior: [
    {q:'What is edge compute (Cloudflare Workers, Lambda@Edge) and what use cases justify it?', hint:'run JS/Wasm at CDN edge, < 5ms from user · use cases: JWT validation, A/B testing, geo-based routing, request rewriting, personalised headers · eliminates origin round trip for these operations · cost: complexity, debugging harder, cold starts · justified when origin latency matters and logic is simple'},
    {q:'After a CDN purge, stale content may still serve for up to 30 seconds. How do you design for this?', hint:'purge propagation takes 5–30s across global PoPs · for critical updates: add a query param version (?v=2) to bypass cache · or: use short max-age + stale-while-revalidate instead of relying on purge · or: accept the window and design UI to not be misleading during it'},
    {q:'How do you audit Cache-Control headers across your service and fix inconsistencies?', hint:'crawl all routes with curl -I, collect Cache-Control headers · categorise: static assets (should be immutable), API responses (should be no-store or short max-age), HTML (no-cache) · add middleware that asserts correct Cache-Control per route type · add to CI: header assertions on key routes'},
  ],
},

'distributed-cache': {
  junior: [
    {q:'What is a Redis Cluster? What is a hash slot?', hint:'Redis Cluster = multiple Redis nodes sharing keyspace · 16384 hash slots total · each node owns a range of slots · key → CRC16(key) % 16384 → hash slot → owning node · transparent to client if using cluster-aware client library'},
    {q:'How does the client know which node to talk to for a given key?', hint:'client computes hash slot from key · cluster topology map (cached in client) maps slot → node · if key moved (resharding): node returns MOVED redirect with correct node address · client updates its slot map and retries'},
    {q:'Why should you never use KEYS * in production Redis? What should you use instead?', hint:'KEYS is O(N), blocks the single Redis thread for the scan duration · at 1M keys, blocks for 100ms+ → timeouts for all other commands · use SCAN cursor 0 COUNT 100 instead: iterates in small batches, non-blocking · HSCAN, SSCAN, ZSCAN for data types'},
  ],
  middle: [
    {q:'What are Redis hash tags? Give an example of when you need them.', hint:'hash tag = {bracketed} part of key → only bracketed part is hashed · {user:42}.profile and {user:42}.cart → same hash slot → same node · needed for MGET, MSET, Lua scripts that must execute on same node · without hash tags, cross-slot multi-key commands fail with CROSSSLOT error'},
    {q:'What happens during Redis Cluster resharding? What is a MOVED redirect?', hint:'resharding = moving hash slots between nodes (add/remove node) · during migration, key may be on source or target node · MOVED redirect: "this key is now on node X at addr:port" → client retries on correct node · ASK redirect: key mid-migration, try target once · client caches updated slot map'},
    {q:'What is the difference between Redis Cluster and Redis Sentinel?', hint:'Sentinel: single-node Redis + HA failover (monitors, promotes replica on failure) · no sharding, all data on one node · Cluster: sharding + HA built in · use Sentinel for simpler deployments where data fits one node · use Cluster for horizontal scale across multiple nodes'},
  ],
  senior: [
    {q:'How does Redis Cluster handle automatic failover when a primary node dies?', hint:'replicas detect primary failure via gossip protocol · cluster requires majority quorum of primaries to elect new primary · promotion takes 1–10s · configure at least one replica per primary · cluster-replica-validity-factor 0 ensures promotion even after long network partition · design clients to retry during failover'},
    {q:'When would you consider Memcached over Redis at extreme scale?', hint:'Memcached is multi-threaded → saturates multiple CPU cores for pure get/set · Redis is single-threaded per core (Redis 6+ has I/O threads) · Memcached: simpler, faster for pure string get/set at extreme QPS · Redis wins: data structures, persistence, Lua, cluster, Pub/Sub · profile with your actual workload before switching'},
    {q:'How do you monitor slot distribution and rebalance a Redis Cluster with minimal impact?', hint:'redis-cli --cluster check → slot distribution per node · even distribution = good, skewed = hot node · redis-cli --cluster rebalance → moves slots to even out · schedule during low traffic · monitor latency during rebalance (migration causes brief pauses) · use cluster-node-timeout to tune failover sensitivity'},
  ],
},

'cache-stampede': {
  junior: [
    {q:'What is a cache stampede? Under what condition does it happen?', hint:'hot key expires → all concurrent requests miss simultaneously → all hit DB at once → DB overwhelmed · happens with: high QPS + short TTL + expensive DB query · also called "thundering herd" · most dangerous on popular/viral content'},
    {q:'What is TTL jitter and how does it prevent coordinated cache expiry?', hint:'if 1000 keys populated in same batch job, all expire at the same time · add random ±10–20% jitter: TTL = base + rand(0, base*0.2) · spreads expiry over time → staggered misses instead of simultaneous burst · cheapest stampede prevention, zero complexity'},
  ],
  middle: [
    {q:'How does a singleflight.Group in Go prevent a stampede? What is the trade-off?', hint:'singleflight.Do(key, func) → only one goroutine executes the func per key · other goroutines wait and share the result · prevents N concurrent DB calls for same key on miss · trade-off: waiters block until first goroutine finishes → adds latency for waiters'},
    {q:'What is stale-while-revalidate and how does it eliminate the stampede problem?', hint:'never fully expire the key → always return stale data immediately · when stale: refresh async in background → update key before anyone notices · no miss window → no stampede · works by tracking a logical expiry inside the cached value, separate from Redis TTL'},
    {q:'What is the difference between "mutex lock one, rest wait" vs "serve stale, refresh async"?', hint:'mutex (singleflight): one goroutine fetches, others wait → adds latency for waiting callers · stale-while-revalidate: everyone gets instant response (stale), one goroutine refreshes → no added latency · prefer stale-while-revalidate when brief staleness is acceptable · prefer mutex when staleness is not acceptable'},
  ],
  senior: [
    {q:'Explain probabilistic early expiration (PER). How does it self-heal hot keys?', hint:'recompute cache before actual expiry with probability that increases as TTL approaches 0 · P(recompute) = (recompute_time / remaining_TTL) * beta · hot keys effectively refresh themselves before expiry → no stampede window · no goroutine management needed · beta controls aggressiveness'},
    {q:'When would you dedicate a background worker to refresh ultra-hot keys before expiry?', hint:'keys hit millions of times per second (global config, feature flags, hot products) · dedicated goroutine monitors TTL on designated keys · refreshes at 80% of TTL (before expiry) → zero latency impact, zero stampede risk · worth the operational complexity for top-N hottest keys'},
    {q:'A sudden 10× traffic spike on a low-TTL key causes your DB to fall over. Walk through the fix.', hint:'immediate: enable singleflight to deduplicate concurrent misses · short-term: increase TTL to reduce miss rate · medium-term: add stale-while-revalidate to eliminate misses entirely · long-term: rate limit DB calls from cache layer, add circuit breaker to shed excess load'},
  ],
},

// ── Security ──────────────────────────────────────────────────────────────────
'owasp': {
  junior: [
    {q:'What is SQL injection and how do parameterised queries prevent it?', hint:'fmt.Sprintf("WHERE id = %s", id) = user input interpreted as SQL code · parameterised: DB receives SQL + value separately, value is always data · prepared statements / $1 placeholders · never build queries with string concatenation'},
    {q:'What is the difference between A01 Broken Access Control and A07 Authentication Failures?', hint:'A01 = correct user, wrong resource (IDOR, missing ownership check, privilege escalation) · A07 = wrong user (weak passwords, no brute-force protection, session not invalidated on logout) · A01 is the #1 most common web vulnerability'},
    {q:'Why should you never display stack traces or internal error details to clients?', hint:'stack trace reveals: file paths, library versions, internal logic, DB schema · attacker maps your system from error messages · log internally with trace_id, return generic "something went wrong" + trace_id to user · client can report trace_id without seeing internals'},
  ],
  middle: [
    {q:'What is SSRF? How would you prevent an endpoint that fetches a user-provided URL from being exploited?', hint:'Server-Side Request Forgery: attacker provides http://169.254.169.254/latest/meta-data/ → your server fetches AWS metadata · fix: allowlist domains, block private IP ranges (10.x, 172.x, 192.168.x, 169.254.x), resolve DNS and recheck IP before fetching'},
    {q:'What is A08 Software and Data Integrity Failures? How do you address it for third-party dependencies?', hint:'supply chain attacks: malicious package, tampered artifact, CI/CD pipeline compromise · fix: pin dependency versions + lockfile, verify checksums (go.sum), SBOM, govulncheck/Trivy in CI, sign container images with cosign'},
    {q:'What is Security Misconfiguration (A05) in a production API?', hint:'debug endpoints enabled, verbose error messages, default credentials, unnecessary features enabled, missing security headers, open CORS policy · prod ≠ dev: disable Swagger UI, debug mode, stack traces · audit what is exposed before launch'},
  ],
  senior: [
    {q:'What is threat modelling with STRIDE? Walk through applying it to a new feature.', hint:'Spoofing (can attacker impersonate someone?) · Tampering (can data be modified in transit/rest?) · Repudiation (can actions be denied without audit trail?) · Information Disclosure · DoS · Elevation of Privilege · apply per component at design time, not after build'},
    {q:'What does "defence in depth" mean for a web API? Give an example with three layers.', hint:'no single control failure = full compromise · example: parameterised queries (injection) + WAF (network layer) + input validation (application layer) = three layers · attacker must bypass all three · each layer independent, each limits blast radius'},
    {q:'How do you build a security culture that catches vulnerabilities before code is written?', hint:'security in design reviews (threat modelling) · developer security training · SAST/DAST in CI · security champions per team · bug bounty program · regular pen tests · blameless security post-mortems · "shift left" = earlier = cheaper to fix'},
  ],
},

'input-validation': {
  junior: [
    {q:'What is the difference between an allowlist and a blocklist? Which is more secure and why?', hint:'blocklist: block <script>, -- etc. → always has gaps, attackers find bypasses · allowlist: only allow alphanumeric, specific chars, known values → any unexpected input rejected · allowlist expresses intent, blocklist tries to enumerate all bad inputs (impossible)'},
    {q:'What is mass assignment? How does DisallowUnknownFields prevent it in Go?', hint:'client sends {name:"Alice", role:"admin"} → if binding accepts all fields, role is silently set · DisallowUnknownFields: decoder returns error on unknown field → payload rejected · explicitly bind only expected fields · never bind raw request body to a DB model struct'},
    {q:'Why is frontend validation not a security control?', hint:'JS runs on client → attacker bypasses it with curl, Postman, Burp Suite · frontend validation = UX (faster feedback) · backend validation = security (the actual boundary) · must validate everything again on the server regardless of frontend'},
  ],
  middle: [
    {q:'What is context-specific output encoding and why does the wrong encoding create an injection vulnerability?', hint:'HTML context: encode < > & " → prevents XSS · URL context: percent-encode spaces, special chars · SQL context: parameterised queries · using HTML encoding in a URL context or vice versa is wrong encoding → injection · use context-aware libraries, not manual string replacement'},
    {q:'How do you validate file uploads beyond checking the file extension?', hint:'extension is trivially faked (shell.php → photo.jpg) · check magic bytes (first N bytes of file content) · enforce max file size · check MIME type from content, not extension · store outside web root · rename on save (attacker cannot predict path) · scan with antivirus'},
    {q:'What is a ReDoS attack and what makes a regex vulnerable to it?', hint:'catastrophic backtracking: regex like (a+)+ on "aaaaaab" causes exponential backtracking → 100% CPU for seconds · vulnerable: nested quantifiers, alternation with overlap · fix: Go regexp package guarantees linear time (RE2 engine) · audit hand-written regex with redos checker'},
  ],
  senior: [
    {q:'What does "validation as a platform capability" mean? How does a shared schema library help?', hint:'each service re-implementing validation = drift → some miss constraints, some are stricter · shared library: one place, consistent rules, fix once = fixed everywhere · generate validators from OpenAPI spec · or: API gateway runs schema validation before request reaches service'},
    {q:'How do you enforce consistent validation across microservices without duplicating logic?', hint:'option 1: shared validation library (Go module) with generated validators from OpenAPI spec · option 2: API gateway validates at ingress (Kong, Envoy) · option 3: OPA policy for shared rules · key: single source of truth for validation rules, not per-service reimplementation'},
    {q:'A new field in the request body is being silently ignored. Walk through why this is a security risk.', hint:'silently ignored = you don\'t know what the client sent · if field matches a future field name → unexpected behaviour when you add the field · mass assignment: ignored today, exploitable after a schema change · fix: DisallowUnknownFields → reject or log unknown fields explicitly'},
  ],
},

'encryption': {
  junior: [
    {q:'What is the difference between encryption and hashing? When do you use each?', hint:'encryption: reversible with key (confidentiality) → use for data you need to read back · hashing: one-way (integrity/identity) → use for passwords, checksums · bcrypt for passwords (slow by design) · AES-GCM for data · never use encryption for passwords, never use hashing for data you need to decrypt'},
    {q:'What is HTTPS? Why is it non-negotiable for any production endpoint?', hint:'HTTP + TLS: encrypts data in transit, authenticates server identity · without it: credentials, tokens, session cookies visible in plaintext to network observers · redirect HTTP → HTTPS at load balancer · HSTS prevents downgrade · no exceptions, not even "internal" endpoints'},
    {q:'Where should application secrets live in production? Why are .env files insufficient?', hint:'.env files: checked into git accidentally, visible in container image layers, no access control, no audit log · production: AWS Secrets Manager, HashiCorp Vault, GCP Secret Manager · secrets injected at runtime, not baked into image · access controlled, audited, rotatable without redeploy'},
  ],
  middle: [
    {q:'What is envelope encryption? Why is it used with a KMS like AWS KMS?', hint:'KMS generates data key pair: plaintext + encrypted · encrypt data with plaintext key → discard plaintext key → store encrypted key alongside ciphertext · decryption: call KMS with encrypted key → get plaintext key → decrypt data · master key never leaves KMS hardware · every decryption is audited'},
    {q:'What is AES-GCM? Why is it preferred over AES-CBC? What attack does CBC without authentication expose you to?', hint:'GCM = encryption + authentication tag in one · CBC = encryption only, no integrity check · CBC without HMAC = padding oracle attack (attacker flips ciphertext bytes, observes error vs success, decrypts without key) · always use AES-GCM or ChaCha20-Poly1305'},
    {q:'What is a nonce in AES-GCM? What happens if you reuse one?', hint:'nonce (number used once): 12-byte random value, prepended to ciphertext · GCM is a stream cipher: reusing nonce + key pair = attacker XORs two ciphertexts = plaintext recovered · never reuse nonce · generate with crypto/rand per encryption, not a counter (unless you can guarantee uniqueness)'},
    {q:'How do you rotate an encryption key without application downtime?', hint:'dual-accept window: generate new key → mark as active for new encryptions → keep old key for decryption of existing data → migrate old data in background batches → retire old key · store key version with encrypted data → decryptor knows which key to use · no forced outage'},
    {q:'How do you scan a git repository for accidentally committed secrets?', hint:'truffleHog / gitleaks / git-secrets · scan git history (not just working tree) · run as pre-commit hook + CI step · if secret found in history: treat as compromised, rotate immediately (assume scraped within minutes) · even private repos: insider threat, accidental fork'},
  ],
  senior: [
    {q:'What is mTLS? How does it differ from standard TLS and why is it used for internal service communication?', hint:'standard TLS: server presents cert, client verifies · mTLS: both sides present certs, both verify · certificate = identity, no tokens needed for service-to-service · in service mesh (Istio): sidecar handles mTLS automatically · short-lived certs (24h) make revocation irrelevant'},
    {q:'What is an HSM and when would you use one instead of software-based key storage?', hint:'Hardware Security Module: tamper-resistant hardware that generates and stores private keys · key material never exposed to software memory · even compromised OS cannot extract keys · required for: PCI-DSS, payment keys, CA private keys · AWS CloudHSM, Azure Dedicated HSM · expensive, complex operational model'},
    {q:'What is the difference between signing and encrypting a payload? Can you sign an encrypted payload?', hint:'encryption: confidentiality (only recipient can read) · signing: integrity + authenticity (proves who sent it, wasn\'t tampered) · sign-then-encrypt: sign plaintext, then encrypt (recipient decrypts, verifies signature) · encrypt-then-sign: encrypt, then sign ciphertext (preferred, proves you encrypted it) · yes, you can and should do both'},
    {q:'A developer committed an API key to a public repo five minutes ago. What is your immediate response?', hint:'1. revoke/rotate the key immediately (don\'t investigate first) · 2. assume it was scraped (GitHub is monitored by bots within seconds) · 3. check audit logs for usage since the commit · 4. notify affected systems/customers if needed · 5. remove from git history (but treat as already exposed) · 6. post-mortem: add pre-commit hook + CI scan'},
  ],
},

'security-headers': {
  junior: [
    {q:'What does HSTS do? What does includeSubDomains add?', hint:'Strict-Transport-Security: max-age=31536000 → browser remembers to use HTTPS for 1 year, never falls back to HTTP · after first visit, browser refuses HTTP even before sending request · includeSubDomains: applies to *.example.com too · preload: submit to browser hardcoded list'},
    {q:'What does X-Content-Type-Options: nosniff prevent?', hint:'without it: browser may "sniff" content type and execute a .jpg with JS content as JavaScript (MIME confusion attack) · nosniff: force browser to use declared Content-Type only · simple header, high protection value · all modern frameworks should set this'},
    {q:'What is the purpose of the Referrer-Policy header?', hint:'controls how much of the referring URL is sent in Referer header to other sites · strict-origin-when-cross-origin: send only origin (not path) on cross-origin requests · prevents: leaking sensitive URL params (tokens, IDs) to third-party analytics/CDN domains · default browser behaviour leaks full URL'},
  ],
  middle: [
    {q:'What is Content Security Policy (CSP)? What does Report-Only mode let you do before enforcing?', hint:'CSP: allowlist for scripts, styles, images sources · default-src \'self\': only load resources from same origin · script-src \'nonce-{random}\': only scripts with matching nonce run · Report-Only: browser reports violations to report-uri, doesn\'t block anything → collect violations from real traffic before enforcing'},
    {q:'What is a CSP nonce and why must it be unique per request?', hint:'nonce = random base64 value generated server-side per request · added to CSP header + each <script nonce="..."> tag · browser allows only scripts with matching nonce · if static nonce: attacker who finds it can inject scripts with it · must be cryptographically random, per-request'},
    {q:'What are the six baseline security headers every production service should set?', hint:'1. Strict-Transport-Security · 2. Content-Security-Policy · 3. X-Content-Type-Options: nosniff · 4. X-Frame-Options (or CSP frame-ancestors) · 5. Referrer-Policy · 6. Permissions-Policy · audit at securityheaders.com · A+ grade covers baseline'},
  ],
  senior: [
    {q:'Where in a microservices architecture should security headers be applied and why?', hint:'API gateway / Nginx / Cloudflare: apply once, all services covered · per-service: drift, some miss headers, inconsistent values · centralised = single place to update, audit, test · exception: nonce-based CSP requires server-side generation per request → must be in app or BFF that renders HTML'},
    {q:'How do you roll out a CSP without breaking production? Walk through the process.', hint:'1. add Content-Security-Policy-Report-Only with report-uri → collect violations from real traffic · 2. analyse reports: identify inline scripts, external domains · 3. fix violations: add nonces, move inline to files, add legitimate domains to allowlist · 4. switch to enforcing mode · 5. monitor violation rate for regressions'},
    {q:'What is the conflict between X-Frame-Options and CSP frame-ancestors? Which takes precedence?', hint:'X-Frame-Options: DENY or SAMEORIGIN (legacy header) · CSP frame-ancestors: \'none\', \'self\', or specific origins (modern, more flexible) · modern browsers: if both present, CSP frame-ancestors takes precedence · set CSP frame-ancestors, skip X-Frame-Options for modern browsers · keep X-Frame-Options for IE11 compat'},
  ],
},

'dependency-auditing': {
  junior: [
    {q:'What does govulncheck do? How do you run it?', hint:'scans only code paths your binary actually calls, not the full module graph · fewer false positives than generic scanners · go install golang.org/x/vuln/cmd/govulncheck@latest → govulncheck ./... · reports: which function is vulnerable AND whether your code reaches it'},
    {q:'Why is pinning dependency versions important in production?', hint:'go get github.com/foo/bar without version fetches "latest" → different versions on different machines/CI runs → non-deterministic builds · go.mod pins version, go.sum pins exact checksum → reproducible builds → any tampering detected'},
    {q:'What is a lockfile and why should it be committed?', hint:'go.sum: records expected hash of each dependency · npm: package-lock.json · pip: Pipfile.lock · committing lockfile = reproducible builds across machines · without lockfile: npm install might resolve different minor version on CI than dev'},
  ],
  middle: [
    {q:'How do you automate CVE scanning in CI and fail builds on critical severity?', hint:'govulncheck for Go code paths · Trivy for container images (OS + app deps) · run in CI as a step, exit-code: 1 on critical severity · block PR merge on critical CVE → forces fix before shipping · Dependabot auto-opens PRs for dependency updates'},
    {q:'What is a CVE SLA? What response time is reasonable for critical vs high severity?', hint:'Critical (CVSS 9+): patch within 24–48h · High (7–9): within 7 days · Medium: within 30 days · define in security policy, enforce via automated tracking · without SLA: "we\'ll get to it" = never · CISA KEV catalog = exploited-in-wild = treat as critical'},
    {q:'How do you scan container base images separately from application dependencies?', hint:'govulncheck = app code path vulns · Trivy image scan = OS packages (Alpine, Ubuntu) in the base image + all layers · a Go app with zero app vulns can run on a base image with 20 CVEs · trivy image myapp:v1.2.3 --severity CRITICAL,HIGH → scan full image'},
  ],
  senior: [
    {q:'What is an SBOM and what is it used for?', hint:'Software Bill of Materials: machine-readable list of every component in a build (SPDX or CycloneDX format) · use: instant CVE impact assessment ("which of our services uses log4j?") · regulatory requirement (US Executive Order 14028) · generated with: syft, trivy --format cyclonedx · attach to every release artifact'},
    {q:'How do you evaluate a new dependency before adopting it?', hint:'maintainer reputation + GitHub stars + last commit date (abandoned?) · download count + adoption by known companies · licence compatibility (GPL vs MIT) · transitive dependency count (one util → 30 transitive deps?) · known CVEs in the package · could you implement this yourself in <100 lines?'},
    {q:'What does govulncheck check that a generic dependency graph scanner does not?', hint:'generic scanner: flags vuln if it\'s anywhere in your module graph, even in code you never import · govulncheck: traces actual call graph → only flags vulns in functions your binary actually calls → zero false positives for unused vulnerable code paths · much less noise'},
  ],
},

// ── Messaging ─────────────────────────────────────────────────────────────────
'message-queues': {
  junior: [
    {q:'Why should you enqueue work and respond with 202 Accepted rather than waiting for the work to complete?', hint:'202 = accepted for processing, not yet done · decouple response time from processing time · client gets fast response · worker handles task async · prevents HTTP timeout on long jobs'},
    {q:'What does at-least-once delivery mean? What must your consumer do to handle it?', hint:'message may be delivered more than once (retry on failure) · consumer must be idempotent · use unique message ID or idempotency key · record processed IDs · duplicate = safe no-op'},
    {q:'What is a dead-letter queue and when should a message be routed to one?', hint:'separate queue for messages that failed processing N times · maxReceiveCount exceeded → moved to DLQ · prevents poison-pill message from blocking queue · alert on DLQ depth > 0 · fix bug then replay'},
  ],
  middle: [
    {q:'What is exponential backoff with jitter? Why is jitter important?', hint:'retry after 1s, 2s, 4s, 8s… (exponential) · without jitter: all retriers fire at same time → thundering herd · jitter = add random ±50% to wait time · spreads load on downstream · base * 2^attempt + rand(0, base)'},
    {q:'What is an idempotency key on a task payload and how is it used?', hint:'UUID in payload identifies the logical operation · consumer: INSERT … ON CONFLICT DO NOTHING or check processed_ids table · same key delivered twice = second is a no-op · critical for at-least-once delivery safety'},
    {q:'Why must consumer concurrency be tuned alongside your DB connection pool size?', hint:'10 concurrent consumers × 3 DB calls each = 30 simultaneous connections · if pool max is 20 → 10 goroutines wait for connections → latency spikes · rule: concurrent_consumers × max_conns_per_consumer ≤ pool_max_open'},
  ],
  senior: [
    {q:'How do you observe a message queue system in production? What three metrics matter most?', hint:'1. queue depth (messages waiting) · 2. consumer lag or age of oldest message · 3. DLQ depth · also: processing time p99, error rate · alert: queue depth growing = consumers falling behind · DLQ > 0 = messages failing'},
    {q:'What happens when a DLQ is not monitored and messages accumulate?', hint:'silent data loss: failed messages pile up unnoticed · business operations never complete (payments, emails, order status) · DLQ retention expires → messages deleted forever · alert must fire on DLQ depth > 0 immediately'},
    {q:'How do you safely replay a DLQ after fixing the root cause bug?', hint:'1. fix and deploy the bug fix first · 2. replay a small batch (10–100 messages) to verify fix · 3. monitor error rate and DLQ depth during replay · 4. if clean, replay remainder with throttling · 5. idempotency must hold before replaying'},
  ],
},

'kafka': {
  junior: [
    {q:'What is the difference between a Kafka topic, a partition, and a consumer group?', hint:'topic = logical stream of events · partition = ordered, immutable log shard (parallelism unit) · consumer group = set of consumers that split partitions among themselves · 1 partition → at most 1 consumer per group at a time'},
    {q:'What is consumer lag and why is it the primary Kafka health metric?', hint:'lag = latest offset − consumer committed offset = messages not yet processed · growing lag = consumer falling behind producers · alert: lag > threshold or age of oldest unprocessed message · zero lag = consumer keeping up'},
    {q:'Why should you commit offsets only after successful processing?', hint:'auto-commit commits before processing completes → crash after commit = message lost (at-most-once) · manual commit after processing = at-least-once · commit failure after processing = duplicate on retry → must be idempotent'},
  ],
  middle: [
    {q:'How does the partition key affect message ordering and consumer distribution?', hint:'same key → same partition → strict FIFO ordering for that key · no key → round-robin → even distribution but no ordering · bad key (all same value) → hot partition · choose key = entity that needs ordering (order_id, user_id)'},
    {q:'What does enable.auto.commit = false do and why is it important?', hint:'disables background offset commit every 5s · forces explicit CommitSync/CommitAsync after processing · prevents "committed but not processed" data loss · essential for at-least-once guarantees · always false in production consumers'},
    {q:'What is the Schema Registry and why is it important for Kafka topics?', hint:'central store for Avro/Protobuf/JSON schemas · producer registers schema, consumer fetches by ID in message header · enforces schema compatibility (backward/forward) · prevents deserialization errors from schema drift · Confluent Schema Registry / AWS Glue'},
  ],
  senior: [
    {q:'What does exactly-once delivery require on the producer side?', hint:'idempotent producer: enable.idempotence=true → duplicate retries de-duped by sequence number · transactional producer: beginTransaction + send + commitTransaction · consumer must read_committed isolation · high overhead: use only when duplicate side-effects are unacceptable'},
    {q:'Why does "more partitions" not always mean more throughput? What are the costs?', hint:'each partition = open file handle on broker + memory for buffers · more partitions → more leader election overhead on broker failure · rebalance time grows with partition count · end-to-end latency increases (more coordination) · tune: start with throughput/target_partition_throughput'},
    {q:'How do you handle a consumer that is consistently slower than producers?', hint:'scale consumers up to partition count (1 consumer per partition max) · increase partition count (requires key rebalance) · optimize consumer logic: batch DB writes, reduce per-message overhead · shard-heavy work to background pool · investigate: what is slow? DB, external calls, CPU?'},
  ],
},

'eda': {
  junior: [
    {q:'What is an event in event-driven architecture?', hint:'immutable fact that something happened · past tense: OrderPlaced, PaymentFailed · carries enough data for consumers · publishers don\'t know who listens · consumers react independently · decouples services in time and space'},
    {q:'What is the difference between synchronous and asynchronous communication between services?', hint:'sync: caller waits for response (HTTP/gRPC) · tight coupling, caller blocked · async: caller publishes event/message, continues · consumer processes later · loose coupling · async adds: ordering complexity, eventual consistency, harder debugging'},
    {q:'What is the Outbox pattern at a high level?', hint:'write DB row + event record in same local transaction · relay process polls outbox table → publishes to broker → marks as published · atomicity without distributed transaction · solves: "DB committed but event publish failed"'},
  ],
  middle: [
    {q:'What dual-write problem does the Outbox pattern solve? Walk through the mechanism.', hint:'problem: write to DB then publish to Kafka → Kafka fails → DB committed, event lost (inconsistency) · outbox: BEGIN → INSERT business_row + INSERT outbox_event → COMMIT → relay reads outbox → publishes → DELETE/marks done · atomic by construction'},
    {q:'What does "self-contained domain event" mean? Why is an anemic event (just an ID) problematic?', hint:'anemic: {type: "OrderPlaced", orderId: 42} → consumer must call back to fetch data → extra coupling + latency + failure point · self-contained: includes all data consumer needs to act on · event is the contract, not the notification'},
    {q:'What is the difference between choreography and orchestration in an event-driven system?', hint:'choreography: each service reacts to events and publishes new events · no central coordinator · hard to see overall flow · orchestration: central saga orchestrator sends commands, receives replies · flow visible in one place · trade-off: choreography = less coupling, orchestration = easier to track'},
  ],
  senior: [
    {q:'What is event sourcing? How does it differ from a state-update model and what does it enable?', hint:'store sequence of events, not current state · current state = replay of all events · enables: audit log, time travel (replay to any point), projections, CQRS · trade-off: complexity, eventual consistency, snapshot needed for large histories · not suitable for all domains'},
    {q:'Why is removing or renaming a field in a published event more dangerous than adding one?', hint:'consumers may be deployed independently and still read old events · remove field = consumer crashes on deserialization · rename = consumer reads null/wrong value · adding field = backward compatible (old consumers ignore new field) · use schema registry with compatibility check in CI'},
    {q:'How do you trace a request that flows through five event-driven services without a central coordinator?', hint:'propagate trace context in event headers (W3C traceparent) · each service extracts parent span, creates child span · all spans share same trace_id · view full trace in Jaeger/Tempo · correlation_id in event payload as fallback for log correlation'},
  ],
},

'dlq': {
  junior: [
    {q:'What is a dead-letter queue and what triggers a message to be moved there?', hint:'separate queue receiving messages that failed processing N times (maxReceiveCount) · also: message exceeds max size, malformed, or TTL expired · prevents poison pill from blocking main queue · inspect to find root cause'},
    {q:'Why should DLQ depth > 0 trigger an alert?', hint:'DLQ message = a failed business operation (unpaid order, unsent email) · silent accumulation = silent business failure · alert immediately: DLQ depth > 0 is always a bug or data issue requiring attention · never allow DLQ to grow unnoticed'},
    {q:'What retention period should a DLQ have and why?', hint:'longer than main queue (SQS max 14 days) · gives team time to: detect, investigate, fix bug, replay · short retention = messages deleted before you can debug · at least 7–14 days for non-time-sensitive, match SLA for critical flows'},
  ],
  middle: [
    {q:'What metadata should you store alongside a DLQ message to make investigation easier?', hint:'original queue name · failure reason / error message · retry count · first_failed_at + last_failed_at timestamps · original message body (full payload) · trace_id/correlation_id · service version that failed · all enable faster root cause analysis'},
    {q:'What is the correct sequence of operations for replaying DLQ messages after fixing a bug?', hint:'1. deploy the fix first · 2. smoke test with 1 message · 3. verify no re-DLQ · 4. replay in small batches with monitoring · 5. watch error rate and DLQ depth · 6. stop replay immediately if re-DLQ rate is high · idempotency must hold'},
    {q:'Why is DLQ replay idempotency critical?', hint:'DLQ messages were partially processed before failure · replay processes them again · without idempotency: duplicate charges, duplicate emails, double inventory deductions · idempotency key in payload → second processing is a safe no-op · test replay path in CI'},
  ],
  senior: [
    {q:'Should DLQ replay ever be automated? What are the risks?', hint:'only for known-safe transient failures (network blip, temporary throttle) · risk: bug caused DLQ → auto-replay repeatedly re-processes broken data → cascades · safer: auto-alert + human-approved replay · if automated: limit retries, require fix deployment first, monitor closely'},
    {q:'How do you apply different DLQ strategies per message type based on business priority?', hint:'payment-failed → page on-call immediately, manual replay required · notification-failed → alert next business day, auto-replay OK · analytics-events → batch replay weekly · model: assign SLA and replay policy per message type in a routing config · use message attributes for routing'},
    {q:'A DLQ suddenly fills with thousands of messages. Walk through your incident response.', hint:'1. alert fires → check DLQ message count and rate · 2. sample 5–10 messages → identify common error pattern · 3. check recent deploys (likely culprit) · 4. pause consumers if bug is data-corrupting · 5. fix bug + deploy · 6. replay with monitoring · 7. post-mortem'},
  ],
},

'saga': {
  junior: [
    {q:'What problem does the Saga pattern solve that a simple database transaction cannot?', hint:'distributed transactions span multiple services with separate DBs · 2PC requires distributed locking = fragile · Saga = sequence of local transactions with compensating actions on failure · eventual consistency instead of ACID across services'},
    {q:'What is a compensating transaction?', hint:'undo a completed local transaction when a later step fails · e.g. OrderSaga: reserve inventory → charge payment → if payment fails → release inventory reservation · must be idempotent · may not be a perfect undo (soft delete, not hard rollback)'},
  ],
  middle: [
    {q:'What is the difference between orchestration and choreography in the Saga pattern?', hint:'orchestration: central coordinator (saga orchestrator) sends commands and waits for replies · flow visible in one place, easier to debug · choreography: each service listens for events and publishes new events · no central controller · looser coupling but flow is implicit and harder to trace'},
    {q:'What properties must a compensating transaction have?', hint:'idempotent: safe to retry on network failure · commutative where possible (order of compensation shouldn\'t matter) · must always succeed eventually (retry + alerting if stuck) · semantically undoes the effect, not necessarily identical rollback'},
    {q:'How do you persist saga state so it survives a process crash?', hint:'store saga state in DB: step reached, status (pending/completed/compensating), entity IDs · update state atomically with each step · on restart: read state, resume from last completed step · event-sourced sagas store each event in an event log'},
  ],
  senior: [
    {q:'What is the difference between Saga and two-phase commit (2PC)? Why is 2PC problematic in microservices?', hint:'2PC: coordinator locks all participants until all vote commit → blocking protocol · coordinator crash = all participants stuck holding locks indefinitely · Saga: no distributed locks, each step commits locally, compensate on failure · Saga = available but eventually consistent · 2PC = consistent but fragile'},
    {q:'Why is Saga not suitable for operations requiring strong consistency?', hint:'Saga allows intermediate states visible to other requests (e.g. inventory reserved but payment not yet charged) · isolation = none between saga steps · if intermediate state must never be seen → need ACID · Saga provides ACD without I · use for: order processing, booking · avoid for: financial double-entry ledger'},
    {q:'How do you handle a saga where the compensating transaction itself keeps failing?', hint:'dead-letter the failed compensation event · alert on-call: manual intervention required · never silently skip compensation · design compensations to be retryable indefinitely · document manual recovery procedure · for payment-adjacent sagas: idempotent refund API is critical'},
  ],
},

// ── Observability ─────────────────────────────────────────────────────────────
'logging': {
  junior: [
    {q:'What is structured (JSON) logging and why is it preferred over plain-text logs?', hint:'JSON = machine-parseable · log aggregators (Datadog, Loki) can index fields · plain text requires fragile regex parsing · structured: {"level":"error","trace_id":"abc","msg":"..."} · query by field, not grep · Go: log/slog'},
    {q:'What are the five standard log levels? Give an example of what belongs at each.', hint:'DEBUG: detailed internal state, off in prod · INFO: normal lifecycle events (request handled) · WARN: unexpected but recoverable · ERROR: operation failed, needs attention · FATAL/CRITICAL: service cannot continue, immediate page'},
    {q:'Why must you never log passwords, PII, or tokens?', hint:'logs shipped to Datadog/Splunk = accessible by many · logs stored long-term · if credentials logged: attacker with log access = full compromise · PII in logs = GDPR violation · scrub: passwords, API keys, tokens, SSN, credit card numbers, email addresses'},
  ],
  middle: [
    {q:'Why must every log line include a trace_id?', hint:'without trace_id: can\'t correlate 50 log lines from one request across services · trace_id links all logs for one request across services and time · inject at ingress (middleware), propagate via context · also: request_id (internal) + correlation_id (from client)'},
    {q:'What is the difference between application logs and audit logs? How should each be stored?', hint:'app logs: debug/operational (INFO/ERROR) · short retention (7–30 days) · mutable, sampled, compressed · audit logs: who did what when (access, changes, admin actions) · long retention (1–7 years) · immutable, append-only, tamper-evident · separate storage, access-controlled'},
    {q:'What is log sampling and when would you apply it to DEBUG-level logs?', hint:'emit only 1% of DEBUG logs at high QPS · reduces storage cost and noise · head-based: decide at start of request · tail-based: keep all if error occurs, sample otherwise · never sample ERROR or WARN · sample: health check logs, high-frequency background job logs'},
  ],
  senior: [
    {q:'How do you manage log cost at high volume? What is the trade-off between retention and storage?', hint:'tier: hot (7 days, full search) → warm (30 days, slower) → cold (S3/GCS, 1 year) → delete · sample high-volume debug logs · drop health check and bot traffic logs · compress at rest · cost: longer retention = more storage but better incident investigation coverage'},
    {q:'What is async log writing and when does it become necessary?', hint:'sync log write: every log call blocks until written to stdout/file → adds latency to hot paths · async: buffer in memory, background goroutine flushes → non-blocking for callers · trade-off: on crash, unflushed buffer = last N logs lost · necessary when logging becomes >1ms overhead in p99'},
    {q:'A critical incident occurred last Tuesday. Your logs only retain 3 days. What process change prevents this?', hint:'increase retention to 30 days minimum · tiered storage: full-fidelity recent, compressed archive · add audit logs for critical events with 1-year retention · define retention policy per log tier in runbook · alert when log pipeline is dropping messages · test log search before you need it'},
  ],
},

'metrics': {
  junior: [
    {q:'What are the four golden signals? Give a concrete example of each for an HTTP API.', hint:'Latency: p99 response time · Traffic: requests/sec · Errors: 5xx rate · Saturation: CPU%, connection pool waitcount · "Is my service healthy?" = these 4 signals cover it · from Google SRE Book'},
    {q:'What should /health and /ready endpoints check and how does Kubernetes use each?', hint:'/health (liveness): is process alive? Check basic process state, not deps · /ready (readiness): can handle traffic? Check DB connection, cache, downstream deps · liveness failure → restart pod · readiness failure → remove from load balancer rotation (no restart)'},
    {q:'What is the RED method for service dashboards?', hint:'Rate = requests/sec · Errors = error rate (%) · Duration = latency distribution (p50, p95, p99) · for every service, these three form the core dashboard · from Tom Wilkie (Grafana) · equivalent of golden signals for microservices'},
  ],
  middle: [
    {q:'What are the three Prometheus metric types (Counter, Gauge, Histogram)? When do you use each?', hint:'Counter: monotonically increasing (requests_total, errors_total) → use rate() · Gauge: current value that goes up/down (goroutines, memory, queue depth) → use direct · Histogram: latency distribution with configurable buckets → use histogram_quantile() · Summary: pre-computed quantiles (less flexible)'},
    {q:'What does "alert on symptoms, not causes" mean? Give a concrete example.', hint:'symptom: users are experiencing errors (5xx rate > 1%) · cause: DB CPU high · alert on symptom = users are affected · alert on cause = DB CPU is high but users may be fine · symptom-based alerts = actionable, cause-based = noisy · example: alert on p99 latency > 1s, not on DB connections > 80%'},
    {q:'What is cardinality in Prometheus? What happens if you use user_id as a metric label?', hint:'cardinality = number of unique label value combinations · user_id = 1M users → 1M time series per metric → OOM on Prometheus · labels must have bounded, low-cardinality values (status_code, method, endpoint) · never: user_id, order_id, trace_id as labels'},
  ],
  senior: [
    {q:'What is an SLI and how do you express one in PromQL?', hint:'SLI = ratio of good events to total events · availability SLI: sum(rate(http_requests_total{code!~"5.."}[5m])) / sum(rate(http_requests_total[5m])) · latency SLI: histogram_quantile(0.99, ...) < 500ms · SLI measured → compared to SLO threshold → drives error budget'},
    {q:'What is an error budget and how does it make deployment decisions data-driven?', hint:'error budget = 1 − SLO · 99.9% availability → 0.1% error budget = 43.2 min/month downtime allowed · budget remaining? Deploy freely · budget burning fast? Freeze deploys, focus on reliability · removes subjectivity from "is it safe to deploy?"'},
    {q:'How do you instrument a service without adding per-handler code for every endpoint?', hint:'middleware-based instrumentation: one middleware wraps all routes → records latency, status code, method, path · Prometheus: use promhttp.InstrumentHandlerDuration with a handler wrapper · path must be normalized (not /users/123 but /users/:id) to avoid label cardinality explosion'},
  ],
},

'tracing': {
  junior: [
    {q:'What problem does distributed tracing solve that logs and metrics cannot?', hint:'logs: per-service, hard to correlate across 5 services for one request · metrics: aggregate, no per-request visibility · tracing: shows exact path of one request through all services, latency at each hop, where time was spent · answers "why was this request slow?"'},
    {q:'What is a trace and what is a span?', hint:'trace = end-to-end journey of one request (unique trace_id) · span = one unit of work within the trace (HTTP call, DB query, function) · spans have: parent_span_id, start_time, duration, status, attributes · spans form a tree, tree = trace'},
    {q:'What is trace context propagation? What happens if you do not propagate it?', hint:'W3C traceparent header carries trace_id + span_id between services · if not propagated: service B creates new trace_id → trace is broken in two · cannot see cross-service latency · inject on outgoing requests, extract on incoming · OTel SDK does this automatically'},
  ],
  middle: [
    {q:'What is OpenTelemetry and why is it the preferred instrumentation standard?', hint:'vendor-neutral API + SDK for traces, metrics, logs · write once, export to any backend (Jaeger, Datadog, Honeycomb, Grafana Tempo) · replaces vendor-specific SDKs · CNCF project, industry standard · auto-instrumentation for HTTP, DB, gRPC with zero code changes'},
    {q:'What span attributes make a DB query span actually useful for debugging?', hint:'db.system (postgresql) · db.statement (the actual SQL) · db.name (database name) · db.user · net.peer.name (host) · duration (built-in) · error + error.message if failed · without db.statement: span is useless for debugging slow queries'},
    {q:'What is the difference between head-based and tail-based sampling?', hint:'head-based: sampling decision made at start of trace (before outcome known) · simple, low overhead · misses: all errors are sampled at same rate as success · tail-based: decision made after trace completes (knows if error/slow) · can sample 100% of errors, 1% of success · requires trace collector buffer'},
  ],
  senior: [
    {q:'When is tail-based sampling preferred over head-based? What does it require?', hint:'preferred when: want 100% of errors/slow traces, 1% of normal · head-based would miss rare errors · requires: collector that buffers all spans until trace completes (OTel Collector tail sampling processor) · more memory, more complex · worth it for high-volume services where error traces are rare'},
    {q:'How do you correlate traces with logs and metrics without adding trace_id as a metric label?', hint:'inject trace_id into log fields (not metric labels) · in Grafana: TraceQL links from trace → logs via trace_id field · exemplars in Prometheus: attach trace_id to histogram data point as metadata · Loki labels include service_name → pivot from metric to logs to trace'},
    {q:'How do you estimate the overhead cost of 100% tracing at high QPS and decide on a sampling rate?', hint:'measure: span creation CPU overhead (~0.1–0.5ms per span) × spans per request × QPS · network: span payload ~1KB × QPS · benchmark with load test at 100% then at 10% · rule of thumb: tracing overhead < 1% of p99 latency is acceptable · start at 10%, increase for troubleshooting'},
  ],
},

'alerting': {
  junior: [
    {q:'What is alert fatigue and why is it dangerous for reliability?', hint:'too many false-positive alerts → on-call ignores pages → real incident missed · every alert should require action · flapping or overly sensitive alerts train team to mute them · audit: if alert fires and on-call does nothing, it should be deleted or fixed'},
    {q:'What should every production alert have before it goes live?', hint:'severity level · runbook link (what to do at 3am) · description (what does this mean?) · dashboard link · for: duration (prevents flapping) · clear owner/team · test in staging first · answer: "what action does this require?"'},
    {q:'What does the for: duration clause do in a Prometheus alert rule?', hint:'alert must be firing continuously for "duration" before it fires · prevents flapping on transient spikes · error_rate > 5% for: 5m → must stay above 5% for 5 full minutes · without for: any 15s scrape spike triggers page · tune per signal volatility'},
  ],
  middle: [
    {q:'What is the difference between alerting on symptoms vs alerting on causes?', hint:'symptom: user-visible impact (5xx rate > 1%, p99 > 2s) → actionable, page on this · cause: DB CPU high, memory usage high → might not affect users yet → warn only, or fix threshold · leads to fewer, higher-quality pages · "is the user hurting?" = the right question'},
    {q:'What is a multi-window burn rate alert? Why does it catch problems a single-window alert misses?', hint:'fast burn: 1h window at 14× burn rate → pages immediately for severe outage · slow burn: 6h window at 6× burn rate → catches gradual degradation that wouldn\'t trigger single-window · two-window: confirms signal isn\'t just a brief spike · from Google SRE Workbook'},
    {q:'What is a runbook and what must it contain to be useful at 3 am?', hint:'1. what does this alert mean in plain English? · 2. what immediate action to take (commands to run) · 3. escalation path (who to call if you can\'t fix it) · 4. dashboard and log query links · 5. recent incidents with same alert · must be testable by someone unfamiliar with the system'},
  ],
  senior: [
    {q:'What is a blameless post-mortem? What should every action item from one produce?', hint:'blameless: focus on system failures, not individual blame · "the process allowed this, not the person" · produces: specific, assigned, dated action items · each item: fixes the system so same failure mode is impossible or detectable · not "be more careful"'},
    {q:'How do you tune alert thresholds to account for weekly traffic seasonality?', hint:'Monday 9am: traffic 3× Sunday 3am → same absolute threshold fires false positives on weekdays · solutions: percentage-based thresholds (error rate%, not error count) · time-aware alerts using hour_of_week() in PromQL · Prometheus recording rules to compute rolling baselines'},
    {q:'A critical alert fires but nobody responds. What process failures does this expose?', hint:'no on-call rotation defined · no escalation policy (who gets paged if primary doesn\'t ack?) · PagerDuty/Opsgenie escalation misconfigured · on-call not trained · phone notifications silenced · runbook missing so responder didn\'t know what to do · requires: rotation, escalation, training, runbooks'},
  ],
},

'slo': {
  junior: [
    {q:'What is the difference between an SLI, an SLO, and an SLA?', hint:'SLI = the measured metric (request success rate) · SLO = the target (SLI must be ≥ 99.9%) · SLA = legal/commercial commitment (SLO with financial penalties) · set SLO tighter than SLA to have buffer · SLI is the what, SLO is the goal, SLA is the contract'},
    {q:'Why should you never set a 100% availability SLO?', hint:'100% is unachievable (deploys, bugs, hardware fail) · forces you to over-engineer to impossible standard · costs ∞ money · better: 99.9% leaves 43 min/month downtime budget for deploys and fixes · 100% SLO also means zero error budget = no deployments allowed'},
  ],
  middle: [
    {q:'What is an error budget and how is it calculated from an SLO?', hint:'error budget = 1 − SLO · 99.9% SLO → 0.1% error budget → 43.2 min downtime allowed per month · tracks how much reliability you can "spend" on risk (deploys, experiments) · burn rate: how fast you\'re spending the budget right now'},
    {q:'How do you express an availability SLI in PromQL?', hint:'sum(rate(http_requests_total{status!~"5.."}[5m])) / sum(rate(http_requests_total[5m])) · gives: fraction of successful requests in last 5 min · compare to SLO threshold (0.999) · record as a recording rule for dashboard and alerting efficiency'},
    {q:'What is a burn rate and why do you need both a short-window and a long-window alert?', hint:'burn rate = how fast error budget is consumed vs expected rate · rate 1 = exactly on target · rate 14 = 14× faster = budget exhausted in ~2 days · short window (1h): catches sudden outages · long window (6h): catches slow degradation · both needed: short alone = noisy, long alone = late'},
  ],
  senior: [
    {q:'How do you use an error budget to make deployment decisions?', hint:'budget > 50% remaining → deploy freely, experiment · budget 10–50% → deploy with extra caution, thorough testing · budget < 10% → freeze feature deploys, focus on reliability · budget exhausted → incident response mode only · data-driven, removes "is it safe?" debates'},
    {q:'What is an error budget policy and how does it remove subjectivity from "should we deploy?"', hint:'written policy: at X% budget remaining, do Y · removes opinion from "should we ship this?" · example: <10% budget → require SRE sign-off · <0% budget → feature freeze, reliability sprint · agreed by product + engineering upfront · enforced by tooling not by heroics'},
    {q:'How do you get product and leadership buy-in for SLOs so they are actually acted on?', hint:'translate to business impact: "99.9% = 43 min/month user-facing downtime" · tie error budget to release velocity: more budget = more deploys allowed · show historical incidents cost vs SLO investment cost · make SLO dashboard visible to stakeholders · quarterly SLO review with product and leadership'},
  ],
},

// ── DevOps ────────────────────────────────────────────────────────────────────
'docker': {
  junior: [
    {q:'What is Docker layer caching? How do you order Dockerfile instructions to maximise it?', hint:'each instruction = a layer · unchanged layer = cache hit, skip rebuild · order: COPY go.mod/go.sum → RUN go mod download → COPY . . → RUN go build · deps (slow) before source (fast) · COPY . first = invalidates cache on every source change'},
    {q:'What is a .dockerignore file and why do you need it?', hint:'prevents files from being sent to build context · without it: node_modules, .git, test files, .env sent to daemon → slow build, large context · also: prevents .env secrets from accidentally entering image layers · syntax like .gitignore'},
    {q:'Why should you pin exact base image versions instead of using latest?', hint:'FROM golang:latest → resolves to different version on each build → non-reproducible · use: FROM golang:1.22.3-alpine3.19 · digest pinning: FROM golang@sha256:... for maximum reproducibility · latest in prod = silent breaking changes on rebuild'},
  ],
  middle: [
    {q:'What is a multi-stage build? Give an example of why it produces a smaller final image.', hint:'stage 1: FROM golang:1.22 AS builder → build binary (includes compiler, source, deps) · stage 2: FROM scratch → COPY --from=builder /app/binary . · final image = binary only (5MB vs 800MB) · build tools, source code, test deps excluded · attack surface dramatically reduced'},
    {q:'Why should containers run as a non-root user?', hint:'container breakout or RCE as root = root on host (before namespacing) · USER 1000:1000 in Dockerfile · or: runAsNonRoot: true + runAsUser: 1000 in k8s securityContext · principle of least privilege · also: some registries reject root-running images'},
    {q:'What does CGO_ENABLED=0 do when building a Go binary for a container?', hint:'CGO_ENABLED=0 = disable C bindings → pure Go binary statically linked · no dependency on libc (glibc/musl) · can run on scratch or distroless (no OS userland) · GOOS=linux GOARCH=amd64 CGO_ENABLED=0 → fully portable static binary'},
  ],
  senior: [
    {q:'What is a distroless or scratch base image and what attack surface does it eliminate?', hint:'scratch: empty, only your binary · distroless: Google-maintained, minimal (no shell, no package manager, no debugging tools) · no shell = no shell injection, no apt exploit surface · attacker cannot run bash if they get code execution · trade-off: harder to debug (no exec) · use distroless/static for Go'},
    {q:'What is image signing with cosign and what supply chain attack does it prevent?', hint:'cosign sign image → attaches signature to registry · cosign verify before deploy → confirms image was signed by expected CI pipeline · prevents: tampered image injected into registry (supply chain attack) · Sigstore: keyless signing via OIDC identity · policy: OPA Gatekeeper or Kyverno enforce signed images only'},
    {q:'How do large image sizes affect Kubernetes pod cold start times and CI/CD pipeline speed?', hint:'large image → long pull time on node that doesn\'t have it cached → slow pod start on scale-out or node failure · CI: push/pull adds minutes per build · solutions: multi-stage builds, layer caching in CI, image layer sharing (common base), ECR/GCR pull-through cache in cluster'},
  ],
},

'kubernetes': {
  junior: [
    {q:'What is the difference between a Pod and a Deployment?', hint:'Pod = one or more containers running together, ephemeral (no self-healing) · Deployment = manages a ReplicaSet that ensures N pods always running · Deployment handles: rolling updates, rollbacks, scaling · never create bare Pods in production'},
    {q:'What is the kubectl troubleshooting workflow when a Pod is in CrashLoopBackOff?', hint:'1. kubectl describe pod <name> → Events section (OOMKilled? Error?) · 2. kubectl logs <pod> --previous → last crash log · 3. check: exit code 137 = OOMKilled, exit code 1 = app error · 4. check resource limits, readiness probe, command/args · 5. kubectl exec -it to inspect if running'},
    {q:'What is a Service in Kubernetes? What does it provide that a Pod IP does not?', hint:'Pod IPs are ephemeral (change on restart) · Service = stable DNS name + ClusterIP + load balancing across matching pods · ClusterIP: internal only · NodePort: external on node port · LoadBalancer: cloud LB · kube-dns: servicename.namespace.svc.cluster.local'},
  ],
  middle: [
    {q:'What is the difference between a liveness probe and a readiness probe?', hint:'liveness: is the process healthy? Failure → kubelet kills + restarts pod · readiness: is the pod ready to serve traffic? Failure → pod removed from Service endpoints (no traffic, no restart) · use readiness for: slow startup, DB warmup · use liveness for: deadlocked process that never recovers'},
    {q:'What are resource requests and limits? What happens if a container exceeds its memory limit?', hint:'requests: what the scheduler reserves (affects which node pod lands on) · limits: hard cap · exceed memory limit → OOMKilled (SIGKILL, exit 137) · exceed CPU limit → throttled (not killed) · set requests = limits for guaranteed QoS · never omit requests: pod gets Burstable class, can be evicted'},
    {q:'What is a PodDisruptionBudget and why do you need one during node drains?', hint:'PDB: minAvailable=1 means at least 1 pod must stay running during voluntary disruption · node drain is voluntary → respects PDB → won\'t evict if it would violate PDB · without PDB: drain can take all pods of a Deployment offline simultaneously → outage · set for every production Deployment'},
  ],
  senior: [
    {q:'What is GitOps with ArgoCD? How does it improve auditability of production changes?', hint:'desired state in Git (manifests/Helm) · ArgoCD syncs cluster to match Git continuously · every prod change = a Git commit · full audit trail: who changed what, when, what was the diff · rollback = revert Git commit → ArgoCD re-syncs · drifts detected automatically'},
    {q:'What is a Kubernetes NetworkPolicy and why does Kubernetes allow all pod-to-pod traffic by default?', hint:'by default: any pod in cluster can reach any other pod (flat network) · NetworkPolicy: whitelist ingress/egress by label selector · zero-trust: default-deny all, then allow only what\'s needed · requires CNI plugin that supports it (Calico, Cilium) · without policies: compromised pod can reach DB, secrets, other services'},
    {q:'What is imagePullPolicy: Always and why can it be a problem in production?', hint:'Always: pull from registry on every pod start → slow start, registry dependency · if registry is down → pods cannot start or restart → outage · prefer: imagePullPolicy: IfNotPresent with immutable tags (sha256 digest) · cached image = fast start, no registry dependency during outage'},
  ],
},

'cicd': {
  junior: [
    {q:'What is the difference between CI and CD?', hint:'CI = Continuous Integration: merge code frequently, run automated tests on every push · CD = Continuous Delivery: artifact ready to deploy at any time · or Continuous Deployment: auto-deploy on green CI · CI prevents integration hell · CD reduces deploy lead time'},
    {q:'What must happen when a CI pipeline fails on a PR?', hint:'PR cannot merge until all required CI checks pass · branch protection rule: require status checks · failing CI = broken tests, lint errors, or security issues · "fix the CI before merging" culture · never force-merge a failing pipeline except in declared incident'},
    {q:'How do you cache Go module downloads between CI runs?', hint:'cache $GOPATH/pkg/mod keyed on go.sum hash · GitHub Actions: actions/cache with key: go-modules-${{ hashFiles(\'**/go.sum\') }} · cache hit = skip go mod download · 60–90% time saving on module download step · also cache build cache (~/.cache/go-build)'},
  ],
  middle: [
    {q:'How should secrets be injected into a CI pipeline? What must you never do?', hint:'use: GitHub Actions secrets (encrypted at rest, masked in logs) or OIDC for cloud credentials · inject as env vars at runtime · never: hardcode in YAML, commit to repo, echo in logs, pass as build args (visible in image history) · rotate secrets regularly'},
    {q:'What is the "build once, deploy many" principle? Why does rebuilding reintroduce risk?', hint:'build artifact once → same binary promoted from staging → prod · rebuilding = might pick up different dep version, different Go version, different env → unpredictable · "tested artifact" must be the exact same bytes that ships · tag image with git SHA, not "latest"'},
    {q:'What security checks should run in every CI pipeline?', hint:'govulncheck (Go CVEs in used code paths) · Trivy (container image CVEs) · gosec or semgrep (SAST: SQL injection, hardcoded secrets) · gitleaks/truffleHog (secret scanning) · oasdiff (breaking API changes) · all must block merge on critical findings'},
  ],
  senior: [
    {q:'What are the DORA metrics? What do they measure about engineering delivery?', hint:'1. Deployment Frequency: how often you ship · 2. Lead Time for Changes: commit to prod time · 3. Change Failure Rate: % of deploys causing incidents · 4. Mean Time to Restore (MTTR) · elite: daily deploys, <1h lead time, <5% failure rate, <1h MTTR · measures delivery velocity + stability'},
    {q:'What is progressive delivery and how does it decouple deploying from releasing?', hint:'deploy code to prod behind a feature flag (dark launch) · release = enable flag for % of users · canary: enable for 1% → monitor → expand · feature flags allow: instant rollback (flip flag), A/B test, targeted rollout · deploy ≠ release = risk reduction'},
    {q:'How do you give CI least-privilege cloud access without storing static credentials?', hint:'OIDC federation: GitHub Actions gets OIDC token → AWS STS exchanges for short-lived role credentials · no static access keys stored in GitHub secrets · token valid for one job run only · role has minimal permissions (deploy to specific ECS service only) · no rotation needed'},
  ],
},

'iac': {
  junior: [
    {q:'What is the main benefit of defining infrastructure as code instead of managing it manually?', hint:'reproducible: same code = same infra every time · version controlled: changes are diffs, reviewed, audited · automated: no manual console clicks → no human error · self-documenting: code shows what infra exists · disaster recovery: re-apply to recreate everything'},
    {q:'What does terraform plan show and why is it important to review before apply?', hint:'plan = diff between current state and desired state · shows: + create, ~ modify, - destroy · critical: review destroys before apply → accidental DB deletion · "no changes" = infra matches code · always plan before apply in production · plan output is the contract'},
    {q:'Why must terraform.tfstate never be committed to git?', hint:'tfstate contains: plaintext secrets (DB passwords, API keys), resource IDs, sensitive outputs · git history = permanent · remote state (S3 + DynamoDB locking) is the correct solution · encrypt state at rest · never local state in team environments'},
  ],
  middle: [
    {q:'Why is remote state with locking required for Terraform in a team environment?', hint:'two engineers run apply simultaneously → state corruption (both write different resource IDs) · remote state (S3): shared source of truth · DynamoDB locking: only one apply at a time (advisory lock on state file) · Terraform Cloud handles this automatically'},
    {q:'What is a Terraform module and what does it encapsulate?', hint:'reusable unit of infrastructure (vpc, rds, ecs-service) · inputs via variables, outputs via outputs · call module multiple times with different vars · encapsulates: best practices, security defaults, tagging standards · prevents copy-paste infrastructure across teams'},
    {q:'What is infrastructure drift? How do you detect and fix it?', hint:'drift = actual infra differs from Terraform state (manual console change, external process) · detect: terraform plan → shows delta · fix: import manually created resource (terraform import) or override with apply · prevent: restrict console access, all changes via IaC · alert on manual changes with AWS Config rules'},
  ],
  senior: [
    {q:'What does policy-as-code (tfsec, checkov, Conftest) enforce and at what stage of the Terraform lifecycle?', hint:'run at plan stage in CI (before apply) · tfsec/checkov: static analysis of .tf files → flag: S3 without encryption, SGs open to 0.0.0.0/0, no MFA on IAM · Sentinel (Terraform Cloud): policy language for complex rules · block apply if policy fails · "security left shift" for infra'},
    {q:'How do you require MFA or approval for production Terraform applies?', hint:'Terraform Cloud workspaces: require team approval before apply · separate workspace for prod with manual approval gate · CI: plan runs automatically, apply requires human approval in GitHub Actions (environment protection rules) · restrict apply permissions to ops role + MFA required'},
    {q:'A manual change was made to a security group in the AWS console. Walk through how you reconcile it.', hint:'1. terraform plan → shows drift (e.g. ingress rule added) · 2. assess: is the change correct or a mistake? · 3a. if mistake: apply to revert → state matches code again · 3b. if intentional: update .tf to codify it → apply (no-op) · 4. add AWS Config rule to alert on future manual changes'},
  ],
},

'cloud': {
  junior: [
    {q:'What is the principle of least privilege for IAM? Why should application code never use root credentials?', hint:'each IAM entity gets only the permissions it needs · app needs S3 read on bucket X only → not S3:* on * · root credentials = full account access + no MFA requirement → catastrophic if leaked · use IAM roles for EC2/ECS/Lambda, not access keys embedded in code'},
    {q:'What is the difference between a public subnet and a private subnet? Where should databases live?', hint:'public subnet = has route to Internet Gateway → instances reachable from internet · private subnet = no IGW route → instances not directly reachable from internet · DBs must be in private subnets: not publicly routable, only reachable from app tier · NAT Gateway for private → internet egress'},
    {q:'What is an availability zone and why should you deploy across multiple AZs?', hint:'AZ = isolated data center within a region (physical separation, separate power/networking) · AZ failure = all instances in it go down · multi-AZ = run instances in AZ-a and AZ-b → one fails, other serves traffic · ALB, RDS Multi-AZ, ECS tasks: always spread across AZs'},
  ],
  middle: [
    {q:'What is OIDC federation for CI/CD to AWS? Why is it preferred over static access keys?', hint:'GitHub Actions OIDC token → AssumeRoleWithWebIdentity → short-lived AWS creds (1h) · no static keys to store, rotate, or leak · keys scoped to specific repo + branch + workflow · if leaked: expired in 1h automatically · static access keys: valid until manually rotated, frequently forgotten in repos'},
    {q:'What is the cost of not tagging cloud resources? How does tagging help?', hint:'untagged: no cost allocation by team, service, environment · can\'t answer: "how much does the payments service cost?" · tags: team, service, environment, owner · enables: cost dashboards per team, orphan resource detection (no owner tag = candidate for deletion), compliance (all prod resources tagged)'},
    {q:'What are managed services and why are they preferred over self-hosting databases on EC2?', hint:'RDS vs Postgres on EC2: RDS handles automated backups, PITR, Multi-AZ failover, minor version patching, storage autoscaling · self-hosted: you own all of that at 3am · managed: focus on your product, not DB ops · trade-off: less control, higher cost, but vastly lower operational burden'},
  ],
  senior: [
    {q:'What is the difference between active-active and active-passive multi-region architectures?', hint:'active-active: traffic served from both regions simultaneously → zero RPO/RTO if one fails · complex: data sync, conflict resolution, global load balancing · active-passive: one region primary, other is standby (hot or warm) · failover time = minutes · simpler · most companies: active-passive until scale demands active-active'},
    {q:'What is FinOps? What are Reserved Instances and Spot Instances and when do you use each?', hint:'FinOps = cloud financial management culture (engineer + finance + ops collaboration on cost) · Reserved: commit 1–3 years → 30–60% discount → use for baseline steady-state workloads · Spot: unused capacity, up to 90% discount but can be reclaimed 2-min notice → use for batch, CI, fault-tolerant stateless workers'},
    {q:'How do cloud egress costs surprise teams and how do you audit and reduce them?', hint:'egress = data leaving AWS to internet (typically $0.09/GB) · inter-region also has cost · surprises: S3 → Lambda in different region, CloudFront origin requests, large API responses · audit: AWS Cost Explorer by service type "Data Transfer" · reduce: CloudFront for static assets, same-region resources, compress responses, VPC endpoints instead of NAT Gateway'},
  ],
},

// ── System Design ─────────────────────────────────────────────────────────────
'scalability': {
  junior: [
    {q:'What is the difference between horizontal and vertical scaling?', hint:'vertical (scale up): bigger machine, more CPU/RAM · single point of failure, hardware ceiling, expensive · horizontal (scale out): more instances behind load balancer · commodity hardware, handle any scale · requires stateless services · prefer horizontal for web tier'},
    {q:'What makes a service "stateless" and why is statelessness required for horizontal scaling?', hint:'stateless = no in-process session data, no local file state · any request can be handled by any instance · stateful (in-memory sessions) → sticky sessions required → uneven load · fix: move state to Redis, DB, or shared storage · 12-factor app process statelessness'},
    {q:'What is a load balancer and what role does it play in horizontal scaling?', hint:'distributes incoming traffic across N instances · removes single point of failure · health checks: removes unhealthy instances from rotation · enables: rolling deploys (drain then add), auto-scaling · L4 (TCP) vs L7 (HTTP, path-based routing, header inspection)'},
  ],
  middle: [
    {q:'A web service\'s response time grows linearly with table size. What is the most likely cause and fix?', hint:'Seq Scan on WHERE clause without index → full table scan · fix: CREATE INDEX CONCURRENTLY on the filtered column · verify with EXPLAIN ANALYZE: Seq Scan → Index Scan · also check: N+1 queries, missing composite index, stats out of date (ANALYZE)'},
    {q:'How do read replicas improve scalability and what is their limitation?', hint:'read replica = async copy of primary → offload reads · good for: reports, analytics, search, dashboards · limitation: replication lag → stale reads · writes still go to primary (no write scale) · read-your-own-write: must route to primary after writes · replicas don\'t help write bottlenecks'},
    {q:'When does caching become insufficient and what other techniques would you add?', hint:'cache helps reads; misses still hit DB · write-heavy workload: cache doesn\'t help · cache hit rate drops (high data diversity or short TTL) · next techniques: DB indexing, query optimisation, read replicas, connection pooling, async processing (offload writes to queue), sharding'},
  ],
  senior: [
    {q:'Walk through scaling a single-server monolith to handle 100× traffic without rewriting it.', hint:'1. add read replicas, pool connections · 2. extract static assets to CDN · 3. add Redis cache layer · 4. scale app horizontally (stateless check first) behind ALB · 5. vertical scale DB · 6. profile and index hot queries · 7. async heavy operations (email, reports) · no rewrite required up to very high scale'},
    {q:'What is the back-of-envelope estimation technique and when do you use it in system design?', hint:'rough math to validate design choices · e.g. 10M DAU × 10 requests/day = 1000 RPS → 1 DB can handle it · storage: 1M users × 1KB profile = 1GB · use: powers of 2, 1ms network RTT, 100MB/s disk · eliminates absurd designs early · used in system design interviews and architecture decisions'},
    {q:'What are the trade-offs between eventual consistency and strong consistency at scale?', hint:'strong: every read sees latest write · requires coordination (2PC, synchronous replication) · slower, higher latency, lower availability during partition · eventual: faster, higher availability, simpler · stale reads possible · choose per operation: balance = eventual OK, order confirmation = strong · most systems need both'},
  ],
},

'capacity-estimation': {
  junior: [
    {q:'You get 1 million requests per day. What is the average and peak requests per second?', hint:'1M / 86,400 = ~12 RPS average · peak factor 2-5x → 25-60 RPS · say the peak factor out loud and why (daily cycle, launches)'},
    {q:'35 downloads per second of 50 MB files: how much bandwidth is that in Gbps?', hint:'35 x 50 MB = 1.75 GB/s · x8 = 14 Gbps · watch bits vs bytes (8x error)'},
    {q:'Why write assumptions down before calculating?', hint:'others can challenge one input instead of the result · makes the estimate reproducible · shows which input the design is sensitive to'},
  ],
  middle: [
    {q:'10 TB/day of uploads, stored with Reed-Solomon 29-of-80. How much raw storage per year, and how many 4 TB nodes at 70% full?', hint:'10 TB x 365 = 3.65 PB · x 80/29 = 2.76 → ~10 PB · 4 TB x 0.7 = 2.8 TB usable · 10 PB / 2.8 TB = ~3,600 nodes'},
    {q:'How big is the metadata for 73M segments with 80 piece pointers each? Does one Postgres cope?', hint:'~3 KB per row → ~220 GB/year · fits one Postgres with indexes · plan partitioning around year 2-3 · metadata grows with objects, not bytes'},
    {q:'What background traffic would you add to a storage system estimate?', hint:'repair after node loss · audits · rebalancing · backups · e.g. 0.5%/day loss x 3,600 nodes x 2.8 TB = ~50 TB/day repair, more than 27.6 TB/day ingest'},
  ],
  senior: [
    {q:'How do you answer "how many users can this system handle"?', hint:'for each resource: max rate = capacity / cost per request · take the minimum → bottleneck · convert: max peak RPS / peak factor x 86,400 / requests per user per day · e.g. node egress 180 dl/s → ~520k DAU'},
    {q:'Traffic did not change but the coordinator fell over. Signing takes 25 ms instead of 30 us. Walk through the impact and fixes.', hint:'1,890 sig/s x 25 ms = ~47 cores vs 0.06 · capacity drops from ~14,000 to ~17 downloads/s, below 35/s peak · fixes: find root cause (CPU flags, VM), LRU cache of signed limits, fewer pieces per download (80→38), parallel signing, more coord replicas'},
    {q:'Which term of capacity / cost does each common scaling fix change?', hint:'cache, batching, fewer pieces → lower cost per request · replicas, sharding, bigger box → higher capacity · load shedding → caps demand · always quantify the change'},
  ],
},

'distributed-storage': {
  junior: [
    {q:'Why should clients upload directly to storage nodes instead of through the coordinator?', hint:'coord carries ~28 RPS of metadata vs ~14 Gbps of data · proxying makes coord bandwidth the ceiling and a cost center · direct path scales with the number of nodes'},
    {q:'Why split files into segments?', hint:'parallel transfer · resume after failure · bounded memory · per-segment repair and placement · cost: more metadata rows · tiny files go inline instead'},
    {q:'How does a storage node detect that it received corrupted data?', hint:'recompute SHA-256 of the piece · compare with the hash the client sent · check the client signature on that hash · reject on mismatch'},
  ],
  middle: [
    {q:'Compare 3x replication with Reed-Solomon 29-of-80 for home-run nodes.', hint:'3x: 3.0x storage, survives 2 losses, simple, fast reads · RS: 2.76x storage, survives 51 losses · RS costs: encode CPU, 80 connections, client uploads 2.76x, repair needs 29 pieces'},
    {q:'What is a long-tail cut and what does it cost?', hint:'start 80 uploads, stop at optimal 60, cancel the rest · latency = 60th fastest node · wasted bandwidth on cancelled pieces · stored overhead varies 2.07x-2.76x'},
    {q:'How can a node trust that an upload is authorised and will be paid, without calling the coordinator?', hint:'coordinator-signed order limit: piece id, action, max bytes, expiry, client public key · node verifies signature locally · client signs orders for bytes used · single-use serial stops replay'},
  ],
  senior: [
    {q:'Design proof of storage for erasure-coded and for replicated data.', hint:'RS: stripe audit, fetch one stripe from all holders, rebuild from majority, find the outlier · replicated: random chunk + Merkle proof against stored root · reputation (Beta, forgetting factor) · offline scored separately · disqualify below threshold'},
    {q:'A Merkle audit fails. How do you know if the node or the client is at fault?', hint:'root came from the client unsigned → could be wrong · mark node "contained", not failed · reverify by fetching the full copy and recomputing · fix at source: client signs the root, node checks it on upload'},
    {q:'How do you size and tune repair?', hint:'repair bandwidth ≈ node loss rate x data per node · 18 nodes/day x 2.8 TB = ~50 TB/day · threshold 52 of 80: lower = less work, less margin · vet new nodes, prefer long-lived ones · monitor segments near threshold'},
    {q:'What trust gaps would you look for in an existing DePIN storage design?', hint:'who holds the encryption key (coord → not end-to-end) · does download verify per-piece hashes or only rely on AEAD · are client commitments (Merkle root) signed · can serials be replayed across windows · is repair actually enabled'},
  ],
},

'microservices': {
  junior: [
    {q:'What is the main operational difference between a monolith and microservices?', hint:'monolith: one deploy, one process, one DB · simple to run, hard to scale independently · microservices: each service deployed independently, own DB, own team · operational complexity: N services to monitor, deploy, trace, each can fail independently · Conway\'s law: org structure mirrors system architecture'},
    {q:'What is service discovery and why do microservices need it?', hint:'service IPs are dynamic (containers, auto-scaling) · service registry (Consul, k8s DNS) maps service name → current IPs · client looks up service-name at runtime, not hardcoded IP · k8s: servicename.namespace.svc.cluster.local resolves to ClusterIP automatically · without discovery: hardcoded IPs break on every redeploy'},
    {q:'What is an API gateway in a microservices architecture?', hint:'single entry point for all external clients · handles: routing to services, auth, rate limiting, SSL termination, logging, request transformation · clients call gateway, not individual services · Kong, AWS API Gateway, NGINX · north-south traffic (external → internal)'},
  ],
  middle: [
    {q:'What is the strangler fig pattern for migrating from a monolith?', hint:'gradually extract features from monolith into services · intercept calls at the facade/proxy level → route to new service when ready → old code never called → eventually strangled · low risk: monolith still runs during migration · no big-bang rewrite · named after the strangler fig vine that grows around a tree'},
    {q:'How do you handle failures when a downstream service is unavailable?', hint:'circuit breaker: after N failures, stop calling the service, return fallback · timeout on every call (never wait forever) · retry with exponential backoff + jitter · graceful degradation: return stale data or reduced response · bulkhead: isolate failures (separate thread pools per downstream)'},
    {q:'What is the difference between synchronous and asynchronous service communication?', hint:'sync (HTTP/gRPC): caller waits for response · tight temporal coupling, caller availability depends on callee · async (events/queues): caller publishes, continues · eventual consistency · decouples services in time · sync = simpler for request/response · async = better for long operations, fan-out, resilience'},
  ],
  senior: [
    {q:'At what team or product scale does the complexity of microservices become worth it?', hint:'Martin Fowler: "microservice premium" → don\'t start there · worth it when: teams step on each other in monolith, parts need independent scaling, different tech requirements · rule of thumb: 10+ engineers, multiple teams, monolith deploy is a bottleneck · start modular monolith, extract when pain is clear'},
    {q:'What is the distributed monolith antipattern and how do you avoid it?', hint:'microservices that are still tightly coupled: shared DB, synchronous chain of calls, deploy order dependency → worst of both worlds: microservice complexity + monolith coupling · avoid: each service owns its data, communicate async, no direct DB cross-access, can deploy independently'},
    {q:'How do you design service boundaries so teams can deploy independently?', hint:'bounded context (DDD): service owns one domain concept + its data · no shared DB (violates team autonomy) · communicate via events or APIs (not function calls) · team = codebase = deployment unit · if Service A requires Service B to deploy first, the boundary is wrong · test: can team deploy at 2am without coordinating?'},
  ],
},

'cap': {
  junior: [
    {q:'What does CAP theorem state? Define each of the three properties.', hint:'Consistency: every read sees the latest write · Availability: every request gets a non-error response · Partition tolerance: system keeps operating despite network partition · CAP: during a partition you must choose C or A · P is non-negotiable in distributed systems'},
    {q:'What must a distributed system choose between during a network partition?', hint:'nodes can\'t communicate · CP: refuse to answer until consistent (return error) = consistent, less available · AP: answer with possibly stale data = available, less consistent · real systems: tunable (quorum reads in Cassandra) · choice depends on business requirement: stale money balance = bad (CP) · stale tweet count = ok (AP)'},
    {q:'Give a real-world example of a CP system and a PA system.', hint:'CP: HBase, Zookeeper, etcd, Postgres with synchronous replication → refuse reads during partition to ensure consistency · AP: Cassandra, DynamoDB (default), CouchDB → serve stale data during partition, reconcile later · real DBs are more nuanced (Jepsen tests show)'},
  ],
  middle: [
    {q:'What does BASE mean? How does it contrast with ACID?', hint:'BASE: Basically Available, Soft state, Eventually consistent · ACID: Atomic, Consistent, Isolated, Durable · ACID = strong consistency, pessimistic, transactions · BASE = high availability, optimistic, accepts staleness · NoSQL systems trend BASE, RDBMS trend ACID · choose based on: can you tolerate brief inconsistency?'},
    {q:'What is eventual consistency? What are the practical implications for an application?', hint:'all nodes converge to same value eventually (no partition = no staleness) · implications: user writes, reads may return old value for seconds · read-your-own-write breaks · counter increments may merge (conflict resolution) · application must handle: stale cache, duplicate processing, idempotency'},
    {q:'Is a Postgres primary+replica setup CP or PA? Why?', hint:'synchronous replication: CP (replica must confirm write before commit → consistent but slow) · async replication (default): AP (primary commits without replica ack → replica may lag → stale reads) · during failover: CP = new primary elected only when safe (replica fully caught up)'},
  ],
  senior: [
    {q:'CAP theorem assumes a binary partition — how does PACELC extend the model?', hint:'PACELC: if Partition → choose C or A (same as CAP) · Else (no partition): choose Latency or Consistency · low latency requires local reads = may be stale · strong consistency = synchronous coordination = higher latency · example: DynamoDB = PA/EL (available during partition, low latency over consistency normally)'},
    {q:'How do you choose a consistency level for a specific operation given your SLA?', hint:'identify: what is the cost of a stale read? · balance: serve current balance (CP) → never stale · social feed: show posts (AP) → brief staleness OK · payment: deduct inventory (CP) → stale = oversell · consistency level per operation: Cassandra quorum for writes, one for reads on non-critical · profile latency cost of stronger consistency'},
    {q:'How does the CAP trade-off manifest in a Kafka consumer group during leader election?', hint:'partition leader fails → leader election period (seconds) · during election: partition is unavailable for produce/consume (CP: prefer consistency) · consumers pause, producers get NOT_LEADER error · Kafka chooses CP during leader election: wait for new leader vs serve potentially stale data · unclean.leader.election.enable=false = CP strictly'},
  ],
},

'cqrs': {
  junior: [
    {q:'What does CQRS stand for? What does it separate?', hint:'Command Query Responsibility Segregation · commands = writes (change state, return nothing or ack) · queries = reads (return data, no side effects) · separate models, separate data paths · write model optimised for consistency · read model optimised for query performance'},
    {q:'What is a read model (projection) in CQRS?', hint:'denormalised view of data shaped for a specific query · updated by consuming write-side events or polling DB · example: order_summary table with pre-joined customer name, total, status · much faster read than joining 5 tables · rebuilt from scratch if needed by replaying events'},
  ],
  middle: [
    {q:'Why would you separate the read and write models? What problem does it solve?', hint:'write model: normalised, consistent, but complex to query · read model: denormalised for one specific query, fast but eventually consistent · solves: complex JOIN-heavy queries slowing writes · allows: different stores (write to Postgres, read from Elasticsearch) · different scale (reads far outnumber writes)'},
    {q:'How is a read model kept up to date when the write model changes?', hint:'option 1: event-driven → write side publishes domain events → read model consumer updates projection · option 2: DB trigger + CDC (change data capture via Debezium) · option 3: polling: read model queries write DB periodically · event-driven is cleanest but adds latency'},
    {q:'How does CQRS pair with event sourcing?', hint:'event sourcing: write side stores sequence of events (not current state) · CQRS: read models are projections built by replaying events · rebuild any read model by replaying event log from start · audit trail free · time travel: project state at any point in history · natural fit but complexity multiplies'},
  ],
  senior: [
    {q:'What is the main trade-off of CQRS vs a unified model?', hint:'CQRS: read and write models eventually consistent (lag between write and read projection update) · more code to maintain · more infrastructure · two code paths to test · unified model: simpler, ACID, instant consistency · CQRS only worth it when: query complexity or scale demands it'},
    {q:'When is CQRS overkill and when does it become necessary?', hint:'overkill: CRUD apps, simple domain, team < 5 · necessary: complex domain with heavy read/write asymmetry, different scaling needs per side, need to rebuild read models, event sourcing used · Martin Fowler: "start with a single unified model and only move to CQRS when you feel the pain"'},
    {q:'How do you handle a read model that is temporarily out of sync with the write model?', hint:'UI: show "updating…" indicator or optimistic update (show expected state immediately) · API: return X-Data-Age or updated_at for client to detect staleness · event consumer: monitor lag metric, alert if > threshold · fallback: read from write model directly for critical operations (consistency over performance)'},
  ],
},

'api-gateway-mesh': {
  junior: [
    {q:'What is an API gateway? What cross-cutting concerns does it centralise?', hint:'single entry point for all external traffic · centralises: auth/JWT validation, rate limiting, SSL termination, routing, logging, request transformation · services get pre-validated requests · Kong, AWS API Gateway, NGINX · north-south traffic (client → internal services)'},
    {q:'What is the difference between an API gateway and a reverse proxy?', hint:'reverse proxy: forwards requests to backend, hides origin (NGINX, HAProxy) · API gateway: reverse proxy + API management features (auth plugins, rate limiting, analytics, dev portal) · some gateways (Kong) are built on NGINX · "API gateway" implies richer feature set for API management'},
  ],
  middle: [
    {q:'What is a service mesh? What does a sidecar proxy do?', hint:'service mesh: infrastructure layer for service-to-service communication · sidecar: Envoy proxy injected into every pod · intercepts all in/out traffic for the pod · provides: mTLS, retries, circuit breaking, load balancing, distributed tracing · zero application code change needed · Istio, Linkerd'},
    {q:'What is the difference between an API gateway (north-south traffic) and a service mesh (east-west traffic)?', hint:'north-south: client ↔ cluster boundary, API gateway handles auth, rate limiting, routing · east-west: service ↔ service inside cluster, service mesh handles mTLS, retries, observability · need both: gateway for external access control, mesh for internal security + observability · different concerns, different tools'},
    {q:'What is mTLS in a service mesh and why is it preferred for internal traffic?', hint:'both services present TLS certificates → mutual authentication → no tokens needed · certificate = service identity (issued by mesh CA) · short-lived certs (24h) → no revocation needed · automatic via sidecar proxy · prevents: rogue pod impersonating a service, lateral movement after pod compromise · Istio enables by default'},
  ],
  senior: [
    {q:'What is a BFF (Backend for Frontend) pattern and what problem does it solve at the gateway level?', hint:'one API for all clients → mobile gets too much data, web needs richer data, different auth requirements · BFF = separate API tailored for each client type (mobile-bff, web-bff) · each BFF aggregates/shapes data for its surface · trade-off: more services to maintain · worth it when clients have very different needs'},
    {q:'How do you roll out a service mesh to an existing cluster without disrupting traffic?', hint:'1. install control plane (Istio) in permissive mode (mTLS not enforced) · 2. inject sidecars per namespace gradually (opt-in label) · 3. validate traffic flows correctly with sidecar · 4. switch to strict mTLS mode per namespace · 5. enable policies incrementally · canary approach: one namespace at a time'},
    {q:'What observability does a service mesh provide that application-level instrumentation cannot?', hint:'sidecar captures 100% of traffic with zero app code · metrics: request rate, latency, error rate between every service pair · automatic tracing: spans for every service hop without OTel SDK · TCP-level mTLS identity audit · no language/framework bias · application-level only instruments what developers remember to instrument'},
  ],
},

// ── Performance ───────────────────────────────────────────────────────────────
'profiling': {
  junior: [
    {q:'What is the difference between CPU profiling and memory profiling?', hint:'CPU profile: samples call stack every 10ms → shows where CPU time is spent (hot functions) · memory/heap profile: records allocations → shows which code allocates most · CPU = "what runs most" · memory = "what allocates most" (GC pressure source) · Go: runtime/pprof or net/http/pprof'},
    {q:'What does "profile first, optimise second" mean and why does it matter?', hint:'premature optimisation: guessing where the bottleneck is → often wrong, wasted effort · profile first: measure actual hot paths with pprof · optimise only what the data shows is slow · 80% of time in 20% of code (Pareto) · unmeasured optimisation adds complexity with no benefit'},
    {q:'What is a flame graph and how do you read it?', hint:'X-axis = time (width = % of samples spent) · Y-axis = call stack depth (bottom = root, top = leaf function) · wide frame = hot function = where time is spent · flat on top = leaf doing real work · nested = call chain · go tool pprof -http=:8080 profile.out → flame graph view'},
  ],
  middle: [
    {q:'How do you generate and interpret a pprof CPU profile in Go?', hint:'add net/http/pprof import → GET /debug/pprof/profile?seconds=30 → downloads profile · go tool pprof -http=:8080 profile.out → web UI with flame graph · look for widest frames at top of stack (actual CPU consumers) · or: top command in pprof shell shows functions by cumulative %'},
    {q:'How do you write a benchmark in Go\'s testing package? How do you prevent compiler optimisation?', hint:'func BenchmarkFoo(b *testing.B) { for i := 0; i < b.N; i++ { result = Foo() } } · b.N auto-adjusted for stable measurement · prevent optimisation: assign to package-level var (var result T) so compiler can\'t dead-code eliminate · run: go test -bench=. -benchmem'},
    {q:'What is the difference between heap allocations and stack allocations in terms of GC pressure?', hint:'stack: allocated/freed by compiler automatically, zero GC pressure, very fast · heap: allocated at runtime, GC must track and collect → pause/overhead · escape analysis: compiler decides stack vs heap · reduce heap: pass values not pointers for small structs, reuse buffers (sync.Pool), pre-allocate slices · go build -gcflags=-m shows escape analysis'},
  ],
  senior: [
    {q:'How do you continuously profile a production service without impacting user traffic?', hint:'continuous profiling: sample 1% of requests for CPU/memory profile, always-on · Google Cloud Profiler, Pyroscope, Grafana Phlare · low overhead (~1%) · aggregate profiles over time → find regressions before users notice · combine with deploy events to correlate performance changes with code changes'},
    {q:'A service\'s p99 latency spiked after a deploy. Walk through your profiling-based investigation.', hint:'1. confirm: compare p99 before/after deploy in metrics · 2. GET /debug/pprof/profile → CPU flame graph → new hot function? · 3. GET /debug/pprof/heap → new allocation source? · 4. check: GC pause increase (GOGC, runtime metrics) · 5. diff code change against flame graph · 6. write benchmark for suspected function, compare'},
    {q:'What is escape analysis in Go and how do you use it to reduce allocations?', hint:'compiler decides: does this variable outlive the function? → heap (escapes) or stack (doesn\'t) · go build -gcflags=-m 2>&1 | grep escape → shows what escapes and why · fix: pass pointers instead of returning them, avoid interface{} (always escapes), use sync.Pool for hot buffers, pre-allocate slices with known capacity'},
  ],
},

'query-performance': {
  junior: [
    {q:'How do you identify slow queries in a production PostgreSQL database?', hint:'pg_stat_statements: SELECT query, mean_exec_time, calls, total_exec_time ORDER BY mean_exec_time DESC LIMIT 20 · slow query log: log_min_duration_statement = 200ms · pgBadger parses slow query log · look at: mean time, total time (mean × calls), and rows returned'},
    {q:'What does EXPLAIN ANALYZE show? What is the difference between estimated and actual rows?', hint:'EXPLAIN ANALYZE = execute query + show actual costs · "rows=X" = planner estimate · "(actual rows=Y)" = what actually returned · huge estimate vs actual divergence = stale statistics (run ANALYZE) · "Seq Scan" on large table = likely missing index · "actual time=" in ms per node'},
  ],
  middle: [
    {q:'What causes the planner to choose a Seq Scan instead of an Index Scan even when an index exists?', hint:'1. low selectivity: returning >10–20% of table rows → seq scan cheaper · 2. stale stats: planner thinks rows = 100 but actually 10M → run ANALYZE · 3. index not covering WHERE clause · 4. small table: seq scan always cheaper · 5. cast/function on indexed column: WHERE lower(email) = ... on btree index on email → not used'},
    {q:'How do you fix an N+1 query problem at the application layer?', hint:'N+1: 1 query for list + N queries for each item\'s relation · fix: SQL JOIN to fetch all in one query · or: collect all IDs → WHERE id IN (1,2,3,...) batch query → map results · ORM: use Preload/Includes · GraphQL: DataLoader · detect with: pg_stat_statements call count spike, or query logging'},
    {q:'What is a query plan cache and how can stale statistics affect performance?', hint:'Postgres caches prepared statement plan after 5 executions · if table data distribution changes significantly after planning → cached plan may be suboptimal · fix: ANALYZE to refresh statistics → planner regenerates plan · also: SET plan_cache_mode = force_generic_plan to disable per-query caching for testing'},
  ],
  senior: [
    {q:'A query is fast in dev on 10k rows but slow in prod on 10M rows. Walk through your investigation.', hint:'EXPLAIN ANALYZE on prod data (or staging restore) · look for: Seq Scan on large table → missing index · row estimate vs actual: huge divergence → stale stats → ANALYZE · nested loop join on large result → switch to hash join · check work_mem (low = spills to disk) · pg_stat_statements: find exact query in prod stats'},
    {q:'How do you use pg_stat_statements to find the highest-impact queries to optimise?', hint:'ORDER BY total_exec_time DESC → highest total cost (impact = mean × calls) · ORDER BY mean_exec_time DESC → slowest individual queries · ORDER BY calls DESC → most frequent (small wins × high frequency = big impact) · reset with pg_stat_statements_reset() after optimisation to measure improvement'},
    {q:'What is a partial index and how would you use it to speed up a query that filters on status = \'active\'?', hint:'CREATE INDEX ON orders(created_at) WHERE status = \'active\' · indexes only active rows (say 2% of table) · 50× smaller index → fits in memory better · query must include WHERE status = \'active\' to use it · perfect when: high-write table, small active subset, queries always filter that condition'},
  ],
},

'concurrency': {
  junior: [
    {q:'What is a goroutine? How does it differ from an OS thread?', hint:'goroutine: lightweight (2KB initial stack, grows dynamically), multiplexed on OS threads by Go scheduler · OS thread: ~1MB stack, kernel-managed, expensive to create · can run millions of goroutines vs thousands of threads · go func() {} launches it · GOMAXPROCS defaults to CPU count'},
    {q:'What is a data race? How do you detect one in Go?', hint:'two goroutines access same memory, at least one is a write, no synchronisation · result: undefined behaviour, crashes, corrupt data · detect: go test -race ./... or go run -race main.go · race detector instruments memory access · fix: mutex, channel, sync/atomic · always run -race in CI'},
    {q:'What does context cancellation do and why should every long-running goroutine respect it?', hint:'ctx.Done() channel closes when context is cancelled/timed out · goroutine must select on ctx.Done() and return · without it: goroutine runs forever even after caller gives up = goroutine leak · ctx.Err() returns reason (Canceled or DeadlineExceeded) · defer cancel() after WithCancel/WithTimeout'},
  ],
  middle: [
    {q:'What is the difference between a buffered and an unbuffered channel? When would you use each?', hint:'unbuffered: send blocks until receiver ready (synchronous rendezvous) · buffered (make(chan T, N)): send blocks only when buffer full · unbuffered: strict handoff, coordination · buffered: decouple producer/consumer speed, N-item queue · wrong buffer size is worse than unbuffered (hides backpressure)'},
    {q:'What is a goroutine leak and how do you prevent one?', hint:'goroutine started but never exits → goroutine blocked on channel/lock forever with no way to unblock · grows until OOM · prevent: always pass context, select on ctx.Done(), ensure channels are always closed or goroutine has exit path · use goleak in tests, pprof goroutine profile in prod'},
    {q:'What is sync.Once used for? Give an example.', hint:'executes a function exactly once, even with concurrent callers · subsequent calls are no-ops · use: lazy singleton initialisation, one-time setup · var once sync.Once; once.Do(func() { db = initDB() }) · thread-safe, no explicit mutex needed · never resets after first Do call'},
  ],
  senior: [
    {q:'When should you use channels vs mutexes in Go? What guides the choice?', hint:'"don\'t communicate by sharing memory; share memory by communicating" · channels: passing ownership of data between goroutines, signalling, pipelines · mutex: protecting shared state that multiple goroutines read/write · channels = orchestration · mutex = simpler for protecting a single value · channels can create complexity if misused'},
    {q:'How do you design a worker pool that respects context cancellation and drains gracefully on shutdown?', hint:'buffered job channel + N worker goroutines reading from it · graceful shutdown: close job channel → workers finish current job → return · context: workers select on ctx.Done() to stop picking new jobs · errgroup: collect errors from all workers · drain: wait for all workers with WaitGroup before returning'},
    {q:'What is the singleflight pattern and when is it the right tool over a mutex?', hint:'singleflight.Group.Do(key, fn) → only one call per key in flight; concurrent callers wait and share result · use when: cache miss stampede, expensive DB call, duplicate concurrent requests for same data · vs mutex: mutex lets each goroutine wait and then all execute; singleflight collapses them into one execution'},
  ],
},

'load-testing': {
  junior: [
    {q:'What is the difference between load testing, stress testing, and soak testing?', hint:'load test: expected production traffic → verify latency SLO holds · stress test: push beyond expected load → find breaking point · soak test: sustained normal load for hours → find memory leaks, connection exhaustion, GC degradation over time · spike test: sudden 10× burst'},
    {q:'What is a p99 latency and why is it more useful than average latency?', hint:'p99 = 99th percentile = 99% of requests are faster than this · average: masked by fast requests · slow users see p95/p99, not average · "average is 10ms" but p99 is 5000ms = real user experience is terrible · SLOs are set on p99/p95, never average'},
    {q:'How would you run a load test without affecting production users?', hint:'dedicated staging environment with production-like data volume · traffic replay from prod logs (anonymised) against staging · or: use feature-flagged shadow traffic (prod → new service in read-only mode) · never load test prod directly · ensure staging DB is similar size to prod for realistic results'},
  ],
  middle: [
    {q:'What does a concave throughput curve indicate vs a linear one?', hint:'linear: throughput scales proportionally with VUs (users) → system not yet constrained · concave (flattening): throughput plateaus as VUs increase = bottleneck reached (CPU, DB, connections) · beyond plateau: latency climbs steeply · saturation point = where curve bends = system limit'},
    {q:'How do you identify whether a bottleneck under load is CPU, memory, DB connections, or I/O?', hint:'CPU: top/htop shows near 100% on app servers · DB connections: pool WaitCount spikes, DB connection count maxed · memory: RSS growing, GC pause time increasing · I/O: disk/network throughput maxed · look at all four simultaneously during test · correlate with error spike timing'},
    {q:'What is think time in a load test and why does omitting it produce unrealistic results?', hint:'real users: view page → think → click (seconds between requests) · without think time: virtual users send back-to-back requests at wire speed → generates 10-100× more load than real users · add realistic pauses (sleep 1–5s) · otherwise: test finds bottlenecks that don\'t exist in real usage'},
  ],
  senior: [
    {q:'How do you set a realistic load target before running a load test?', hint:'current peak RPS from prod metrics + expected growth factor · rough: DAU × requests/session ÷ seconds_in_active_period = avg RPS · peak = avg × 3–5× · add 20% headroom above peak target · if no prod data: start low, ramp up until latency SLO breaks, find capacity'},
    {q:'After a load test reveals a bottleneck, how do you decide whether to fix the bottleneck or scale horizontally?', hint:'fix: bottleneck is a slow query, missing index, N+1 → cheap to fix, makes system more efficient · scale: bottleneck is DB writes or I/O bound with no easy fix → add replicas, shards, cache · economics: 1 engineer-day of optimisation vs months of extra cloud cost · fix first, scale if still needed'},
    {q:'What is chaos engineering and how does it complement load testing?', hint:'load testing: known failure modes at scale · chaos: inject random failures (kill pod, drop network, slow DB) while system runs → find unknown weaknesses · principles: hypothesis → experiment → measure → learn · tools: Chaos Monkey, Gremlin, Litmus · load test = capacity · chaos = resilience · both needed for production confidence'},
  ],
},

// ── Testing ───────────────────────────────────────────────────────────────────
'unit-integration': {
  junior: [
    {q:'What is the difference between a unit test and an integration test?', hint:'unit: tests one function/method in isolation, no I/O, no DB, fast (<1ms) · integration: tests multiple components together with real dependencies (DB, HTTP server) · integration is slower but catches real wiring bugs · test pyramid: many units, fewer integrations, fewest E2E'},
    {q:'What is table-driven testing in Go? Give a structural example.', hint:'tests := []struct{name string; input X; want Y}{{...},{...}} · for _, tt := range tests { t.Run(tt.name, func(t *testing.T) { got := f(tt.input); assert.Equal(t, tt.want, got) }) } · one test function, many cases · easy to add edge cases · failures show case name'},
    {q:'What does test coverage measure? What is its main limitation?', hint:'% of lines/branches executed by tests · go test -cover · limitation: 100% coverage ≠ 100% correct · can cover a line without asserting its output · wrong behaviour still passes · coverage finds untested code, not bugs · useful as a floor (>70%) not a ceiling'},
  ],
  middle: [
    {q:'Why should integration tests use real dependencies rather than mocks where possible?', hint:'mocks encode assumptions about the dependency · if assumption is wrong → test passes but real code fails · real DB: catches: wrong SQL, constraint violations, type mismatches, transaction behaviour · use mocks only for: external APIs (billing, SMS), non-deterministic (time, random), or true unit isolation'},
    {q:'What is testcontainers and what problem does it solve?', hint:'spin up real Docker containers (Postgres, Redis, Kafka) in tests programmatically · starts fresh container for each test run → clean state · no shared test DB → no flaky tests from leftover data · Go: testcontainers-go · test against exact prod version of dependency · cleanup on defer'},
    {q:'What is the difference between t.Run subtests and separate test functions?', hint:'t.Run: subtests share setup/teardown with parent, can be run individually by name (go test -run TestFoo/case1), failure in one doesn\'t stop others · separate functions: each is fully independent, verbose setup repetition · t.Run = preferred for table-driven and grouped related cases'},
  ],
  senior: [
    {q:'How do you design a test suite that gives fast feedback without sacrificing confidence?', hint:'test pyramid: many unit (fast, < 1ms) → fewer integration (Testcontainers, 1–5s) → few E2E (slow, 30s+) · CI: run units on every push (<30s) · integration: on PR · E2E: post-merge or nightly · parallelise with t.Parallel() · test pyramid prevents "test suite too slow to run" problem'},
    {q:'When is mocking the right choice and when does it create false confidence?', hint:'good mock: external billing API (can\'t call in tests), SMS service, time.Now() · bad mock: mocking your own DB layer → test passes but real SQL is wrong · rule: mock at service boundaries you don\'t control · use real implementations you do control · over-mocking = tests testing the mocks, not the code'},
    {q:'How do you test a system that depends on time or random values deterministically?', hint:'time: inject clock interface (type Clock interface { Now() time.Time }), pass in tests · random: seed with fixed value (rand.New(rand.NewSource(42))) · UUID generation: inject ID generator interface · not: time.Now() directly in functions → hard to test · clock injection = testable + production predictability'},
  ],
},

'contract-testing': {
  junior: [
    {q:'What is contract testing and what problem does it solve?', hint:'verifies that services can talk to each other without running both together · consumer specifies what it needs from provider · provider verifies it fulfills that contract · catches breaking API changes before E2E tests · faster than E2E, no shared environment needed'},
    {q:'What is the difference between a consumer and a provider in Pact?', hint:'consumer: service that calls an API (defines interactions: request + expected response) · provider: service that serves the API (verifies it can satisfy each interaction in the pact) · consumer writes pact file → shared via pact broker → provider runs verification against it'},
  ],
  middle: [
    {q:'What is consumer-driven contract testing? Who defines the contract?', hint:'consumer defines what it needs (not what provider offers) · consumer writes the pact (interactions) · provider must satisfy all of them · prevents provider breaking consumer silently · producer cannot accidentally remove a field the consumer uses · Pact is the main CDT tool'},
    {q:'How does Schemathesis use an OpenAPI spec to generate contract tests automatically?', hint:'reads OpenAPI spec → generates HTTP requests for every endpoint and parameter combination → sends to running API → checks: response matches spec schema, no 500s · property-based: generates edge cases automatically · no consumer pact needed · good for: "does our API match its own spec?"'},
    {q:'How do you integrate contract tests into a CI pipeline?', hint:'consumer CI: run pact tests → publish pact file to pact broker · provider CI: pull pact files from broker → verify → publish result · "can-i-deploy" CLI: check if version X is safe to deploy given all consumer contracts · blocks deploy if provider would break a consumer'},
  ],
  senior: [
    {q:'When would you use contract testing over end-to-end testing? What does each miss?', hint:'contract: fast, no shared infra, catches API shape mismatches, runs in CI · misses: full user journey, infrastructure failures, real data scenarios · E2E: catches real integration issues, user flows, but: slow, flaky, shared environment · use contract for: API compatibility · use E2E for: critical user journeys · both complement each other'},
    {q:'How do you handle a contract that evolves when both consumer and provider are deployed independently?', hint:'consumer adds new interaction → publishes new pact version → provider must verify before consumer deploys · provider changes: backward compatible (add optional field) = safe · breaking: remove field = consumer must update pact first → tagged versions in broker · can-i-deploy checks compatibility matrix across versions'},
    {q:'What is the Pact broker and what role does it play in a microservices CI workflow?', hint:'central store for pact files and verification results · consumers publish pacts to broker · providers pull pacts and publish verification status · can-i-deploy CLI: query broker "is consumer v1.2 compatible with provider v3.1?" · tracks version matrix, webhooks to trigger provider CI on new pact · PactFlow = hosted version'},
  ],
},

'tdd': {
  junior: [
    {q:'What are the three steps of the TDD red-green-refactor cycle?', hint:'Red: write failing test (defines desired behaviour) · Green: write minimal code to make it pass · Refactor: clean up code, keep tests green · never skip refactor step · each cycle = minutes, not hours · builds a safety net as you go'},
    {q:'What is the key difference between writing tests before vs after the code?', hint:'after: tests verify code you wrote, tend to match implementation (easy to pass, miss edge cases) · before: tests define desired behaviour from caller perspective · forces: thinking about interface before implementation · catches: design mistakes cheaply · tests become a specification'},
  ],
  middle: [
    {q:'What does "writing tests first forces better design" mean concretely?', hint:'if function is hard to test → it has too many responsibilities (violates SRP) · hard to test = too many dependencies → extract interfaces · if setup is complex → function knows too much about the world · TDD makes tight coupling painful immediately, encouraging better separation of concerns'},
    {q:'When is TDD difficult to apply and what do you do in those cases?', hint:'hard: exploratory code (don\'t know the design yet), UI interactions, infrastructure glue code, algorithm prototyping · approach: spike first (no tests), once design is clear → delete spike, write tests first for real implementation · or: write tests after for hard-to-TDD code, but critically review them'},
    {q:'What is BDD and how does it differ from TDD? What is a Gherkin scenario?', hint:'BDD: Behaviour-Driven Development, tests express business behaviour in plain language · TDD: technical, function-level · Gherkin: Given (context) / When (action) / Then (outcome) · Given I have an active account / When I transfer £100 / Then my balance decreases by £100 · Cucumber/Godog execute Gherkin scenarios'},
  ],
  senior: [
    {q:'How do you introduce TDD practices into a team that currently writes tests after the code?', hint:'start with new code, not refactoring legacy · pair programming to show the practice live · require tests in same PR as code (reviewer checks test quality) · measure: did coverage improve? did bug rate drop? · don\'t mandate TDD for all code (creates resentment) · lead by example, celebrate when TDD prevents a bug'},
    {q:'What is the testing pyramid and how does it guide where to invest testing effort?', hint:'many unit tests (cheap, fast, test logic) → fewer integration tests (test wiring) → few E2E (test happy path) · anti-pattern: ice cream cone (many E2E, few units) = slow, flaky, expensive · unit: most ROI per test · E2E: highest confidence, highest cost · aim: unit handles logic, integration handles boundaries'},
    {q:'How do you TDD a feature that requires a database, an external API, and a message queue?', hint:'layer TDD: unit test domain logic with mocked interfaces (no infra) → integration test DB layer with Testcontainers (real Postgres) → integration test message queue with embedded broker or Testcontainers Kafka → E2E test happy path → mock external API at HTTP level (httptest.Server or WireMock)'},
  ],
},

// ── Networking ────────────────────────────────────────────────────────────────
'http': {
  junior: [
    {q:'What is the difference between HTTP/1.1 and HTTP/2 in terms of multiplexing?', hint:'HTTP/1.1: one request at a time per connection, browser opens 6 connections to work around it · HTTP/2: multiplexing = many requests over one TCP connection simultaneously · also: header compression (HPACK), binary framing, server push · HTTP/2 = fewer connections, lower latency'},
    {q:'What does Cache-Control: no-cache mean vs no-store?', hint:'no-cache: cache the response but revalidate with server before using (sends If-None-Match/If-Modified-Since, gets 304 if unchanged = bandwidth saved) · no-store: don\'t cache at all, never store · no-cache = efficient freshness · no-store = sensitive data (auth responses, financial data)'},
    {q:'What is HTTP keep-alive and why does it matter for performance?', hint:'HTTP/1.0: new TCP connection per request (3-way handshake + TLS = 100ms overhead) · keep-alive: reuse same TCP connection for multiple requests · HTTP/1.1 default: Connection: keep-alive · eliminates per-request handshake overhead · HTTP/2 multiplexing makes this moot (one connection always)'},
  ],
  middle: [
    {q:'What is head-of-line blocking in HTTP/1.1 and how does HTTP/2 solve it?', hint:'HTTP/1.1: requests on one connection are sequential → slow response blocks all subsequent requests · workaround: 6 parallel connections but wastes TCP resources · HTTP/2: each request is a stream, streams multiplexed independently → one slow response doesn\'t block others · TCP head-of-line remains (HTTP/3 / QUIC fixes this)'},
    {q:'What is a conditional request (If-None-Match / If-Modified-Since) and how does it save bandwidth?', hint:'client sends ETag value: If-None-Match: "abc123" → server checks if resource changed → 304 Not Modified (empty body) instead of 200 with full body · saves: bandwidth + server serialisation cost · browser/CDN uses cached copy · ETag = hash of content, Last-Modified = timestamp · both can be used'},
    {q:'What is the difference between HTTP/2 server push and WebSocket?', hint:'HTTP/2 push: server sends resources proactively with a request (e.g. push CSS with HTML) · one-directional, HTTP request context · mostly deprecated (browsers blocking it) · WebSocket: full-duplex, persistent, separate protocol (Upgrade from HTTP) · bidirectional real-time communication · completely different use cases'},
  ],
  senior: [
    {q:'What does HTTP/3 (QUIC) change about the transport layer and when does it matter?', hint:'HTTP/3 uses QUIC (UDP-based) instead of TCP · eliminates TCP head-of-line blocking (QUIC streams are independent at transport layer) · faster connection establishment (0-RTT) · matters: high packet loss networks (mobile), many independent streams, connection migration (mobile IP change) · CDNs (Cloudflare, Fastly) support it'},
    {q:'How do you design a caching strategy for an API that serves both authenticated and public responses?', hint:'public: Cache-Control: public, max-age=300 → CDN caches · authenticated: Cache-Control: private, no-store → only browser can cache, CDN must not · never Vary: Authorization at CDN layer (creates per-user entry = no hits) · use surrogate keys for CDN purge · separate public endpoints from private ones'},
    {q:'What is content negotiation and how does the Accept header drive it?', hint:'client: Accept: application/json,text/html;q=0.9 → server picks best match and responds · Accept-Language for localisation · Accept-Encoding: gzip,br → server compresses with best supported algorithm · server: Content-Type: application/json → confirms format · Vary: Accept header signals CDN to cache per format'},
  ],
},

'tls': {
  junior: [
    {q:'What does the TLS handshake establish?', hint:'shared secret for symmetric encryption · client hello → server hello + certificate → key exchange (ECDH) → Finished · establishes: session keys for encryption + server identity verified via certificate chain → CA root · data after handshake = encrypted with AES/ChaCha20 using session key'},
    {q:'What is the difference between TLS 1.2 and TLS 1.3?', hint:'TLS 1.3: 1-RTT handshake (vs 2-RTT in 1.2) → half the latency · 0-RTT resumption for returning connections · removed: RSA key exchange (forward secrecy mandatory), weak cipher suites (RC4, 3DES) · forward secrecy: session key ephemeral, past sessions not decryptable even if key leaked · TLS 1.0/1.1 are deprecated'},
    {q:'What is HSTS and why is it important?', hint:'Strict-Transport-Security: max-age=31536000 → browser caches: "always use HTTPS for this domain for 1 year" · after first visit: browser refuses HTTP without trying → prevents SSL stripping attacks · includeSubDomains: covers *.domain.com · preload: hardcoded in browsers → HTTPS from very first visit'},
  ],
  middle: [
    {q:'What is mTLS? How does it differ from standard one-way TLS?', hint:'standard TLS: client verifies server cert → server identity proven · mTLS: server also verifies client cert → both prove identity · no token/API key needed between services · certificate = identity · use case: service-to-service (Istio automates this with sidecar) · client cert must be from trusted CA'},
    {q:'What is certificate pinning and what are its risks?', hint:'app trusts only specific cert or public key, not any CA-signed cert · prevents: MITM with a different CA\'s certificate · risks: cert expires or rotates → app breaks for all users until update shipped · very difficult to update on mobile · banned in modern browsers · generally: avoid for public APIs, OK for internal services with operational control'},
    {q:'What is OCSP stapling and why does it improve TLS performance?', hint:'OCSP: check if certificate is revoked by querying CA at handshake time → adds 100–300ms to every new connection · OCSP stapling: server pre-fetches OCSP response, staples it to TLS handshake → client doesn\'t make separate OCSP request → no latency hit · server refreshes stapled response periodically (before it expires)'},
  ],
  senior: [
    {q:'How does cert-manager automate certificate rotation in Kubernetes?', hint:'cert-manager: CRD (Certificate resource) → watches for expiry (default renews at 2/3 of lifetime) → requests new cert from issuer (Let\'s Encrypt ACME, Vault, or internal CA) → stores in Secret → pods pick up new cert → Ingress controllers hot-reload cert · zero manual renewal needed'},
    {q:'What is a short-lived certificate strategy and how does it make revocation irrelevant?', hint:'issue certs with 24h TTL → no need for CRL/OCSP (cert expires before revocation reaches clients) · compromised cert expires itself in <24h without revocation infrastructure · requires: fully automated issuance (step-ca, Vault, SPIFFE/SPIRE) · no manual cert management · Netflix, Google use this pattern for internal services'},
    {q:'How do you debug a TLS handshake failure in production without access to plaintext traffic?', hint:'openssl s_client -connect host:443 -tls1_2 → shows: certificate chain, cipher negotiated, error message · curl -v --tlsv1.2 to test specific TLS version · check: cert expired? wrong CN/SAN? self-signed not trusted? TLS version mismatch (old client)? · Wireshark: TLS handshake is plaintext until key exchange → shows alert code'},
  ],
},

'dns': {
  junior: [
    {q:'What is the difference between an A record and a CNAME record?', hint:'A record: maps hostname → IPv4 address (direct) · CNAME: maps hostname → another hostname (alias) → resolver follows chain to A record · can\'t CNAME an apex domain (example.com) due to RFC limitation · ALIAS/ANAME record is the workaround at apex · CNAME useful for CDN/AWS LB hostnames'},
    {q:'What is DNS TTL and what happens when you change a record?', hint:'TTL = seconds resolvers cache the record · high TTL (3600s): fast resolution (cached), but changes take 1h to propagate everywhere · low TTL (60s): slow resolution (more lookups), changes propagate in 60s · before planned change: lower TTL 24h in advance · after change stable: raise TTL back'},
    {q:'What is negative caching in DNS?', hint:'NXDOMAIN (domain doesn\'t exist) is also cached for the negative TTL (SOA record\'s minimum TTL) · prevents hammering authoritative server with repeated lookups for non-existent name · implication: if you create a new domain, negative cache on resolvers may cause delay before it resolves · RFC 2308'},
  ],
  middle: [
    {q:'How does DNS-based service discovery work inside a Kubernetes cluster?', hint:'kube-dns / CoreDNS runs as a pod in cluster · every Service gets: servicename.namespace.svc.cluster.local → ClusterIP · headless Service (ClusterIP: None): returns pod IPs directly · pods get: pod-ip.namespace.pod.cluster.local · container DNS search: namespace.svc.cluster.local → can use just service name within same namespace'},
    {q:'What is a low TTL useful for and what is the downside?', hint:'low TTL (30–60s): essential during failover/migration (changes propagate quickly) · useful: blue/green switch, incident response IP change · downside: more DNS queries → higher latency (cache miss = extra round trip) → more load on authoritative servers · strategy: lower TTL before change, raise after · minimum TTL in practice: 30–60s'},
    {q:'What is the difference between authoritative DNS and recursive DNS?', hint:'authoritative: has the actual records for a zone, answers definitively (Route53, Cloudflare DNS as provider) · recursive (resolver): on behalf of client, walks the DNS tree (root → TLD → authoritative) to resolve any name, caches results · client queries recursive resolver (ISP or 8.8.8.8) → it queries authoritative servers'},
  ],
  senior: [
    {q:'How do you use DNS for blue/green or canary deployments?', hint:'Route53 weighted routing: 90% to blue IP, 10% to green IP · canary: start at 1%, monitor errors, gradually shift · low TTL (30s) for fast rollback: change weights → old cache expires in 30s · failover routing: primary healthy check → if fails, Route53 routes to secondary automatically · latency routing: nearest region'},
    {q:'What is DNS-over-HTTPS (DoH) and what privacy problem does it solve?', hint:'standard DNS: plaintext UDP port 53 → ISP/network can see every domain you query · DoH: DNS queries over HTTPS (port 443) → encrypted, looks like normal HTTPS traffic · ISP cannot sniff DNS queries · privacy: prevents surveillance, tracking by DNS resolver · trade-off: centralises DNS to a few providers (Cloudflare 1.1.1.1, Google 8.8.8.8)'},
    {q:'A DNS change is not propagating. Walk through your debugging process.', hint:'1. check authoritative server directly: dig @ns1.example.com example.com → should show new value · 2. check TTL of old value that is cached · 3. check resolvers: dig @8.8.8.8 example.com (Google) vs @1.1.1.1 (Cloudflare) · 4. flush local cache: OS + app · 5. check if change was actually saved in registrar/Route53 · TTL is usually the cause'},
  ],
},

'load-balancing': {
  junior: [
    {q:'What is the difference between round-robin, least-connections, and IP-hash load balancing?', hint:'round-robin: rotate through backends in order · even distribution, ignores backend load · least-connections: route to backend with fewest active connections → better for variable request duration · IP-hash: hash client IP → always same backend = sticky sessions without cookies · use least-conn for variable latency requests'},
    {q:'What is the difference between layer 4 and layer 7 load balancing?', hint:'L4 (TCP/UDP): forwards TCP streams, no awareness of HTTP content · fast, simple, no TLS termination options · L7 (HTTP): reads request content → can route by path (/api → service-a, /static → CDN), headers, host · can: terminate TLS, rewrite headers, add auth · ALB is L7, NLB is L4 · L7 adds latency but vastly more flexible'},
    {q:'How does a load balancer detect that a backend is unhealthy?', hint:'health check: periodic HTTP GET /health every 30s → 200 = healthy · if N consecutive failures → mark unhealthy → stop routing traffic · ALB: 2 consecutive failures (default) · recovery: M consecutive successes → re-add · deep health check: test DB connectivity too, not just process alive'},
  ],
  middle: [
    {q:'What is sticky session (session affinity) and why can it be a problem?', hint:'LB sends all requests from same client to same backend (cookie or IP-based) · problem: one backend gets more load (uneven distribution) · if that backend dies: all its sessions lost · prevents true horizontal scaling (stateful) · fix: store sessions in Redis (stateless app) so any backend can serve any client · avoid sticky sessions'},
    {q:'What is the difference between a load balancer and a service mesh for east-west traffic?', hint:'load balancer (north-south): external → internal, gateway for public traffic, L7 routing, auth, rate limiting · service mesh (east-west): service → service inside cluster, sidecar-based, provides mTLS, retries, circuit breaking, tracing between all internal services · both can coexist: ALB for ingress, Istio for internal'},
    {q:'What is the difference between active-passive and active-active load balancing?', hint:'active-passive: one primary serves all traffic, passive is standby → primary fails → failover to passive · downtime during failover (seconds to minutes) · active-active: both serve traffic simultaneously → one fails → LB routes to other → zero downtime · complexity: data sync, split-brain · active-active is preferred for high availability'},
  ],
  senior: [
    {q:'How do you configure a load balancer for zero-downtime rolling deployments?', hint:'1. new backend registers with LB but not yet receiving traffic · 2. draining: LB stops sending new requests to old backend, waits for in-flight to finish (connection draining, 30s) · 3. deregister old backend · 4. new backend starts receiving · ECS rolling update: maxSurge=1 new task, minHealthy=100% → old task deregistered only after new is healthy'},
    {q:'What is consistent hashing and why do some load balancers use it instead of round-robin?', hint:'consistent hashing: hash(key) → virtual node on ring → assign to nearest server node · adding/removing a node: only k/n keys reassigned (not all) · use case: caching LB (route same user to same cache node = high cache hit rate) · round-robin: all keys reassigned on topology change → cold cache · used in: Redis Cluster, Cassandra, Memcached'},
    {q:'How do you handle a "thundering herd" when a backend recovers and the load balancer routes all traffic to it?', hint:'LB marks backend healthy → routes 100% of queued traffic instantly → backend overwhelmed again → unhealthy again · fix: slow start / warm-up: gradually ramp from 10% to 100% over 30–60s as backend proves stability · ALB: target group slow start mode · circuit breaker: don\'t route until backend passes N consecutive health checks · back-off on health check frequency during recovery'},
  ],
},

// ── Golang ────────────────────────────────────────────────────────────────────
'go-fundamentals': {
  junior: [
    {q:'What is an interface in Go? How does Go achieve polymorphism without inheritance?', hint:'interface = set of method signatures · implicit satisfaction: if type has the methods, it implements the interface (no "implements" keyword) · duck typing at compile time · polymorphism: accept interface, pass any type with those methods · zero coupling between interface and implementer'},
    {q:'What is the difference between a pointer receiver and a value receiver?', hint:'value receiver: copy of struct, can\'t modify original, safe for concurrent reads · pointer receiver: reference to struct, can modify it, must use for large structs · interface satisfied: pointer receiver method on *T doesn\'t satisfy interface for T (but value receiver does for both) · rule: be consistent per type'},
    {q:'What does defer do? Give a common use case.', hint:'defers function call until surrounding function returns (LIFO order if multiple) · runs even if panic occurs · common: defer file.Close(), defer mu.Unlock(), defer cancel() · ensures cleanup regardless of return path · defer arguments evaluated immediately, but function called later'},
  ],
  middle: [
    {q:'What is composition in Go and how does embedding differ from inheritance?', hint:'embedding: type A embeds type B → A gets all B\'s methods promoted · not inheritance: no virtual dispatch, no "is-a" relationship · can embed multiple types (pseudo-multiple inheritance without polymorphism) · embedding promotes methods; composition via field requires explicit delegation · prefer composition for flexibility'},
    {q:'What is the difference between a nil interface and a nil pointer inside an interface?', hint:'var err error = nil → interface is nil (both type and value are nil) · var p *MyError = nil; var err error = p → interface is not nil (has type *MyError, but value nil) → if err != nil = true · classic Go gotcha: returning typed nil from function returning error interface → caller\'s nil check passes!'},
    {q:'What is the blank identifier _ and when do you use it?', hint:'_ discards a value · uses: ignore unused return value (_, err := f()), ignore loop index (for _, v := range), compile-time interface check (var _ MyInterface = (*MyImpl)(nil)), import for side effects (import _ "lib")'},
  ],
  senior: [
    {q:'What are the design principles behind Go\'s simplicity? What do they trade off?', hint:'explicit error handling, no exceptions · no generics originally (added in 1.18) · no inheritance · small stdlib · fast compile times · trade-offs: verbose error handling, less expressive (pre-generics) · deliberate: easy to read, easy to onboard, tools can understand all code · "clear is better than clever"'},
    {q:'How do you design a Go package API that is easy to use and hard to misuse?', hint:'small interface surface (accept interfaces, return concrete types) · functional options pattern for optional config · zero value usable by default · types prevent misuse (type Password string, not string) · accept context.Context as first arg in all functions that may block · document: what, not how · example in _test files'},
    {q:'What is the internal package convention in Go and when do you use it?', hint:'package at path .../internal/... can only be imported by code in parent tree · prevents external packages from importing implementation details · use when: building a library with private helpers you don\'t want to expose as public API · enforced by the Go toolchain · example: mylib/internal/utils can be used by mylib but not by external consumers'},
  ],
},

'go-errors': {
  junior: [
    {q:'How does Go handle errors differently from exceptions in Java or Python?', hint:'Go: errors are values, returned as last return value · caller must check err != nil explicitly · no hidden control flow · exceptions: unwind call stack automatically, catch blocks · Go benefit: obvious error paths, no surprise panics · downside: verbose, can be ignored (but go vet/staticcheck flag unchecked errors)'},
    {q:'When is it appropriate to use panic in Go?', hint:'panic for programmer errors (bugs): index out of bounds, nil pointer dereference, impossible state · NOT for expected runtime errors (invalid input, network failure) → use error return · recover in HTTP middleware to turn panic into 500 response · rule: if caller can reasonably handle the error, return it; if not (programming bug), panic'},
    {q:'What is a sentinel error? Give an example from the standard library.', hint:'package-level var that can be checked by identity · var ErrNotFound = errors.New("not found") · examples: io.EOF, sql.ErrNoRows, os.ErrNotExist · check with errors.Is(err, io.EOF) (not ==, due to wrapping) · define in package, callers import and check · don\'t add context (wrap it at call site)'},
  ],
  middle: [
    {q:'What is the difference between errors.Is and errors.As?', hint:'errors.Is(err, target): checks if err matches target anywhere in the chain (unwraps) · used for sentinel errors: errors.Is(err, sql.ErrNoRows) · errors.As(err, &target): checks if any error in chain matches target type, assigns to target · used for typed errors: errors.As(err, &myErr) then access myErr.Field · both handle wrapped error chains'},
    {q:'How do you wrap an error in Go and why would you do it?', hint:'wrapping adds context to an error: fmt.Errorf("saving user %d: %w", id, err) · %w = wrap (preserve original for errors.Is/As unwrapping) · adds: what operation failed, which entity involved · caller sees full context without losing ability to check for specific errors · chain: "http request: saving user 42: connection refused"'},
    {q:'What does fmt.Errorf with %w do?', hint:'fmt.Errorf("...: %w", err) creates a new error wrapping err · wrapped error accessible via errors.Is/errors.As · vs %v: %v formats error message but doesn\'t wrap → errors.Is won\'t find original · %w = wrap (Go 1.13+) · enables: rich error messages AND programmatic error type checking'},
  ],
  senior: [
    {q:'How do you design an error hierarchy for a package that will be consumed by external callers?', hint:'define typed errors for callers that need to handle programmatically: type NotFoundError struct{ID string} · sentinel errors for common checks: var ErrPermission = errors.New("permission denied") · unexported error types for internals · document which errors callers should check · avoid: returning raw os/net errors (leaks internal details)'},
    {q:'What is the difference between an error that should be retried vs one that should not?', hint:'retryable: transient (network timeout, rate limit 429, DB connection error, temporary unavailability) · not retryable: permanent (400 Bad Request, 404 Not Found, 422 Validation error, auth failure) · encode in error type: type RetryableError struct{...} · caller: errors.As(err, &retryable) → retry with backoff · never retry on logic errors'},
    {q:'How do you handle errors from goroutines that are not in the same call stack?', hint:'goroutine errors can\'t propagate up naturally · channel: send err to chan error → caller receives · errgroup.Group: g.Go(func() error {...}) → g.Wait() returns first non-nil error, cancels context for others · never: ignore error from goroutine, or log and continue silently · always have a way to surface goroutine errors to the caller'},
  ],
},

'go-concurrency': {
  junior: [
    {q:'What is a goroutine and how does it differ from an OS thread?', hint:'goroutine: 2KB initial stack (grows dynamically), scheduled by Go runtime (M:N scheduler), millions possible · OS thread: ~1MB stack, kernel scheduled, thousands max · go f() starts goroutine · GOMAXPROCS = OS threads used · goroutine switch = faster (no syscall needed)'},
    {q:'What is the difference between a buffered and an unbuffered channel?', hint:'unbuffered: ch := make(chan T) → send blocks until receiver ready (synchronous) · buffered: ch := make(chan T, N) → send blocks only when buffer full · unbuffered = synchronous handoff guarantee · buffered = async up to N items · wrong buffer size = harder to reason about backpressure'},
    {q:'How do you detect a data race in Go?', hint:'go test -race ./... or go run -race main.go · instruments all memory accesses · reports: two goroutines accessing same location, at least one write, no sync · reports: file:line of both accesses · always run -race in CI · ~2-20× overhead (test only, not production)'},
  ],
  middle: [
    {q:'What does the select statement do? Give an example with a timeout.', hint:'select: wait on multiple channel operations, first ready wins · select { case v := <-ch: ... case <-ctx.Done(): return ctx.Err() case <-time.After(5*time.Second): return ErrTimeout } · default case: non-blocking select · use for: timeout, cancellation, fan-in, non-blocking send'},
    {q:'What is sync.WaitGroup used for?', hint:'wg.Add(N) before starting N goroutines → each goroutine calls wg.Done() on exit → wg.Wait() blocks until count reaches 0 · use: launch N workers, wait for all to complete · common mistake: wg.Add inside goroutine (race condition) · always Add before go statement · errgroup is a better alternative (handles errors)'},
    {q:'What is a goroutine leak and how do you prevent one?', hint:'goroutine blocks forever: waiting on channel that\'s never sent to, or lock never released · never exits → accumulates → OOM · prevent: always pass context and select on ctx.Done(), ensure all goroutine exit paths exist, close channels when done · detect: runtime.NumGoroutine() growing, pprof goroutine profile, goleak in tests'},
  ],
  senior: [
    {q:'When should you use channels vs mutexes? What guides the choice?', hint:'channels: transferring ownership, signalling events, pipelines, goroutine coordination ("communicate to share") · mutex: protecting shared data structure accessed by multiple goroutines ("share to communicate") · channels create goroutine dependencies (harder to reason about), mutexes are simpler for shared state · rule: start with mutex, use channels for coordination'},
    {q:'How do you design a worker pool with graceful shutdown in Go?', hint:'jobs := make(chan Job, bufSize) · N workers: for range jobs { process } · shutdown: close(jobs) → range terminates when empty → workers exit · context: worker selects on ctx.Done() to stop picking new jobs · errgroup: collect errors from workers · wg.Wait() before returning to ensure all workers drained'},
    {q:'What is the singleflight pattern and when is it the right tool?', hint:'golang.org/x/sync/singleflight · Group.Do(key, fn): if concurrent calls with same key → only one fn runs, rest wait and share result · right tool: cache miss stampede (expensive DB call, multiple concurrent misses for same key) · vs mutex: mutex serialises all, singleflight deduplicates concurrent identical requests → better UX for waiters'},
  ],
},

'go-testing': {
  junior: [
    {q:'What is the structure of a table-driven test in Go?', hint:'tests := []struct{name, input string; want int}{{...}} · for _, tc := range tests { t.Run(tc.name, func(t *testing.T) { got := f(tc.input); assert.Equal(t, tc.want, got) }) } · t.Run enables naming, subtests runnable individually · add new cases without new functions'},
    {q:'What does t.Parallel() do and why would you use it?', hint:'call t.Parallel() at start of test → test runs concurrently with other parallel tests · speeds up test suite with independent tests · don\'t call on tests that share mutable state · in subtests: each t.Run + t.Parallel() runs all sub-tests in parallel · common pitfall: loop variable capture (use tc := tc before goroutine)'},
    {q:'What is the difference between testify/assert and testify/require?', hint:'assert: on failure, marks test as failed but continues execution (t.Errorf) · require: on failure, stops test immediately (t.Fatalf) · use require when: subsequent assertions would panic or be meaningless if this one fails (e.g. require.NoError on DB setup, then assert on result) · require for preconditions, assert for outcomes'},
  ],
  middle: [
    {q:'How do you write a benchmark in Go? What is the b.N loop?', hint:'func BenchmarkName(b *testing.B) { for i := 0; i < b.N; i++ { result = f() } } · b.N auto-sized by runner for stable timing · b.ReportAllocs() shows allocations per op · prevent DCE: var sink T; sink = result · run: go test -bench=BenchmarkName -benchmem -benchtime=5s'},
    {q:'How do you test code that makes HTTP calls without calling real external services?', hint:'httptest.NewServer(handler) or httptest.NewRecorder() · NewServer: starts real HTTP server on localhost → inject URL into client · use in tests that call stripe/twilio APIs: replace base URL with httptest.Server URL · handler returns canned response → deterministic, no network, no cost · defer server.Close()'},
    {q:'What is httptest.Server and how does it help test HTTP handlers?', hint:'httptest.NewServer(yourHandler) → returns *httptest.Server with server.URL · makes real HTTP calls to your handler without network · or: httptest.NewRecorder() → ResponseRecorder captures what handler writes → inspect StatusCode, Body directly · latter is faster (no TCP), former more realistic'},
  ],
  senior: [
    {q:'How do you use Testcontainers to run integration tests against a real PostgreSQL database?', hint:'testcontainers-go: testcontainers.RunContainer(ctx, "postgres:15", ...) → real Docker container · get connection string from container · run migrations against it · test against real Postgres with real SQL · defer container.Terminate(ctx) · each test gets clean DB (or use BeforeEach truncation) · no more "but prod uses postgres, not sqlite"'},
    {q:'How do you measure and track test coverage in CI without making it a vanity metric?', hint:'go test -coverprofile=coverage.out ./... → go tool cover -html=coverage.out · don\'t chase 100%: focus on business logic coverage, not trivial getters · track per-package: which packages have < 70%? · set floor (block merge if coverage drops) · investigate: what is untested? Is it important? · mutation testing (gremlins) validates test quality'},
    {q:'What is fuzz testing in Go 1.18+ and what class of bugs does it find?', hint:'func FuzzFoo(f *testing.F) { f.Add("seed") · f.Fuzz(func(t *testing.T, input string) { ... }) } · go test -fuzz=FuzzFoo · generates random inputs, finds: panics, wrong output, crashes · great for: parsers, decoders, serialisers, crypto code · found real bugs in stdlib JSON, compression · corpus stored in testdata/fuzz/'},
  ],
},

'go-web': {
  junior: [
    {q:'What is middleware in Gin and how do you write one?', hint:'func MyMiddleware() gin.HandlerFunc { return func(c *gin.Context) { // before handler; c.Next(); // after handler } } · r.Use(MyMiddleware()) applies globally · r.Group("/api").Use(AuthMiddleware()) applies to group · use for: auth, logging, request ID, recovery, CORS'},
    {q:'What is gin.Context and what information does it carry?', hint:'wraps http.Request + http.ResponseWriter · carries: URL params (c.Param), query (c.Query), body binding, response writing (c.JSON) · request-scoped key-value store: c.Set("userID", 42), c.Get("userID") · used to pass data between middlewares and handlers'},
    {q:'How do you group routes in Gin?', hint:'api := r.Group("/api/v1") · api.Use(AuthMiddleware()) → applies to all routes in group · api.GET("/users", ...) · api.POST("/users", ...) · nested groups: admin := api.Group("/admin") · use for: versioning, auth boundaries, consistent prefixes'},
  ],
  middle: [
    {q:'What is the difference between ShouldBindJSON and BindJSON in Gin?', hint:'BindJSON: on error → calls c.AbortWithError(400, err) and writes response automatically · ShouldBindJSON: on error → returns error, no auto-response → handler decides how to respond · prefer ShouldBindJSON: more control, consistent error format, can log before responding · use with c.ShouldBindJSON(&input) then return custom error response'},
    {q:'How do you handle graceful shutdown of an HTTP server in Go?', hint:'srv := &http.Server{...} · go srv.ListenAndServe() · wait for SIGTERM/SIGINT: signal.NotifyContext · ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second) · srv.Shutdown(ctx) → stops accepting new requests, waits for in-flight to complete · logs "shutting down gracefully"'},
    {q:'How do you propagate a request-scoped logger or trace ID through a Gin handler chain?', hint:'middleware: traceID := uuid.New().String() → c.Set("trace_id", traceID) → add to response header · handler: traceID := c.GetString("trace_id") · or: middleware injects into context.Context → c.Request = c.Request.WithContext(ctx) → handlers use ctx · structured logger with trace_id field injected via middleware'},
  ],
  senior: [
    {q:'How do you choose between Gin, Chi, and Echo for a new Go service?', hint:'Gin: most popular, fast, batteries-included (binding, validation, rendering) · Chi: stdlib-compatible (http.Handler), minimal, composable, easy to test without gin-specific types · Echo: middleware-rich, good defaults · for testability: Chi/stdlib (no vendor lock-in in handler signatures) · for features + speed: Gin · pick based on team familiarity'},
    {q:'How do you implement structured error responses consistently across all handlers without repeating code?', hint:'define: type APIError struct{Code string; Message string; StatusCode int} · helper: func RespondError(c *gin.Context, err *APIError) · middleware: global panic recovery → convert to APIError → RespondError · custom error type → errors.As in middleware → structured response · never let raw Go errors reach the client'},
    {q:'What does it mean to design a Go HTTP server that is ready for production on day one?', hint:'ReadTimeout, WriteTimeout, IdleTimeout set (prevent slow-loris) · /health + /ready endpoints · structured logging middleware with trace_id · graceful shutdown (SIGTERM) · metrics middleware (Prometheus) · recovery middleware (no panic = 500 crash) · TLS config if not behind proxy · request size limit'},
  ],
},

'go-tooling': {
  junior: [
    {q:'What is go mod tidy and when do you run it?', hint:'removes unused dependencies from go.mod + go.sum · adds missing direct/indirect dependencies · run: after adding/removing imports, before committing · CI should verify go.mod and go.sum are tidy (go mod tidy && git diff --exit-code) · prevents "import not found" after go.mod drift'},
    {q:'What does go.sum contain and why should it be committed?', hint:'go.sum: expected cryptographic hash (SHA-256) of every module version + go.mod · on download: actual hash checked against go.sum → mismatch = tampered module = build fails · commit go.sum: reproducible builds, supply chain integrity · different from lockfile: go.sum proves content, go.mod pins version'},
    {q:'What does go vet check?', hint:'static analysis for correctness bugs: printf format mismatches (wrong verb), unreachable code, incorrect mutex copy, missing error checks, struct tag syntax errors · not style (that\'s golangci-lint) · run: go vet ./... · fast, zero config · should be a required CI step alongside go build'},
  ],
  middle: [
    {q:'How do you run linting in a Go project with golangci-lint?', hint:'golangci-lint run ./... → runs 50+ linters in one pass · configure: .golangci.yml, enable specific linters, exclude patterns · fast: uses caching · recommended linters: errcheck, staticcheck, govet, revive, gosec, unused · CI: golangci-lint run --timeout=5m → fails on any finding'},
    {q:'What are build tags and how do you use them?', hint:'//go:build tag at top of file (before package clause) · file only compiled when tag is present · uses: go test -tags integration (integration tests), go build -tags=nativejson (optional implementations), platform-specific: //go:build linux · also: //go:build !integration to exclude from default build'},
    {q:'What does govulncheck do and how does it differ from a generic dependency scanner?', hint:'generic scanner: flags all CVEs in module graph even if your code never calls the vulnerable function · govulncheck: traces actual call graph → only flags CVEs in functions your binary actually executes → near-zero false positives · govulncheck ./... · critical for: deciding whether a CVE in a dependency actually affects your binary'},
  ],
  senior: [
    {q:'How do you set up a Go workspace (go.work) for multi-module development?', hint:'go work init ./module-a ./module-b · go.work: use directives point to local modules · enables: work on two modules simultaneously without replace directives in go.mod · workspace-level go.sum · don\'t commit go.work to shared repos (developer convenience only) · use case: developing a library and consumer simultaneously'},
    {q:'What is a Makefile in a Go project and what targets should it have?', hint:'common targets: make build (go build -o bin/app), make test (go test -race -cover ./...), make lint (golangci-lint run), make tidy (go mod tidy), make vuln (govulncheck), make run (local dev), make migrate (DB migrations) · standardises commands across team · CI calls same targets as developers'},
    {q:'How do you configure golangci-lint for a team so it enforces consistent standards without false positives?', hint:'.golangci.yml: enable linters explicitly (not enable-all), set per-linter options, add nolint comments only for legitimate exceptions (with reason), exclude patterns for generated code · team review of config in same PR as new lint failures · start with few linters, add more incrementally to avoid overwhelming PRs · version-pin golangci-lint in CI'},
  ],
},

// ── Python ────────────────────────────────────────────────────────────────────
'py-fundamentals': {
  junior: [
    {q:'What is a generator in Python? How does it differ from a list?', hint:'generator: function with yield → returns iterator, produces values lazily (one at a time) · list: all values in memory at once · generator: O(1) memory, list: O(N) · use for: large sequences, infinite sequences, pipeline processing · gen = (x*2 for x in range(10^9)) vs [x*2 for x in range(10^9)]'},
    {q:'What is a context manager? How do you implement one?', hint:'with statement: calls __enter__ on entry, __exit__ on exit (even if exception) · implement: class with __enter__/__exit__ methods · or: @contextlib.contextmanager + yield · use for: resource cleanup (file, DB connection, lock) · with open("f") as f: → file closed even if exception'},
    {q:'What is the difference between *args and **kwargs?', hint:'*args: variadic positional arguments → tuple inside function · **kwargs: variadic keyword arguments → dict inside function · def f(*args, **kwargs) accepts anything · useful for: wrappers, decorators, pass-through functions · order: (positional, *args, keyword-only, **kwargs)'},
  ],
  middle: [
    {q:'What is a decorator in Python? How do you write one that wraps a function?', hint:'def my_decorator(func): def wrapper(*args, **kwargs): # before; result = func(*args, **kwargs); # after; return result; return wrapper · @my_decorator · use functools.wraps(func) on wrapper to preserve __name__, __doc__ · use for: logging, auth, retry, timing, caching (@functools.lru_cache)'},
    {q:'What is the GIL (Global Interpreter Lock)? What are its practical implications?', hint:'GIL: mutex that allows only one Python thread to execute bytecode at a time · consequence: threads don\'t achieve true CPU parallelism in CPython · I/O-bound (network, disk): threads still useful (GIL released during I/O waits) · CPU-bound: use multiprocessing (separate processes, each with own GIL) · Python 3.12+: GIL is being made optional'},
    {q:'What is the difference between a list comprehension and a generator expression?', hint:'list comp: [x*2 for x in range(N)] → evaluates all at once, O(N) memory · generator expr: (x*2 for x in range(N)) → lazy, O(1) memory · generator is iterable but not indexable (no gen[0]) · use generator when: passing to sum(), for loop, max(), or don\'t need all values at once'},
  ],
  senior: [
    {q:'How do you design a Python package for internal library reuse?', hint:'src layout: src/mypackage/__init__.py · pyproject.toml with hatchling/setuptools · private PyPI (Artifactory, AWS CodeArtifact) · semantic versioning · type stubs (py.typed marker) for mypy support · tests outside src/ · internal consumers: pip install mypackage==1.2.3 from private registry'},
    {q:'What is the descriptor protocol in Python? When would you implement __get__?', hint:'descriptor: class with __get__, __set__, or __delete__ methods · used when the class is used as a class attribute · __get__(self, obj, objtype) called on attribute access · use cases: lazy properties, type-validated attributes, Django ORM fields · property is a descriptor · implement when you need reusable attribute behaviour across multiple classes'},
    {q:'What is __slots__ and when does it provide a meaningful performance benefit?', hint:'__slots__ = ["x", "y"] replaces per-instance __dict__ with fixed-size C array · benefits: ~40–50% less memory per instance, faster attribute access · use when: millions of small instances (Points, records, DTOs) · downside: can\'t add new attributes dynamically, no __dict__, complicates multiple inheritance · measure first: only worth it at scale'},
  ],
},

'py-async': {
  junior: [
    {q:'What is the event loop in asyncio? What is a coroutine?', hint:'event loop: single-threaded loop that runs coroutines and I/O callbacks · coroutine: function defined with async def → returns coroutine object, not a result · must await it to run · asyncio.run(main()) starts the loop · only one thing runs at a time (cooperative multitasking: yields at await points)'},
    {q:'What does await do? When must you use it?', hint:'await suspends current coroutine, gives control back to event loop until awaitable completes · must use when: calling any async function, waiting for I/O (network, DB) · await only valid inside async def · awaitable = coroutine, Task, Future · forgetting await = you get a coroutine object, not its result (silent bug)'},
    {q:'Why should you never call time.sleep() inside an async function?', hint:'time.sleep() blocks the OS thread → event loop is blocked → all other coroutines frozen for duration · use: await asyncio.sleep(N) → yields to event loop, other coroutines run while waiting · same for: blocking file I/O, CPU-intensive code, any synchronous blocking call inside async function'},
  ],
  middle: [
    {q:'What does asyncio.gather do? What happens if one task raises?', hint:'asyncio.gather(*coros) runs all concurrently, returns list of results in order · one raises: default: gather cancels others and re-raises first exception · return_exceptions=True: exceptions returned as results instead of raised → handle individually · use for: fan-out to multiple I/O operations simultaneously'},
    {q:'What is the difference between a coroutine and a thread?', hint:'thread: OS-scheduled, can run on different CPU core, preemptive switching, heavier (~1MB stack) · coroutine: cooperative, switches only at await, single OS thread for all coroutines, ~KB overhead · threads = true parallelism but complex with shared state · coroutines = simpler, no locking needed, but CPU-bound blocks all · I/O-bound: coroutines win'},
    {q:'How does FastAPI handle async vs sync route handlers?', hint:'async def handler(): runs in event loop directly → good for async I/O (httpx, asyncpg, aioredis) · def handler() (sync): run in threadpool via run_in_executor → doesn\'t block event loop · never call sync DB (psycopg2) from async handler directly → blocks event loop → use threadpool or async driver · FastAPI handles this automatically'},
  ],
  senior: [
    {q:'What is asyncio.TaskGroup (Python 3.11+) and how does it improve error handling over gather?', hint:'async with asyncio.TaskGroup() as tg: tg.create_task(f()) → all tasks cancelled if any raises · structured: tasks cannot outlive the with block · vs gather: gather with return_exceptions=True ignores errors by default; TaskGroup fails fast and cleans up · aligns with structured concurrency principle · trio nursery equivalent'},
    {q:'How do you run CPU-bound work from an async function without blocking the event loop?', hint:'await loop.run_in_executor(None, sync_function, arg) → runs in thread pool, returns awaitable · None = default ThreadPoolExecutor · for CPU: ProcessPoolExecutor (separate processes, bypass GIL) → await loop.run_in_executor(process_pool, fn, arg) · never: call synchronous CPU work directly in async function'},
    {q:'What is structured concurrency and why does it matter for reliability?', hint:'tasks cannot outlive their scope (parent waits for all children) · cancellation propagates to all children automatically · no orphaned tasks → no goroutine/task leaks · Python: asyncio.TaskGroup (3.11+), Trio nurseries · unstructured: asyncio.create_task() → task runs independently, easy to leak · structured = task lifetimes are predictable and bounded'},
  ],
},

'py-testing': {
  junior: [
    {q:'What is a pytest fixture and how does scope affect it?', hint:'fixture: @pytest.fixture function that provides test data/resources · scope: function (default, fresh per test) · class (shared in class) · module (shared in .py file) · session (shared across all tests, one setup) · larger scope = faster but less isolation · use session scope for expensive setup (DB, containers)'},
    {q:'What is conftest.py used for?', hint:'pytest auto-discovers conftest.py in test directories · defines shared fixtures available to all tests in same directory and below · no import needed · also: pytest plugins, hooks, custom marks · multiple conftest.py: root + subdirectory · session-scoped fixtures (DB connection) belong in root conftest.py'},
    {q:'How do you parametrize a test in pytest?', hint:'@pytest.mark.parametrize("input,expected", [("a", 1), ("b", 2)]) def test_f(input, expected): assert f(input) == expected · each tuple = separate test case with its own name · can parametrize multiple args · or: parametrize fixture for reuse across multiple tests · IDs shown in output'},
  ],
  middle: [
    {q:'What is the difference between unittest.mock.patch and pytest-mock?', hint:'unittest.mock.patch: context manager or decorator, verbose setup · pytest-mock: provides mocker fixture (wraps unittest.mock) → mocker.patch("module.func") → auto-reset after test (no cleanup needed) · cleaner syntax, better pytest integration, automatic teardown · use mocker.spy() to wrap without replacing (count calls but still call real function)'},
    {q:'How do you test a FastAPI endpoint without starting a real server?', hint:'from fastapi.testclient import TestClient; client = TestClient(app) · client.get("/users/1") → returns Response object · no real network, in-process → fast · test with real DB (override dependency) or mock: app.dependency_overrides[get_db] = lambda: mock_db · for async: use httpx AsyncClient with ASGITransport'},
    {q:'What is the factory-boy library and what testing problem does it solve?', hint:'creates test objects with sensible defaults, easy customisation · factory_boy.Factory or DjangoModelFactory · UserFactory() → User(name="John", email="john@example.com") · customise: UserFactory(email="custom@test.com") · solves: verbose test setup, DRY object creation · BatchFactory: create 100 users in one line · integrates with SQLAlchemy, Django ORM'},
  ],
  senior: [
    {q:'How do you structure a Python test suite for a large application with unit, integration, and e2e tests?', hint:'tests/unit/ (no I/O, fast) · tests/integration/ (real DB via Testcontainers/pytest-docker) · tests/e2e/ (real running app, HTTP calls) · pytest.ini marks: @pytest.mark.integration · run: pytest -m "not integration" (fast CI) vs pytest -m integration (slower) · conftest.py per layer for fixtures · separate CI jobs by layer'},
    {q:'What is hypothesis and what class of bugs does it find?', hint:'property-based testing: @given(st.text()) def test_encode_decode(s): assert decode(encode(s)) == s · hypothesis generates hundreds of random inputs → finds edge cases you wouldn\'t think of · finds: off-by-one, encoding/decoding bugs, integer overflow, unexpected empty/unicode inputs · shrinks failing case to minimal reproducer · runs saved examples on next test run'},
    {q:'How do you use pytest-asyncio for testing async code?', hint:'@pytest.mark.asyncio async def test_something(): result = await async_fn() · or asyncio_mode = "auto" in pytest.ini (no marker needed) · async fixtures: @pytest_asyncio.fixture async def client(): ... · use with AsyncClient for FastAPI: async with AsyncClient(app=app, base_url="http://test") as client: · avoid mixing sync and async in same test'},
  ],
},

'py-types': {
  junior: [
    {q:'What is the difference between type hints and runtime type enforcement in Python?', hint:'type hints (def f(x: int) -> str): documentation for tools, ignored at runtime by CPython · mypy/pyright: static analysis tool that checks hints before runtime · Pydantic: runtime validation (actually raises at runtime if wrong type) · hints = static, Pydantic = dynamic · both useful, different purposes'},
    {q:'What does mypy check that the Python interpreter does not?', hint:'type incompatibilities: passing str where int expected · missing attributes: accessing .foo on type that doesn\'t have it · unreachable code · None not handled (Optional[X] used without check) · wrong number of arguments · wrong return type · all checked without running code → catches bugs at dev time'},
    {q:'What is Pydantic used for?', hint:'data validation and serialisation with Python type hints · BaseModel: parse + validate dict/JSON into typed object at runtime · raises ValidationError with field-level errors · .model_dump() → dict · .model_validate(json_str) → model · FastAPI uses it for request/response bodies · V2: 5-50× faster than V1 (Rust core)'},
  ],
  middle: [
    {q:'What is the difference between Pydantic and dataclasses?', hint:'dataclass: lightweight struct, type hints for IDE/static analysis only (no runtime validation) · Pydantic BaseModel: runtime type coercion + validation + serialisation · Pydantic heavier but much richer · @dataclass: good for internal data structures · Pydantic BaseModel: good for API request/response, config, external data · pydantic.dataclasses: bridge (adds validation to @dataclass syntax)'},
    {q:'What does TypeVar enable in Python type hints?', hint:'T = TypeVar("T") · def first(lst: list[T]) -> T: returns same type as input · generic function/class: works for any type while preserving type information · without TypeVar: -> Any (loses type info) · bound: T = TypeVar("T", bound=int) restricts to int subclasses · contravariant/covariant for generic classes'},
    {q:'What is Literal used for? Give an example.', hint:'constrains to specific values: status: Literal["active", "inactive"] · mypy errors if other values passed · better than str for constrained fields · direction: Literal["asc", "desc"] · combine: Status = Literal["pending"] | Literal["done"] = Literal["pending", "done"] · use over Enum when external API uses string values'},
  ],
  senior: [
    {q:'How do you adopt mypy incrementally in a large untyped codebase?', hint:'start with mypy --ignore-missing-imports --no-strict-optional · add # type: ignore on unavoidable errors initially · enable per-module: [mypy-mypackage.utils] strict = true · progressively: --disallow-untyped-defs, --strict-optional, --strict · avoid big-bang typing: one module at a time · use MonkeyType or pytype to auto-generate stubs as starting point'},
    {q:'What is TypedDict and when is it preferable to a Pydantic model?', hint:'TypedDict: statically typed dict without runtime overhead · class UserDict(TypedDict): name: str; age: int · just a type hint, no runtime class · mypy checks key access · use when: working with JSON APIs where dict structure is fixed, no validation needed, no serialisation needed · Pydantic if you need: validation, coercion, .model_dump(), FastAPI integration'},
    {q:'What is a Protocol in Python\'s type system and when do you use it instead of an ABC?', hint:'Protocol: structural subtyping (duck typing, statically checked) · class Drawable(Protocol): def draw(self) -> None: ... → any class with draw() method satisfies it without inheriting · ABC: nominal subtyping (must explicitly inherit) · Protocol = no coupling between interface and implementer (like Go interfaces) · use Protocol for: library interfaces, don\'t want to force inheritance on users'},
  ],
},

'py-performance': {
  junior: [
    {q:'What is cProfile and how do you use it to find a bottleneck?', hint:'python -m cProfile -s cumulative myscript.py → sorted by cumulative time → top functions are bottlenecks · or: cProfile.run("main()") in code · snakeviz for visual flame graph · look for: high cumtime (total time in function + children) · ncalls × per-call time = total time for that function'},
    {q:'Why is Python slow for CPU-bound workloads?', hint:'GIL: only one thread executes Python bytecode at a time → threads don\'t use multiple cores for CPU work · interpreter overhead: dynamic typing, object boxing, interpreted bytecode vs compiled machine code · ~10-100× slower than C/Go for tight loops · fix: numpy (C under the hood), multiprocessing (bypass GIL), PyPy (JIT), or Cython/C extensions'},
    {q:'What is the difference between a list and a numpy array in terms of performance?', hint:'list: Python objects with type info per element, stored as pointers → cache unfriendly, slow for math · numpy array: contiguous block of typed C data (float64) → cache-friendly, SIMD operations, vectorised operations in C · a + b on numpy arrays: C loop, no Python per-element overhead · 100× faster for numerical operations · requires homogeneous dtype'},
  ],
  middle: [
    {q:'What is NumPy vectorisation and why is it faster than a Python for loop?', hint:'vectorisation: express operation on entire array at once (a * 2) instead of loop · numpy executes in C with BLAS/LAPACK · eliminates Python interpreter overhead per element · SIMD: CPU operates on 4-8 floats per instruction · ufuncs: pre-compiled C functions operating on arrays · result = np.dot(a, b) vs Python nested loop → 100-1000× faster'},
    {q:'What is the difference between multiprocessing and threading for CPU-bound vs I/O-bound tasks?', hint:'threading: shares memory, GIL limits CPU parallelism · good for I/O-bound (network, disk) · multiprocessing: separate processes, separate GIL · true CPU parallelism · good for CPU-bound · overhead: IPC (pickle serialization) · asyncio: best for high-concurrency I/O · rule: CPU-bound → multiprocessing, I/O-bound → threading or asyncio'},
    {q:'What is a memory view in Python and when is it useful?', hint:'memoryview(obj): access internal buffer of bytes/array without copying · slice a large bytes object → no copy, just different view of same memory · use for: processing large binary data (images, network packets), zero-copy slicing, interfacing with C extensions · memoryview(large_bytes)[start:end] → view, not copy → O(1) vs O(N) copy'},
  ],
  senior: [
    {q:'How do you profile a FastAPI application under production-like load?', hint:'pyinstrument or py-spy: low-overhead profiler for production-like tests · load test with locust/k6 → simultaneously profile with py-spy attach PID · FastAPI: add pyinstrument middleware (profile per request, toggle via header) · look for: event loop blocking, sync calls in async handlers, N+1 ORM queries, JSON serialisation overhead'},
    {q:'When does it make sense to use Cython or write a C extension?', hint:'worth it when: profiling confirms Python code is the bottleneck (after numpy, vectorisation) · tight inner loop (numerical, parsing, crypto) called millions of times · Cython: annotate Python with types → C compilation → 10-100× speedup · ctypes/cffi: wrap existing C library · pybind11: C++ bindings · never optimise untested code paths'},
    {q:'How do you reduce memory usage in a Python service that processes large datasets?', hint:'generators instead of lists (lazy evaluation) · streaming: read/process/write in chunks instead of loading all · __slots__ for small objects (millions of instances) · numpy for numerical arrays (typed, contiguous) · del large objects and trigger gc.collect() for one-off processing · memory_profiler: find which line allocates most · consider: out-of-core processing (dask, polars)'},
  ],
},

}; // end INTERVIEWS
