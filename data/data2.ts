import type { Category } from '../lib/types'
// Categories 5–8: Security · Messaging · Observability · DevOps
export const CATS_2: Category[] = [
// ─────────────────────────────── 05 SECURITY ─────────────────────────────────
{id:'security',icon:'🛡️',title:'Security',skills:[
{id:'owasp',name:'OWASP Top 10',desc:'The 10 most critical web application security risks — the baseline every backend engineer must know by heart.',
insight:'Security is not a feature you add at the end — it is a set of habits you apply from the first line of code. The OWASP Top 10 is not a checklist; it is a catalogue of the most expensive mistakes in the industry, described so you can avoid repeating them.',
levels:['junior','middle','senior'],
junior:[
'<strong>A03 Injection: parameterised queries, always.</strong> <code>db.Query("SELECT * FROM users WHERE id = ?", id)</code> — the database treats the value as data. <code>fmt.Sprintf("WHERE id = %s", id)</code> treats it as code. This distinction is the entirety of SQL injection prevention.',
'<strong>A02 Cryptographic Failures: hash passwords with bcrypt or argon2.</strong> MD5 and SHA-256 are fast by design — that makes them terrible for passwords. bcrypt is slow by design. A leaked bcrypt hash database is not immediately exploitable.',
'<strong>A07 Authentication Failures: expire sessions and tokens actively.</strong> Log out means delete the session from Redis — not just clear the cookie. An expired cookie with a live session is still a valid session.',
'<strong>Never commit secrets to source control.</strong> Use environment variables. Rotate immediately if a secret is accidentally committed — assume it was scraped within minutes.',
],
middle:[
'<strong>A01 Broken Access Control: authorise every resource access, not just the list endpoint.</strong> A user who can list orders via <code>GET /orders</code> should not automatically be able to access <code>GET /orders/other-user-order-id</code>. Check ownership on every read and write.',
'<strong>A05 Security Misconfiguration: production != development.</strong> Disable debug endpoints, verbose error messages, and default credentials in production. Enable security headers. Audit what is exposed before launch.',
'<strong>A08 Software and Data Integrity Failures: scan dependencies.</strong> Your dependencies\' CVEs are your CVEs. Automate scanning with Dependabot or Snyk. Define a CVE SLA: critical = patch within 24 hours.',
'<strong>A10 SSRF: validate and allowlist outbound URLs.</strong> An endpoint that fetches a URL provided by the user can be used to reach internal services: <code>http://169.254.169.254/latest/meta-data/</code> reaches AWS instance metadata. Allowlist the domains you expect.',
],
senior:[
'<strong>Threat modelling before building, not after.</strong> STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, DoS, Elevation of Privilege) applied to a new feature design catches architecture-level vulnerabilities before they are written into code.',
'<strong>Defence in depth: no single control failure should compromise the system.</strong> Input validation + parameterised queries + WAF is three layers for injection. One bypassed layer does not equal exploitation. Design security in depth, not in series.',
],
bestPractices:[
{type:'do',   text:'<strong>Use parameterised queries everywhere.</strong> No exceptions. No "this input is safe". The rule has no edge cases.'},
{type:'dont', text:'<strong>Do not display stack traces or internal errors to clients.</strong> They map your internal systems for attackers. Log internally; return a generic error ID externally.'},
{type:'warn', text:'<strong>Rate limit authentication endpoints aggressively.</strong> Brute-force attacks against login and password-reset endpoints are constant. 5 attempts per IP per minute is a reasonable default.'},
],
examples:[
{title:'Parameterised query vs injection — Go',lang:'go',code:`<span class="cmt">// VULNERABLE — never do this</span>
query := fmt.Sprintf(<span class="str">"SELECT * FROM users WHERE email = '%s'"</span>, email)
<span class="cmt">// Attacker sends: email = ' OR '1'='1</span>
<span class="cmt">// Result: returns all users</span>

<span class="cmt">// SAFE — parameterised query</span>
row := db.QueryRowContext(ctx,
    <span class="str">"SELECT id, email, name FROM users WHERE email = $1"</span>,
    email, <span class="cmt">// treated as data, not SQL code</span>
)
<span class="kw">var</span> u User
err := row.Scan(&u.ID, &u.Email, &u.Name)`,note:'$1 is a placeholder at the protocol level. The database receives the SQL and the value separately — the value is never interpreted as SQL regardless of its content.'},
]},

{id:'input-validation',name:'Input Validation & Sanitisation',desc:'Trust no data from outside the system boundary — validate type, shape, range, and intent before it touches business logic.',
insight:'The application boundary is the only place you control what enters the system. Once data passes the boundary unvalidated, it can reach a database query, a shell command, an HTML template, or an XML parser — each with its own injection class waiting for it.',
levels:['junior','middle','senior'],
junior:[
'<strong>Validate at the boundary, not deep in business logic.</strong> A handler that accepts the raw request body and passes it directly to a repository is one field renaming away from a mass assignment vulnerability.',
'<strong>Allowlist expected values; do not blocklist bad ones.</strong> Blocking <code><script></code> is a blocklist. Allowing only alphanumeric characters is an allowlist. Blocklists always have gaps; allowlists express intent.',
'<strong>Validate length, format, and range — not just type.</strong> <code>age int</code> accepts -9999 and 99999. <code>age int in [0, 150]</code> is a meaningful constraint. Type checks alone are not validation.',
],
middle:[
'<strong>Context-specific encoding prevents XSS.</strong> HTML encode output destined for HTML context. URL encode values in URL parameters. JSON encode values in JSON. Using the wrong encoding for the context is an injection vulnerability.',
'<strong>File upload validation requires magic bytes, not file extension.</strong> An attacker can rename <code>shell.php</code> to <code>photo.jpg</code>. Check the first bytes of the file against known signatures. Also enforce size limits and scan for malware.',
'<strong>Prevent ReDoS with linear-time regex.</strong> Catastrophically backtracking regex on user-controlled input can consume 100 % CPU for seconds on a carefully crafted input. Use <code>regexp</code> in Go (guaranteed linear time) or audit regex for exponential backtracking.',
],
senior:[
'<strong>Validation as a platform capability.</strong> Shared schema library with generated validators means every service validates consistently. A validation bug fixed in the schema library is fixed everywhere simultaneously.',
],
bestPractices:[
{type:'do',   text:'<strong>Validate in the handler, before calling any service or repository.</strong> Fail fast with a clear error; never let invalid data propagate inward.'},
{type:'dont', text:'<strong>Do not rely on frontend validation for security.</strong> Frontend validation is UX. Backend validation is security. They serve different purposes.'},
{type:'warn', text:'<strong>JSON binding in Go silently ignores unknown fields by default.</strong> Use a decoder with DisallowUnknownFields() to prevent mass assignment via unexpected fields.'},
],
examples:[
{title:'Strict JSON binding — Go',lang:'go',code:`<span class="kw">type</span> CreateUserReq <span class="kw">struct</span> {
    Email string <span class="str">\`json:"email" validate:"required,email"\`</span>
    Name  string <span class="str">\`json:"name"  validate:"required,min=1,max=100"\`</span>
    Age   int    <span class="str">\`json:"age"   validate:"required,min=13,max=120"\`</span>
}
<span class="kw">func</span> CreateUser(c *gin.Context) {
    dec := json.NewDecoder(c.Request.Body)
    dec.DisallowUnknownFields() <span class="cmt">// reject extra fields</span>
    <span class="kw">var</span> req CreateUserReq
    <span class="kw">if</span> err := dec.Decode(&req); err != nil {
        c.JSON(422, gin.H{<span class="str">"error"</span>: err.Error()}); <span class="kw">return</span>
    }
    <span class="kw">if</span> err := validate.Struct(req); err != nil {
        c.JSON(422, formatValidationErrors(err)); <span class="kw">return</span>
    }
}`,note:'DisallowUnknownFields prevents mass assignment — a payload with an extra "role":"admin" field is rejected before it reaches any business logic.'},
]},

{id:'encryption',name:'Encryption & Secrets',desc:'Protect data at rest, in transit, and in code — key management is where most real-world encryption failures happen.',
insight:'Encryption without key management is theatre. The encryption algorithm is rarely the failure point — the failure is storing keys next to the data they protect, in environment variables visible to all processes, or in code committed to git.',
levels:['junior','middle','senior'],
junior:[
'<strong>HTTPS everywhere — no exceptions, no HTTP fallback.</strong> Redirect HTTP to HTTPS at the load balancer. Set HSTS so browsers enforce HTTPS on their own. Never accept HTTP in production for any endpoint.',
'<strong>Environment variables for secrets — secrets manager for production.</strong> <code>.env</code> files are fine for local development. AWS Secrets Manager, HashiCorp Vault, or GCP Secret Manager for production — never environment variables baked into the container image.',
],
middle:[
'<strong>Envelope encryption: KMS generates the data key; you encrypt with it.</strong> KMS holds the master key. It generates a data key pair (plaintext + encrypted). Encrypt your data with the plaintext key, discard the plaintext key, store the encrypted key alongside the ciphertext. Decryption requires calling KMS — audited and access-controlled.',
'<strong>Rotate secrets without downtime using dual-accept windows.</strong> Generate new secret → accept both old and new → remove old. Application reads the list of valid secrets and accepts either. No restart, no window of failure.',
'<strong>Scan repositories for accidental secrets.</strong> truffleHog, git-secrets, GitGuardian. Run in CI as a pre-commit hook and as a CI step. Secrets committed to git must be treated as compromised — rotate immediately regardless of repo visibility.',
],
senior:[
'<strong>mTLS for service-to-service: both sides present certificates.</strong> No tokens, no API keys — the certificate IS the identity. Rotate certificates automatically via cert-manager. Short-lived certificates (24h) make revocation irrelevant.',
'<strong>HSM for key material that must never touch software memory.</strong> A hardware security module generates and stores private keys in tamper-resistant hardware. Even a fully compromised application server cannot extract the key material.',
],
bestPractices:[
{type:'do',   text:'<strong>Assume every secret in git is compromised.</strong> Rotate before investigating whether it was actually read.'},
{type:'dont', text:'<strong>Do not encrypt with the same key you use to sign.</strong> Use separate keys for encryption (confidentiality) and signing (integrity/auth).'},
{type:'warn', text:'<strong>AES-CBC without authentication is vulnerable to padding oracle attacks.</strong> Always use authenticated encryption: AES-GCM, ChaCha20-Poly1305.'},
],
examples:[
{title:'AES-GCM encryption — Go',lang:'go',code:`<span class="kw">func</span> Encrypt(key, plaintext []byte) ([]byte, error) {
    block, err := aes.NewCipher(key) <span class="cmt">// key must be 16, 24, or 32 bytes</span>
    <span class="kw">if</span> err != nil { <span class="kw">return</span> nil, err }
    gcm, err := cipher.NewGCM(block)
    <span class="kw">if</span> err != nil { <span class="kw">return</span> nil, err }
    nonce := make([]byte, gcm.NonceSize())
    rand.Read(nonce) <span class="cmt">// crypto/rand — never reuse a nonce</span>
    <span class="cmt">// Seal appends ciphertext + auth tag to nonce</span>
    <span class="kw">return</span> gcm.Seal(nonce, nonce, plaintext, nil), nil
}
<span class="kw">func</span> Decrypt(key, ciphertext []byte) ([]byte, error) {
    block, _ := aes.NewCipher(key)
    gcm, _ := cipher.NewGCM(block)
    ns := gcm.NonceSize()
    <span class="kw">return</span> gcm.Open(nil, ciphertext[:ns], ciphertext[ns:], nil)
}`,note:'GCM mode provides both encryption and authentication — a tampered ciphertext will fail Open() with an authentication error before any plaintext is returned.'},
]},

{id:'security-headers',name:'Security Headers',desc:'HTTP response headers that activate browser-side defences — cheap, effective, and universally overlooked.',
insight:'Security headers are a second line of defence: they limit what an attacker can do even after a successful injection. CSP, for example, can prevent XSS payload execution even when HTML injection occurs — the browser refuses to run unauthorised scripts.',
levels:['junior','middle','senior'],
junior:[
'<strong>HSTS tells browsers to always use HTTPS — enforced by the browser itself.</strong> <code>Strict-Transport-Security: max-age=31536000</code>. After the first visit, the browser will not even attempt HTTP for your domain for one year.',
'<strong>X-Content-Type-Options: nosniff prevents MIME-type sniffing attacks.</strong> Without it, a browser might execute a JavaScript file disguised as an image. This header forces the browser to use the declared Content-Type.',
],
middle:[
'<strong>Content-Security-Policy is the most powerful header — and the hardest to configure.</strong> CSP restricts which scripts, styles, and resources the browser is allowed to load. Start with Report-Only mode to audit violations without breaking production.',
'<strong>Use a nonce-based CSP to allow inline scripts safely.</strong> Generate a random nonce per request. Add it to the CSP header and to each <code>&lt;script&gt;</code> tag. The browser allows only scripts with the matching nonce — injected scripts have none.',
'<strong>Set all six baseline headers.</strong> HSTS, CSP, X-Content-Type-Options, X-Frame-Options (or CSP frame-ancestors), Referrer-Policy, Permissions-Policy. Missing any one is a common audit finding.',
],
senior:[
'<strong>Apply security headers at the API gateway level — not per service.</strong> Define the headers once in Nginx, Kong, or Cloudflare. Services should not each implement this independently. Centralisation prevents omission.',
],
bestPractices:[
{type:'do',   text:'<strong>Start CSP in report-only mode.</strong> <code>Content-Security-Policy-Report-Only</code> logs violations without breaking anything. Fix violations, then enforce.'},
{type:'dont', text:'<strong>Do not set <code>X-Frame-Options: SAMEORIGIN</code> and a permissive CSP frame-ancestors simultaneously.</strong> They conflict — use CSP frame-ancestors only.'},
{type:'do',   text:'<strong>Test headers at securityheaders.com.</strong> An A+ grade covers the baseline. Review the report on every infrastructure change.'},
],
examples:[
{title:'Security headers middleware — Go (gin)',lang:'go',code:`<span class="kw">func</span> SecurityHeaders() gin.HandlerFunc {
    <span class="kw">return</span> <span class="kw">func</span>(c *gin.Context) {
        nonce := generateNonce() <span class="cmt">// crypto/rand base64</span>
        c.Set(<span class="str">"csp-nonce"</span>, nonce)
        c.Header(<span class="str">"Content-Security-Policy"</span>, fmt.Sprintf(
            <span class="str">"default-src 'self'; script-src 'self' 'nonce-%s'; frame-ancestors 'none'"</span>, nonce))
        c.Header(<span class="str">"Strict-Transport-Security"</span>, <span class="str">"max-age=31536000; includeSubDomains"</span>)
        c.Header(<span class="str">"X-Content-Type-Options"</span>,   <span class="str">"nosniff"</span>)
        c.Header(<span class="str">"Referrer-Policy"</span>,          <span class="str">"strict-origin-when-cross-origin"</span>)
        c.Header(<span class="str">"Permissions-Policy"</span>,       <span class="str">"camera=(), microphone=(), geolocation=()"</span>)
        c.Next()
    }
}`,note:'A unique nonce per request is the critical detail — a static nonce is equivalent to no CSP. The nonce must be used in each <script nonce="..."> tag rendered in the response.'},
]},

{id:'dependency-auditing',name:'Dependency Auditing',desc:'Your dependencies are your attack surface — every package you import is code you are responsible for securing.',
insight:'The average Go binary imports hundreds of packages from dozens of maintainers you have never heard of. A single malicious or vulnerable dependency can compromise your entire service. Treat dependency management as seriously as you treat your own code.',
levels:['junior','middle','senior'],
junior:[
'<strong>Run <code>go mod tidy</code> and <code>govulncheck</code> regularly.</strong> <code>govulncheck</code> reports known vulnerabilities in your dependency graph. <code>npm audit</code> for Node, <code>pip-audit</code> for Python. This is a 30-second habit that catches real CVEs.',
'<strong>Lock dependency versions in production.</strong> <code>go.sum</code> in Go, <code>package-lock.json</code> in Node, <code>Pipfile.lock</code> in Python. Never deploy without a lockfile — <code>npm install</code> without a lockfile can resolve to a different version than tested.',
],
middle:[
'<strong>Automate CVE scanning in CI — fail builds on critical severity.</strong> Dependabot, Snyk, or Trivy for container images. A CI step that blocks merges when critical CVEs are detected is the only reliable enforcement mechanism.',
'<strong>Define a CVE SLA and enforce it.</strong> Critical: patch within 24 hours. High: within 7 days. Medium: within 30 days. Without a defined SLA, "we\'ll get to it" means never.',
'<strong>Scan container base images separately from application dependencies.</strong> A Go app with zero vulnerable dependencies can run on an Alpine base image with 20 CVEs. Trivy and Docker Scout scan both.',
],
senior:[
'<strong>Software Bill of Materials (SBOM) for every production artifact.</strong> An SBOM is a machine-readable inventory of every component in a build. Required by some regulatory frameworks; useful for instant CVE impact assessment across your fleet.',
'<strong>Evaluate new dependencies before adopting them.</strong> Maintainer reputation, download count, last commit date, licence compatibility, transitive dependency count. A one-line utility with 50 transitive dependencies is not a one-line addition to your risk surface.',
],
bestPractices:[
{type:'do',   text:'<strong>Run <code>govulncheck ./...</code> in CI on every PR.</strong> It checks only vulnerabilities in code paths you actually call — fewer false positives than generic scanners.'},
{type:'dont', text:'<strong>Do not use <code>go get</code> without pinning a version.</strong> <code>go get github.com/foo/bar</code> fetches the latest — which may differ between developer machines and CI.'},
{type:'warn', text:'<strong>Transitive dependencies are invisible in most reviews.</strong> A dependency with 3 direct imports may bring in 30 transitive packages. Audit the full graph, not just the import line.'},
],
examples:[
{title:'govulncheck + Trivy in CI — GitHub Actions',lang:'yaml',code:`jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with: { go-version: '1.22' }

      - name: Check Go vulnerabilities
        run: |
          go install golang.org/x/vuln/cmd/govulncheck@latest
          govulncheck ./...

      - name: Scan container image
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: myapp:\${{ github.sha }}
          severity: CRITICAL,HIGH
          exit-code: '1'`,note:'govulncheck only reports vulnerabilities in code paths that are actually called — far fewer false positives than scanning the full module graph. Trivy catches OS-level CVEs that govulncheck misses.'},
]}
]},

// ─────────────────────────────── 06 MESSAGING ────────────────────────────────
{id:'messaging',icon:'📨',title:'Messaging & Events',skills:[
{id:'message-queues',name:'Message Queues',desc:'Async task processing with RabbitMQ, SQS, Asynq — decouple producers from consumers and absorb traffic spikes.',
insight:'A message queue is a shock absorber. When a user triggers work that takes 10 seconds, you have two options: make them wait 10 seconds, or put the work in a queue and respond immediately. The queue absorbs the spike; the worker processes at its own pace.',
levels:['junior','middle','senior'],
junior:[
'<strong>Enqueue and respond immediately — do not wait for the work to complete.</strong> A user triggering a PDF generation should get a 202 Accepted instantly. The PDF generates asynchronously. This is the entire value proposition of a task queue.',
'<strong>At-least-once delivery means your consumer runs more than once.</strong> Network partitions cause re-delivery. Design consumers to be idempotent: processing the same message twice produces the same result and no duplicate side-effects.',
],
middle:[
'<strong>Exponential backoff with jitter for retries.</strong> After failure, wait 2s, then 4s, then 8s, plus a random jitter factor. Without jitter, all retried messages arrive at the same moment after backoff — defeating the purpose of the delay.',
'<strong>Dead-letter queue for messages that consistently fail.</strong> After N retries, move the message to a DLQ. Alert on DLQ depth > 0. Inspect failed messages, fix the root cause, then replay. Without a DLQ, failed messages block the queue or are silently discarded.',
'<strong>Idempotency key on every task payload.</strong> Include a deterministic key in the message payload. The consumer checks if this key was already processed before executing the task. Enables safe replay without side-effects.',
],
senior:[
'<strong>Consumer concurrency must match your DB connection pool.</strong> 50 concurrent workers each making 2 DB calls = 100 connections. Size the pool to match. A mismatch causes queue workers to stall waiting for DB connections — reducing throughput to near-zero.',
'<strong>Observability: queue depth + processing time + DLQ rate.</strong> Queue depth growing = consumers are slower than producers. Processing time p99 spiking = a class of tasks is misbehaving. DLQ rate > 0 = consumers are failing. Alert on all three.',
],
bestPractices:[
{type:'do',   text:'<strong>Make every consumer idempotent before deploying it.</strong> At-least-once delivery is a guarantee. Idempotency is your responsibility.'},
{type:'dont', text:'<strong>Do not put large payloads in queue messages.</strong> Store data in S3 or DB; put only the reference in the message. Most queues have a 256KB–10MB message size limit.'},
{type:'warn', text:'<strong>A full queue blocks producers in some systems.</strong> RabbitMQ with a max-length queue will reject new messages. Monitor queue depth and alert well before the limit.'},
],
examples:[
{title:'Asynq task queue — Go',lang:'go',code:`<span class="cmt">// Producer: enqueue a task</span>
client := asynq.NewClient(asynq.RedisClientOpt{Addr: <span class="str">"redis:6379"</span>})
payload, _ := json.Marshal(EmailPayload{UserID: <span class="str">"u_42"</span>})
task := asynq.NewTask(<span class="str">"email:welcome"</span>, payload,
    asynq.MaxRetry(5),
    asynq.Timeout(30*time.Second),
)
client.Enqueue(task)

<span class="cmt">// Consumer: process the task</span>
mux := asynq.NewServeMux()
mux.HandleFunc(<span class="str">"email:welcome"</span>, <span class="kw">func</span>(ctx context.Context, t *asynq.Task) error {
    <span class="kw">var</span> p EmailPayload
    json.Unmarshal(t.Payload(), &p)
    <span class="kw">return</span> sendWelcomeEmail(ctx, p.UserID) <span class="cmt">// idempotent</span>
})
srv := asynq.NewServer(asynq.RedisClientOpt{Addr: <span class="str">"redis:6379"</span>},
    asynq.Config{Concurrency: 10, RetryDelayFunc: asynq.DefaultRetryDelayFunc})
srv.Run(mux)`,note:'Asynq uses Redis as the queue backend. MaxRetry(5) retries with exponential backoff. The handler must be idempotent — Asynq guarantees at-least-once delivery.'},
]},

{id:'kafka',name:'Event Streaming (Kafka)',desc:'High-throughput, durable, replayable event log — the backbone of real-time pipelines and event-driven architectures.',
insight:'Kafka is not a queue — it is an immutable log. Messages are not deleted when consumed; they are retained for days or weeks. This single design decision enables replay, multiple independent consumers, and time-travel debugging — none of which are possible with traditional queues.',
levels:['junior','middle','senior'],
junior:[
'<strong>Kafka is an immutable, durable log — messages are not deleted when consumed.</strong> Unlike a queue where consuming removes the message, Kafka retains messages for a configurable period (hours to weeks). Multiple independent consumer groups can read the same messages — the order service and the analytics service both consume <code>order.created</code> without interfering.',
'<strong>Topics are divided into partitions for parallelism.</strong> A topic with 6 partitions can be consumed in parallel by up to 6 consumers in the same group. Within a partition, message order is strictly maintained. Across partitions, there is no ordering guarantee — design your partition key to group messages that must be ordered.',
'<strong>Consumers must commit offsets to track progress.</strong> An offset is a pointer to the last successfully processed message. If the consumer crashes before committing, Kafka re-delivers from the last committed offset — guaranteeing at-least-once delivery. Never commit before processing succeeds.',
],
middle:[
'<strong>Partition key determines message ordering and distribution.</strong> Same partition key = same partition = ordering guaranteed. Different keys = different partitions = parallel processing, no ordering guarantee. Choose keys that match your ordering requirements: <code>order_id</code> if you need per-order ordering.',
'<strong>Consumer groups enable horizontal scaling.</strong> Multiple instances with the same group ID share the partitions. 6 partitions, 3 consumers = 2 partitions per consumer. Add a 4th consumer and Kafka rebalances automatically.',
'<strong>Commit offsets only after successful processing.</strong> <code>enable.auto.commit = false</code>. Commit after your handler succeeds. If the process crashes before commit, the message is re-delivered — this is the at-least-once guarantee.',
'<strong>Consumer lag is your primary health metric.</strong> If lag grows, consumers are slower than producers. Alert when lag exceeds your acceptable reprocessing time. Zero lag = consumers are keeping up.',
],
senior:[
'<strong>Exactly-once requires transactions on the producer side.</strong> Enable idempotent producer (<code>enable.idempotence = true</code>) to deduplicate producer retries. Add transactional API to atomically write to multiple partitions and commit offsets together.',
'<strong>Schema Registry enforces backward-compatible schema evolution.</strong> Avro or Protobuf schemas are versioned. BACKWARD compatibility: consumers using schema N can read data written with schema N+1. Enforce this contract in CI.',
],
bestPractices:[
{type:'do',   text:'<strong>Design for consumer idempotency first.</strong> Kafka guarantees at-least-once delivery — duplicate processing is inevitable. Handle it in the consumer.'},
{type:'dont', text:'<strong>Do not use Kafka for request-response patterns.</strong> Kafka is optimised for high-throughput streaming, not low-latency synchronous calls. Use gRPC or REST for those.'},
{type:'warn', text:'<strong>More partitions ≠ more performance.</strong> Partitions have overhead: open file handles, replication traffic, rebalance time. Start with 3–12 partitions; increase when you can measure the bottleneck.'},
],
examples:[
{title:'Kafka consumer with manual commit — Go',lang:'go',code:`reader := kafka.NewReader(kafka.ReaderConfig{
    Brokers:         []<span class="kw">string</span>{<span class="str">"kafka:9092"</span>},
    Topic:           <span class="str">"order-events"</span>,
    GroupID:         <span class="str">"order-processor"</span>,
    MinBytes:        10e3,
    MaxBytes:        10e6,
    CommitInterval:  0, <span class="cmt">// manual commit only</span>
})
<span class="kw">for</span> {
    msg, err := reader.FetchMessage(ctx)
    <span class="kw">if</span> err != nil { <span class="kw">break</span> }
    <span class="kw">if</span> err := processMessage(ctx, msg); err != nil {
        log.Error(<span class="str">"processing failed"</span>, <span class="str">"err"</span>, err) <span class="cmt">// DLQ or retry logic here</span>
        <span class="kw">continue</span>
    }
    reader.CommitMessages(ctx, msg) <span class="cmt">// commit only on success</span>
}`,note:'FetchMessage does not advance the offset — CommitMessages does. Crash before commit → message re-delivered. Crash after commit → message is gone. Commit only after guaranteed-successful processing.'},
]},

{id:'eda',name:'Event-Driven Architecture',desc:'Outbox pattern, Saga, event sourcing — systems that communicate through events rather than direct synchronous calls.',
insight:'Event-driven architecture trades temporal coupling for data coupling. Services no longer need to be available simultaneously — but they must agree on the shape of events forever. A published event is a public API. Design it with the same care as a REST endpoint.',
levels:['junior','middle','senior'],
junior:[
'<strong>Events represent things that have already happened — they are immutable facts, not commands.</strong> <code>OrderCreated</code>, <code>PaymentProcessed</code>, <code>UserSignedUp</code> are events. They describe what occurred. Subscribers decide what to do in reaction. The producer does not know or care who is listening.',
'<strong>Producers and consumers are decoupled in time and space.</strong> The producer publishes an event and moves on — it does not wait for any consumer. Consumers subscribe independently and can be added, removed, or redeployed without the producer changing. This decoupling is the primary benefit of event-driven architecture.',
'<strong>At-least-once delivery is the default — design consumers to be idempotent.</strong> Most brokers guarantee each message is delivered at least once, not exactly once. A consumer may process the same event twice due to retries or redelivery. Check whether an event was already processed before acting — use the event ID as a deduplication key.',
],
middle:[
'<strong>Outbox pattern solves dual-write atomically.</strong> Write the business row AND the outbox event in a single database transaction. A relay process reads unpublished outbox events and publishes them to Kafka. Either both the order and the event exist, or neither does — no eventual inconsistency.',
'<strong>Domain events must be self-contained.</strong> The event payload should contain everything a consumer needs to react — without querying back to the source service. Anemic events (<code>{"type":"order.updated","id":"42"}</code>) force consumers to make synchronous calls, defeating the async design.',
'<strong>Choreography vs orchestration: know the trade-off.</strong> Choreography (services react to events) is decoupled but hard to trace and debug. Orchestration (a saga coordinator sends commands) is explicit and observable but creates a coordination bottleneck.',
],
senior:[
'<strong>Event sourcing: events ARE the source of truth — state is derived.</strong> You never UPDATE an order row. You append an OrderCreated, ItemAdded, OrderPaid event sequence. Current state is rebuilt by replaying. Enables audit log, time-travel, and event replay for free.',
'<strong>Event schema versioning is non-negotiable.</strong> An event once published may be consumed years later during replay. Adding fields is safe. Removing or renaming fields breaks consumers. Use Avro or Protobuf with Schema Registry to enforce compatibility at publish time.',
],
bestPractices:[
{type:'do',   text:'<strong>Use the Outbox pattern for any event that must be consistent with a DB write.</strong> Direct publish-on-write has a race: the publish can succeed while the DB transaction rolls back, or vice versa.'},
{type:'dont', text:'<strong>Do not version event types with v1/v2 in the name.</strong> Use additive evolution within the same event type. Version names fragment consumer codebases.'},
{type:'warn', text:'<strong>Choreography at scale creates invisible coupling.</strong> A chain of 5 event-driven reactions is a distributed transaction with no coordinator. When step 3 fails, it is hard to know what state everything is in.'},
],
examples:[
{title:'Outbox pattern with polling relay — Go',lang:'go',code:`<span class="cmt">// In the same transaction as your business write:</span>
tx.ExecContext(ctx, <span class="str">\`
    INSERT INTO outbox_events (id, event_type, payload, created_at)
    VALUES ($1, $2, $3, NOW())\`</span>,
    uuid.New(), <span class="str">"order.created"</span>,
    mustJSON(OrderCreatedEvent{OrderID: order.ID, Total: order.Total}))

<span class="cmt">// Relay goroutine (runs separately, polling every second):</span>
rows, _ := db.QueryContext(ctx, <span class="str">\`
    SELECT id, event_type, payload FROM outbox_events
    WHERE published_at IS NULL
    ORDER BY created_at LIMIT 100\`</span>)
<span class="kw">for</span> rows.Next() {
    <span class="cmt">// publish to Kafka, then mark published:</span>
    db.ExecContext(ctx, <span class="str">"UPDATE outbox_events SET published_at = NOW() WHERE id = $1"</span>, id)
}`,note:'The relay marks messages published only after Kafka confirms receipt. If Kafka is unavailable, the relay retries — messages accumulate in the outbox table but the service continues to function.'},
]},

{id:'dlq',name:'Dead Letter Queues',desc:'The safety net for messages that cannot be processed — inspect, diagnose, fix, and replay rather than silently discard.',
insight:'A dead-letter queue is a diagnostic tool, not just a bin. Every message in the DLQ is evidence of a bug, a schema mismatch, or an infrastructure failure. Treat a non-empty DLQ as an open incident — not background noise.',
levels:['junior','middle','senior'],
junior:[
'<strong>Configure max retry count before DLQ routing.</strong> 3–5 retries with exponential backoff. A message that fails 5 times will not succeed on the 6th — move it to the DLQ and fix the root cause.',
'<strong>Alert on DLQ depth > 0.</strong> A non-empty DLQ is an anomaly. If you normalise it as background noise, you will miss the actual incident buried in it.',
],
middle:[
'<strong>Store the failure reason alongside the message.</strong> Append the exception type, message, stack trace, and retry count as metadata in the DLQ message. Without this, DLQ investigation requires reproducing the failure from scratch.',
'<strong>Selective replay after fixing the root cause.</strong> Fix the bug → deploy → replay affected messages from the DLQ → verify they succeed → clear the DLQ. Replay ALL messages blindly before fixing the bug creates a second wave of failures.',
'<strong>DLQ retention long enough to investigate.</strong> 14 days is typical. An incident discovered a week later needs those messages. Shorter retention loses evidence.',
],
senior:[
'<strong>Different DLQ strategies per message type.</strong> A failed payment event needs immediate human review. A failed analytics event can wait for a scheduled replay. Apply business priority to your DLQ strategy — not one-size-fits-all.',
],
bestPractices:[
{type:'do',   text:'<strong>Treat every DLQ message as an open bug.</strong> Create a ticket. Fix the root cause. Replay. Close the ticket.'},
{type:'dont', text:'<strong>Do not replay DLQs automatically without human review.</strong> An automatic replay of a bug-caused DLQ can cascade failures before the fix is deployed.'},
{type:'warn', text:'<strong>DLQ messages may arrive out of order during replay.</strong> Ensure replay is idempotent — a message processed twice should not double-charge or double-send.'},
],
examples:[
{title:'SQS queue with DLQ — Terraform (Go SDK)',lang:'go',code:`<span class="cmt">// Process message; SQS moves to DLQ after maxReceiveCount failures</span>
<span class="kw">func</span> processMessage(ctx context.Context, msg *sqs.Message) error {
    <span class="kw">var</span> event OrderEvent
    <span class="kw">if</span> err := json.Unmarshal([]byte(*msg.Body), &event); err != nil {
        <span class="cmt">// Schema error: this will always fail — DLQ is correct destination</span>
        log.Error(<span class="str">"unmarshal failed"</span>, <span class="str">"msg_id"</span>, *msg.MessageId, <span class="str">"err"</span>, err)
        <span class="kw">return</span> err <span class="cmt">// SQS retries; after maxReceiveCount → DLQ</span>
    }
    <span class="kw">return</span> handleOrder(ctx, event)
}
<span class="cmt">// Replay from DLQ: change source queue URL to DLQ URL</span>
<span class="cmt">// and process with the fixed handler</span>`,note:'SQS automatically routes messages to the DLQ after maxReceiveCount (configurable, typically 3–5) failed delivery attempts. The message body is preserved unchanged in the DLQ.'},
]},

{id:'saga',name:'Saga Pattern',desc:'Coordinate multi-step distributed transactions without 2PC — using compensating transactions to undo completed steps on failure.',
insight:'2PC (two-phase commit) across microservices is a synchronous, blocking protocol that fails catastrophically when any participant is unavailable. Saga is an alternative: each step executes independently, and failure triggers compensating steps that undo the work already done. It is slower and more complex — but it works at microservice scale.',
levels:['junior','middle','senior'],
junior:[
'<strong>A saga coordinates a multi-step business operation that spans multiple services.</strong> Placing an order may require reserving inventory, charging payment, and scheduling shipment — each owned by a different service. A saga sequences these steps and handles partial failures by reversing completed steps with compensating transactions.',
'<strong>Each saga step has a compensating transaction that undoes its effect.</strong> If payment fails after inventory was already reserved, the compensation for the inventory step is to release the reservation. Design compensating transactions before you design the forward steps — if you cannot define a compensation for a step, that step should not be in a saga.',
'<strong>Sagas provide eventual consistency, not ACID guarantees.</strong> Between the first step completing and the last step completing, intermediate states are visible to other parts of the system. An inventory reservation that is later cancelled was temporarily visible as "reserved". Design your UI and downstream reads to handle these transient states gracefully.',
],
middle:[
'<strong>Two saga flavours: orchestration (explicit coordinator) and choreography (event reactions).</strong> Orchestration: a dedicated saga service sends commands to participants and tracks state centrally — observable and easy to debug. Choreography: services react to each other\'s domain events with no central coordinator — more decoupled but the flow is implicit and harder to trace.',
'<strong>Saga state must survive process restarts.</strong> Store the saga ID, current step, and each step\'s outcome in the database. When the coordinator crashes mid-saga, it must resume from the last completed step — not restart from scratch. A saga that loses its state on restart causes duplicate work or orphaned compensations.',
'<strong>Idempotency is required at every saga step.</strong> Network failures cause retries. A payment step that charges a card must deduplicate using the saga ID or an idempotency key — charging twice because the response was lost is worse than the original failure the retry was meant to recover from.',
],
senior:[
'<strong>Orchestration Saga: a coordinator drives the flow explicitly.</strong> A saga service sends commands to participants and waits for their responses. State is tracked centrally — visible, traceable, and easier to debug. Trade-off: the coordinator is a coordination bottleneck.',
'<strong>Choreography Saga: services react to events independently.</strong> Order service publishes OrderCreated → Payment service reacts → Payment service publishes PaymentProcessed → Shipping service reacts. No central coordinator. Trade-off: the flow is implicit and harder to trace.',
'<strong>Compensating transactions must be idempotent and always succeed.</strong> If the compensating transaction itself fails, you have a stuck saga. Design compensations to retry indefinitely until they succeed — they should be simpler than the forward transaction.',
'<strong>Track saga state persistently.</strong> The coordinator must survive crashes. Store the saga ID, current step, and step status in a DB. On restart, resume from where the saga was when it crashed.',
],
bestPractices:[
{type:'do',   text:'<strong>Design compensating transactions before the forward transactions.</strong> If you cannot define a compensation, the step should not be in a saga.'},
{type:'dont', text:'<strong>Do not use sagas for operations that must be strongly consistent.</strong> Saga gives you eventual consistency — distributed transactions that require ACID guarantees need a different approach.'},
{type:'warn', text:'<strong>Saga rollback is not instant.</strong> A failed saga may leave partial state visible to users for seconds to minutes while compensations execute. Design the UI to handle "pending" states.'},
],
examples:[
{title:'Orchestration saga steps — Go',lang:'go',code:`<span class="kw">type</span> OrderSaga <span class="kw">struct</span> {
    ID     <span class="kw">string</span>
    State  <span class="kw">string</span> <span class="cmt">// "reserving" | "charging" | "shipping" | "done" | "failed"</span>
}

<span class="kw">func</span> (s *Coordinator) Run(ctx context.Context, saga OrderSaga) error {
    <span class="cmt">// Step 1: reserve inventory</span>
    <span class="kw">if</span> err := s.inventory.Reserve(ctx, saga.ID); err != nil {
        <span class="kw">return</span> s.fail(ctx, saga) <span class="cmt">// no compensation needed: nothing succeeded yet</span>
    }
    <span class="cmt">// Step 2: charge payment</span>
    <span class="kw">if</span> err := s.payment.Charge(ctx, saga.ID); err != nil {
        s.inventory.Release(ctx, saga.ID) <span class="cmt">// compensate step 1</span>
        <span class="kw">return</span> s.fail(ctx, saga)
    }
    <span class="cmt">// Step 3: schedule shipping</span>
    <span class="kw">if</span> err := s.shipping.Schedule(ctx, saga.ID); err != nil {
        s.payment.Refund(ctx, saga.ID)   <span class="cmt">// compensate step 2</span>
        s.inventory.Release(ctx, saga.ID) <span class="cmt">// compensate step 1</span>
        <span class="kw">return</span> s.fail(ctx, saga)
    }
    <span class="kw">return</span> s.complete(ctx, saga)
}`,note:'Compensations execute in reverse order. Each compensation must succeed — retry until it does. The saga coordinator persists state between steps so it can resume after a crash.'},
]}
]},

// ─────────────────────────────── 07 OBSERVABILITY ────────────────────────────
{id:'observability',icon:'👁️',title:'Observability',skills:[
{id:'logging',name:'Structured Logging',desc:'Machine-readable JSON logs with consistent fields — searchable, aggregatable, and correlated across services.',
insight:'A log line that cannot be queried by fields is just a string. When your service processes a million requests per hour, the only way to find the log line for one specific request is to filter by trace_id or user_id. Without structured logging, that filter does not exist.',
levels:['junior','middle','senior'],
junior:[
'<strong>Use structured (JSON) logging — not fmt.Printf.</strong> Every field is a key-value pair. A log aggregation system indexes the fields. You can then query <code>level:ERROR AND service:order-api AND user_id:u_42</code> in seconds.',
'<strong>Include trace_id on every log line.</strong> Without a correlation ID, you cannot find all logs for one request across services. Every log line in every service must carry the same ID for one request lifecycle.',
'<strong>Log at the right level.</strong> DEBUG: verbose detail for development. INFO: normal operation milestones. WARN: unexpected but recoverable. ERROR: requires attention. Never log everything as INFO — it drowns the signal.',
],
middle:[
'<strong>Design a consistent log schema across all services.</strong> <code>timestamp</code>, <code>level</code>, <code>service</code>, <code>version</code>, <code>trace_id</code>, <code>span_id</code>, <code>user_id</code>, <code>message</code>, <code>duration_ms</code>. Every service emits the same field names for the same concepts.',
'<strong>Audit logs are separate from application logs.</strong> Audit logs track who did what to which resource. They must be immutable, tamper-evident, and retained longer than application logs. Ship them to a separate, append-only stream.',
'<strong>Sample high-volume DEBUG logs in production.</strong> Logging every cache hit and every DB query at DEBUG level on a high-traffic service can generate gigabytes per minute. Sample 1 % and still have statistical insight.',
],
senior:[
'<strong>Log cost management is an engineering problem.</strong> Log volume × retention × storage cost = real money. Define log levels per component. Route verbose logs to short-retention cheap storage. Route error logs to hot storage for fast querying. Make these decisions intentionally.',
],
bestPractices:[
{type:'do',   text:'<strong>Log the outcome, not the intent.</strong> "Order created" with order_id and duration_ms is actionable. "Creating order" is noise.'},
{type:'dont', text:'<strong>Never log PII, credentials, or tokens.</strong> Log redaction is hard to backfill. Assume everything logged is eventually readable by someone.'},
{type:'warn', text:'<strong>Verbose logging under high load causes back-pressure.</strong> I/O for logging can saturate disk or network, slowing the application. Use async log writers and size your log buffers.'},
],
examples:[
{title:'Structured logger with trace context — Go',lang:'go',code:`<span class="kw">import</span> <span class="str">"log/slog"</span>

<span class="kw">func</span> RequestLogger(logger *slog.Logger) gin.HandlerFunc {
    <span class="kw">return</span> <span class="kw">func</span>(c *gin.Context) {
        start   := time.Now()
        traceID := c.GetHeader(<span class="str">"X-Trace-Id"</span>)
        <span class="kw">if</span> traceID == <span class="str">""</span> { traceID = uuid.NewString() }
        c.Set(<span class="str">"trace_id"</span>, traceID)
        c.Header(<span class="str">"X-Trace-Id"</span>, traceID)
        c.Next()
        logger.Info(<span class="str">"request"</span>,
            <span class="str">"trace_id"</span>,   traceID,
            <span class="str">"method"</span>,     c.Request.Method,
            <span class="str">"path"</span>,       c.FullPath(),
            <span class="str">"status"</span>,     c.Writer.Status(),
            <span class="str">"duration_ms"</span>, time.Since(start).Milliseconds(),
            <span class="str">"user_id"</span>,    c.GetString(<span class="str">"user_id"</span>),
        )
    }
}`,note:'slog is the standard library structured logger since Go 1.21. Every field is a key-value pair — queryable in any log aggregation system. The trace_id flows through every downstream call via context.'},
]},

{id:'metrics',name:'Metrics & Monitoring',desc:'Quantitative signals about system health — the four golden signals, Prometheus, and alerting that wakes the right person.',
insight:'The difference between metrics and logs is cardinality and aggregation. Metrics tell you "error rate is 2 %" in one number. Logs tell you which specific requests failed. You need both — metrics to detect problems, logs to diagnose them. Do not use one to replace the other.',
levels:['junior','middle','senior'],
junior:[
'<strong>Expose a /health and /ready endpoint.</strong> /health checks if the process is alive. /ready checks if it can serve traffic (DB connected, dependencies reachable). Kubernetes uses both: liveness restarts crashed pods, readiness removes them from the load balancer.',
'<strong>The four golden signals: Latency, Traffic, Errors, Saturation.</strong> These four numbers describe the health of any service. Monitor all four. Alert on Errors and Latency. Use Traffic and Saturation for capacity planning.',
],
middle:[
'<strong>Prometheus metric types have precise semantics — use them correctly.</strong> Counter: monotonically increasing (requests total). Gauge: current value (queue depth). Histogram: distribution of values (request duration). Use the wrong type and your PromQL will be wrong too.',
'<strong>Alert on symptoms, not causes.</strong> "Error rate > 1 %" alerts when users are affected. "CPU > 80 %" does not — a fully utilised CPU is normal under good load. Alert on symptoms; investigate with metrics and logs to find causes.',
'<strong>RED method dashboards per service: Rate, Errors, Duration.</strong> One dashboard, three panels, per service. Enough to know at a glance whether the service is healthy. Start here before building elaborate multi-panel dashboards.',
],
senior:[
'<strong>SLIs and SLOs make reliability a measurable commitment.</strong> SLI: <code>sum(rate(errors[5m])) / sum(rate(requests[5m]))</code>. SLO: this ratio must stay below 0.1 %. Error budget: the budget you have to spend on risky changes before you breach the SLO.',
'<strong>Cardinality is the Prometheus performance killer.</strong> Every unique label value combination creates a separate time series. <code>user_id</code> as a label = millions of time series = OOM Prometheus. Only label by values with bounded cardinality.',
],
bestPractices:[
{type:'do',   text:'<strong>Instrument at the handler layer, not deep in business logic.</strong> Middleware that wraps every handler gives you uniform metrics with no per-handler instrumentation.'},
{type:'dont', text:'<strong>Never put high-cardinality values in metric labels.</strong> user_id, request_id, trace_id as metric labels will OOM your Prometheus instance.'},
{type:'warn', text:'<strong>Histogram bucket boundaries matter.</strong> Default buckets may not capture your latency distribution. Configure buckets around your SLO targets: e.g. [.01, .05, .1, .25, .5, 1, 2.5, 5, 10].'},
],
examples:[
{title:'Prometheus middleware — Go',lang:'go',code:`<span class="kw">var</span> (
    httpRequests = promauto.NewCounterVec(prometheus.CounterOpts{
        Name: <span class="str">"http_requests_total"</span>,
    }, []<span class="kw">string</span>{<span class="str">"method"</span>, <span class="str">"path"</span>, <span class="str">"status"</span>})

    httpDuration = promauto.NewHistogramVec(prometheus.HistogramOpts{
        Name:    <span class="str">"http_request_duration_seconds"</span>,
        Buckets: []float64{.01, .025, .05, .1, .25, .5, 1, 2.5},
    }, []<span class="kw">string</span>{<span class="str">"method"</span>, <span class="str">"path"</span>})
)

<span class="kw">func</span> MetricsMiddleware() gin.HandlerFunc {
    <span class="kw">return</span> <span class="kw">func</span>(c *gin.Context) {
        start := time.Now()
        c.Next()
        httpRequests.WithLabelValues(
            c.Request.Method, c.FullPath(),
            strconv.Itoa(c.Writer.Status()),
        ).Inc()
        httpDuration.WithLabelValues(c.Request.Method, c.FullPath()).
            Observe(time.Since(start).Seconds())
    }
}`,note:'c.FullPath() returns the route pattern (/users/:id) not the actual path (/users/42) — preventing cardinality explosion from unique user IDs in the label.'},
]},

{id:'tracing',name:'Distributed Tracing',desc:'Follow a single request across service boundaries — find where latency hides in complex call graphs.',
insight:'A distributed trace is a timeline of work. When a request takes 800 ms and you have 6 services involved, tracing tells you that 600 ms was spent in one SQL query inside service 3 — without it, you are guessing.',
levels:['junior','middle','senior'],
junior:[
'<strong>A trace represents the end-to-end journey of one request across all services.</strong> A single user request that passes through 4 services produces one trace with spans from each. The trace shows the full call graph, durations, and where errors occurred — all on a single timeline. Without tracing, distributed latency is invisible.',
'<strong>A span represents one unit of work within a trace.</strong> "Handle HTTP request", "query database", "call payment service" — each is a span. Spans form a tree: the root span is the entry point; child spans are operations it triggered. Every span records start time, end time, and whether it succeeded.',
'<strong>The trace ID must be propagated across every service boundary.</strong> Every span carries the same trace ID for one request, regardless of which service created it. Pass it in HTTP headers (<code>traceparent</code>), gRPC metadata, and message queue headers. If context is not propagated at a boundary, the trace breaks there and the connection between producer and consumer is lost.',
],
middle:[
'<strong>OpenTelemetry is the standard — start there.</strong> OTEL SDK for your language + your chosen backend (Jaeger, Tempo, Honeycomb). The SDK is the same regardless of backend. Switching backends later is a config change, not a code change.',
'<strong>Propagate trace context across every boundary.</strong> HTTP: <code>traceparent</code> header (W3C standard). gRPC: metadata. Kafka: message headers. If context is not propagated, the trace breaks at that boundary — you lose the connection between the producer and consumer spans.',
'<strong>Add span attributes that make traces actionable.</strong> <code>order.id</code>, <code>user.id</code>, <code>db.query.rows_affected</code>, <code>cache.hit</code>. A span named "DB query" with no attributes tells you nothing. The same span with the query hash, table name, and row count is immediately useful.',
],
senior:[
'<strong>Tail-based sampling captures 100 % of interesting traces.</strong> Head-based sampling (decide at the start) may drop the one slow or errored trace you needed. Tail-based sampling buffers traces and decides based on outcome — keep all errors and slow traces, sample the rest.',
],
bestPractices:[
{type:'do',   text:'<strong>Start every significant operation with a span.</strong> DB calls, external HTTP calls, cache operations, background jobs. Traces are useless if they only cover the top-level handler.'},
{type:'dont', text:'<strong>Do not add trace_id as a metric label.</strong> Trace IDs are unique per request — adding them to metrics destroys cardinality. Correlate via exemplars instead.'},
{type:'warn', text:'<strong>Tracing has overhead — sample wisely.</strong> 100 % sampling at high QPS adds measurable latency from serialisation and network. Use probabilistic or tail-based sampling in production.'},
],
examples:[
{title:'OpenTelemetry span with attributes — Go',lang:'go',code:`<span class="kw">var</span> tracer = otel.Tracer(<span class="str">"order-service"</span>)

<span class="kw">func</span> ProcessOrder(ctx context.Context, orderID <span class="kw">string</span>) error {
    ctx, span := tracer.Start(ctx, <span class="str">"process-order"</span>)
    <span class="kw">defer</span> span.End()
    span.SetAttributes(
        attribute.String(<span class="str">"order.id"</span>,    orderID),
        attribute.String(<span class="str">"service.name"</span>, <span class="str">"order-service"</span>),
    )
    <span class="kw">if</span> err := chargePayment(ctx, orderID); err != nil {
        span.RecordError(err)
        span.SetStatus(codes.Error, err.Error())
        <span class="kw">return</span> err
    }
    <span class="kw">return</span> nil
}
<span class="cmt">// chargePayment creates a child span automatically via ctx</span>`,note:'span.RecordError marks the span as failed in Jaeger/Tempo — it shows up red in the trace UI. Child spans inherit the trace context from ctx — the tree builds automatically.'},
]},

{id:'alerting',name:'Alerting & On-Call',desc:'Signal real problems, suppress noise, and respond effectively — sustainable on-call is an engineering discipline.',
insight:'Alert fatigue is the enemy of reliability. When every alert is a false positive, engineers stop responding to alerts. The goal of alerting is not to notify humans of everything interesting — it is to notify humans only of things that require human action.',
levels:['junior','middle','senior'],
junior:[
'<strong>An alert is a request for human action — if no action is needed, it should not fire.</strong> If an engineer receives an alert and can safely ignore it, the alert is training them to ignore alerts. Alert only on conditions that genuinely require human intervention right now.',
'<strong>Separate critical (wake someone up) from warning (investigate during business hours).</strong> A critical alert at 3 am must mean users are impacted right now. A warning means a trend that needs attention but is not yet causing harm. Misclassifying warnings as critical is how you destroy on-call morale.',
'<strong>Every alert must have a corresponding runbook.</strong> When an alert fires, the on-call engineer needs: what does this symptom mean, what are the likely causes, and how to investigate and resolve each one. An alert without a runbook forces guesswork under pressure at the worst possible time.',
],
middle:[
'<strong>Every alert must have a runbook.</strong> The alert fires at 3 am. The runbook tells the on-call engineer exactly: what to check first, what the common causes are, and how to fix each one. An alert without a runbook is an alarm without instructions.',
'<strong>Alert on symptoms, not causes.</strong> "Error rate > 1 % for 5 minutes" means users are affected right now. "CPU > 80 %" might mean nothing. Alert on the user-facing symptom; use dashboards to investigate the cause.',
'<strong>Minimum duration prevents flapping alerts.</strong> <code>for: 5m</code> in Prometheus alert rules requires the condition to be true for 5 consecutive minutes before firing. A spike that recovers in 30 seconds should not page anyone.',
],
senior:[
'<strong>Multi-window burn rate catches both spikes and slow degradation.</strong> A 2 % burn rate over 1 hour is a spike. A 0.3 % burn rate over 6 hours is a slow degradation. A single-window alert misses one or the other. Both windows must alert.',
'<strong>Blameless post-mortems produce system improvements.</strong> Every post-mortem action item should improve a system, a process, or a runbook — not assign blame. Blame does not prevent the next incident.',
],
bestPractices:[
{type:'do',   text:'<strong>Tune alert thresholds against historical baselines.</strong> A static 500ms threshold may always fire on Monday mornings. Use weekly seasonality when setting thresholds.'},
{type:'dont', text:'<strong>Do not page for things that do not require human action.</strong> If the system self-heals, the alert should be an info log or a dashboard metric — not a page.'},
{type:'warn', text:'<strong>Alert routing errors happen in the middle of the night.</strong> Test your PagerDuty/OpsGenie routing before you need it. Silent misconfiguration means nobody gets paged.'},
],
examples:[
{title:'Prometheus multi-window burn rate alert',lang:'yaml',code:`groups:
  - name: slo.rules
    rules:
      - alert: ErrorBudgetBurnRateFast
        expr: |
          (sum(rate(http_requests_total{status=~"5.."}[1h]))
           / sum(rate(http_requests_total[1h]))) > 0.02
        for: 2m
        labels: { severity: critical }
        annotations:
          summary: "Error budget burning at 2×/hr — SLO breach imminent"
          runbook: "https://wiki.internal/runbooks/error-budget"

      - alert: ErrorBudgetBurnRateSlow
        expr: |
          (sum(rate(http_requests_total{status=~"5.."}[6h]))
           / sum(rate(http_requests_total[6h]))) > 0.005
        for: 30m
        labels: { severity: warning }`,note:'Two windows: 1h catches fast burns (spikes); 6h catches slow degradations that a 1h window misses. The fast alert pages immediately; the slow alert warns so you can investigate before the SLO breaches.'},
]},

{id:'slo',name:'SLO & Error Budgets',desc:'Define reliability targets, measure compliance, and use error budgets to balance shipping speed against stability.',
insight:'An error budget is a tool for having the reliability conversation with data instead of opinion. "Should we deploy this risky change?" becomes "Do we have budget remaining?" — a number, not a debate. When the budget is gone, reliability work takes priority. When it is healthy, feature velocity can increase.',
levels:['junior','middle','senior'],
junior:[
'<strong>Availability is measured, not declared.</strong> "Five nines" (99.999 %) means 5.26 minutes of downtime per year. To know your actual availability, you must measure it continuously — not estimate it from incident tickets. Start measuring before you set targets.',
'<strong>Error budget = the allowed amount of unreliability in a given period.</strong> A 99.9 % availability SLO over 30 days gives you 43.8 minutes of error budget for that month. Every minute of downtime or elevated error rate spends from that budget. When the budget runs out, reliability work takes priority over feature work.',
'<strong>SLOs make reliability a shared engineering and product conversation.</strong> Without an SLO, "is this reliable enough?" is a subjective debate. With a defined SLO and error budget, it is quantitative: "We have 80 % of budget remaining — this risky deploy is acceptable." Numbers replace opinions.',
],
middle:[
'<strong>SLI (Service Level Indicator) is the measurement; SLO is the target.</strong> SLI: <code>sum(non-5xx requests) / sum(total requests)</code>. SLO: the SLI must exceed 99.9 % over a rolling 30-day window. You measure SLIs continuously; you set SLOs as the policy. Never use the SLO target as the SLI measurement.',
'<strong>Rolling windows are more honest than calendar month windows.</strong> A monthly SLO resets on the 1st — a bad first week is forgotten by month end. A rolling 30-day window means yesterday\'s incident still counts against today\'s budget. Rolling windows incentivise sustained reliability, not gaming the calendar.',
'<strong>Burn rate tells you how fast you are consuming the error budget.</strong> A burn rate of 1 means you will exactly exhaust the budget by the end of the SLO period. A burn rate of 2 means you exhaust it in half the period. Alert on high burn rates — not raw error rates — to catch budget exhaustion early enough to act.',
],
senior:[
'<strong>SLI is a ratio: good events / total events.</strong> Availability SLI: <code>non-5xx requests / total requests</code>. Latency SLI: <code>requests under 200ms / total requests</code>. The SLI is measured, not declared.',
'<strong>SLO is the target for the SLI over a rolling window.</strong> "99.9 % of requests will be non-5xx over a rolling 30-day window." That is 43.8 minutes of error budget per month — time you can spend on risky deploys, incidents, and experiments.',
'<strong>Error budget policy makes reliability decisions automatic.</strong> Define: if error budget burns below 50 %, slow down non-critical deploys. If it reaches 0 %, freeze all deployments until it refills. This removes the "should we deploy?" debate in the middle of an incident.',
'<strong>Multi-window burn rate is the correct alerting model for SLOs.</strong> A 1-hour window catches fast burns before they exhaust the budget. A 6-hour window catches slow burns that a 1-hour window normalises. Alert on both.',
],
bestPractices:[
{type:'do',   text:'<strong>Set SLOs based on what you actually achieve, not what you aspire to.</strong> An SLO you never meet is not a target — it is a chronic incident. Start with current performance; improve iteratively.'},
{type:'dont', text:'<strong>Do not set 100 % SLOs.</strong> 100 % availability is impossible and gives you zero budget to deploy anything safely.'},
{type:'warn', text:'<strong>SLOs require buy-in from product and leadership.</strong> A technical SLO that nobody acts on when breached is a measurement exercise, not a reliability programme.'},
],
examples:[
{title:'SLI calculation in PromQL',lang:'promql',code:`# Availability SLI (good requests / total requests)
1 - (
  sum(rate(http_requests_total{status=~"5.."}[30d]))
  /
  sum(rate(http_requests_total[30d]))
)

# Error budget remaining (% of 0.1% monthly budget spent)
(
  sum(increase(http_requests_total{status=~"5.."}[30d]))
  /
  sum(increase(http_requests_total[30d]))
) / 0.001  # 0.001 = 100% - 99.9% SLO`,note:'This gives you a value between 0 and 1 representing how much of your error budget you have consumed. Above 1 means you have breached the SLO for the month.'},
]}
]},

// ─────────────────────────────── 08 DEVOPS ───────────────────────────────────
{id:'devops',icon:'🚀',title:'DevOps & Infrastructure',skills:[
{id:'docker',name:'Docker & Containerisation',desc:'Build reproducible, portable, minimal containers — images that behave identically in dev, staging, and production.',
insight:'The value of containers is not portability — it is reproducibility. The same image that passed CI is the exact artifact deployed to production. No "works on my machine", no environment drift, no build-time differences between stages.',
levels:['junior','middle','senior'],
junior:[
'<strong>Layer caching: order instructions from least-changed to most-changed.</strong> <code>COPY go.mod go.sum ./</code> and <code>RUN go mod download</code> before <code>COPY . .</code>. Dependencies change rarely; source code changes constantly. Cache the expensive download step.',
'<strong>Always use a .dockerignore file.</strong> Without it, every <code>COPY . .</code> includes node_modules, .git, .env, and build artifacts in the build context — inflating image size and potentially including secrets.',
],
middle:[
'<strong>Multi-stage builds separate build-time from runtime dependencies.</strong> A Go binary compiled in a build stage with all dev tooling can be copied into a minimal runtime stage — no compiler, no source code, no build tools in the final image. The runtime image may be 200 MB smaller.',
'<strong>Run as non-root.</strong> <code>USER nobody</code> or create a dedicated app user. A container running as root that escapes containment is running as root on the host. Most applications have no reason to be root inside a container.',
'<strong>Pin base image versions precisely.</strong> <code>FROM golang:1.22.3-alpine3.19</code>, not <code>FROM golang:latest</code>. <code>latest</code> will silently update when you rebuild and can introduce breaking changes or new CVEs without a code change.',
],
senior:[
'<strong>Distroless or scratch images minimise attack surface.</strong> A Go binary in a scratch image has no shell, no package manager, no utilities an attacker could use if they gain code execution. The binary is the entire filesystem.',
'<strong>Sign images with cosign for supply chain security.</strong> A signed image with a verified provenance chain ensures that what you deploy is what CI built — not a tampered artifact injected between CI and the registry.',
],
bestPractices:[
{type:'do',   text:'<strong>Use multi-stage builds for all compiled languages.</strong> There is no reason to ship a Go binary with the Go compiler in the same image.'},
{type:'dont', text:'<strong>Never COPY sensitive files into an image.</strong> Even if you delete them in a later layer, they exist in the layer history and are extractable. Pass secrets at runtime.'},
{type:'warn', text:'<strong>Large image sizes slow CI and cold starts.</strong> A 2 GB image vs a 20 MB image means 100× slower pull time on every new pod. Size matters in Kubernetes.'},
],
examples:[
{title:'Multi-stage Dockerfile — Go',lang:'dockerfile',code:`<span class="kw">FROM</span> golang:1.22-alpine <span class="kw">AS</span> build
<span class="kw">WORKDIR</span> /app
<span class="cmt"># Cache dependencies separately from source</span>
<span class="kw">COPY</span> go.mod go.sum ./
<span class="kw">RUN</span> go mod download
<span class="kw">COPY</span> . .
<span class="kw">RUN</span> CGO_ENABLED=0 GOOS=linux go build \
    -ldflags="-w -s" \
    -o /bin/api ./cmd/api

<span class="cmt"># Minimal runtime: just the binary + CA certs</span>
<span class="kw">FROM</span> scratch
<span class="kw">COPY</span> --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/
<span class="kw">COPY</span> --from=build /bin/api /api
<span class="kw">EXPOSE</span> 8080
<span class="kw">ENTRYPOINT</span> ["/api"]`,note:'CGO_ENABLED=0 produces a fully static binary — no libc dependency, runs in scratch. -ldflags="-w -s" strips debug info, reducing binary size by ~30%. CA certs are needed for TLS connections to external services.'},
]},

{id:'kubernetes',name:'Kubernetes',desc:'Container orchestration — deploy, scale, and self-heal containerised workloads at scale.',
insight:'Kubernetes is a distributed operating system. It abstracts away which machine your container runs on and provides primitives for scheduling, networking, scaling, and self-healing. The learning curve is steep because the problem it solves is genuinely hard.',
levels:['junior','middle','senior'],
junior:[
'<strong>Pod is the smallest deployable unit — not a container.</strong> A Pod wraps one or more containers that share network and storage. A Deployment manages N identical Pod replicas. A Service gives the Pods a stable DNS name and IP.',
'<strong>Kubectl troubleshooting workflow: describe → logs → exec.</strong> <code>kubectl describe pod</code> shows events and state. <code>kubectl logs</code> shows stdout/stderr. <code>kubectl exec -it pod -- sh</code> gives you a shell inside the container. These three cover 90 % of debugging.',
'<strong>CrashLoopBackOff means the container starts and immediately crashes.</strong> Check <code>kubectl logs --previous</code> to see the output from the previous (crashed) instance. Common causes: missing env var, missing config, failed health check, panic on startup.',
],
middle:[
'<strong>Always set resource requests AND limits.</strong> Requests: what Kubernetes schedules on. Limits: the hard ceiling. A Pod with requests but no limits can consume all node memory and cause OOMKill events for other Pods on the same node.',
'<strong>Liveness vs readiness probes serve different purposes.</strong> Liveness: "is this container alive?" — failure triggers a restart. Readiness: "can this container serve traffic?" — failure removes it from the load balancer. A Pod that is starting up should fail readiness but pass liveness.',
'<strong>PodDisruptionBudget prevents all replicas from being taken down simultaneously.</strong> <code>minAvailable: 1</code> ensures at least one replica is always running during node drains and rolling updates. Without it, a node drain can take down your entire service.',
],
senior:[
'<strong>GitOps with ArgoCD: the cluster state is defined in Git.</strong> No manual kubectl apply in production. Git is the source of truth. ArgoCD reconciles the cluster state with the Git state continuously. Every change is a PR — reviewable, auditable, reversible.',
'<strong>Network policies for zero-trust pod-to-pod communication.</strong> By default, any pod can reach any other pod. A network policy with default-deny and explicit allow rules means a compromised pod cannot reach your database directly.',
],
bestPractices:[
{type:'do',   text:'<strong>Set both requests and limits for every container.</strong> Requests without limits means unbounded resource consumption. Limits without requests means poor scheduling decisions.'},
{type:'dont', text:'<strong>Do not run database workloads on Kubernetes unless you understand the operational implications.</strong> Stateful workloads in K8s require PersistentVolumes, StatefulSets, and careful upgrade planning. Managed DBs are often simpler.'},
{type:'warn', text:'<strong>imagePullPolicy: Always has performance implications.</strong> On every Pod restart, K8s checks the registry for a newer image. Use immutable tags (the image SHA) and imagePullPolicy: IfNotPresent.'},
],
examples:[
{title:'Production-ready Deployment — Go app',lang:'yaml',code:`apiVersion: apps/v1
kind: Deployment
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  template:
    spec:
      containers:
      - name: api
        image: registry/api:v1.2.3@sha256:abc123  <span class="cmt"># immutable reference</span>
        resources:
          requests: { cpu: 100m, memory: 128Mi }
          limits:   { cpu: 500m, memory: 512Mi }
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef: { name: db-secret, key: url }
        livenessProbe:
          httpGet: { path: /health, port: 8080 }
          initialDelaySeconds: 10
        readinessProbe:
          httpGet: { path: /ready, port: 8080 }
          initialDelaySeconds: 5`,note:'maxUnavailable: 0 ensures zero-downtime rolling updates — K8s adds one new Pod before removing one old Pod. The SHA digest pins the exact image layer — no "latest" drift.'},
]},

{id:'cicd',name:'CI/CD Pipelines',desc:'Automate build, test, and deploy — fast feedback on every commit, consistent deployments, safe rollbacks.',
insight:'CI is not about running tests automatically — it is about making the integration of code changes as frequent and safe as possible. CD is not about deploying automatically — it is about making deployments so routine and safe that they stop being events.',
levels:['junior','middle','senior'],
junior:[
'<strong>The pipeline must fail loudly and fast.</strong> A passing pipeline means nothing if tests are skipped or not run. Every merge to main must run the full test suite. Failures block the merge. No exceptions.',
'<strong>Cache dependencies aggressively.</strong> Re-downloading Go modules or npm packages on every CI run is waste. Cache the module cache between runs — a 5-minute build becomes 1 minute.',
],
middle:[
'<strong>Secrets in CI must come from the secrets manager, not YAML files.</strong> A GitHub Actions secret stored in repository settings is encrypted and not logged. A hardcoded token in the YAML file is exposed in every fork and pull request.',
'<strong>Run security checks in CI: SAST, dependency audit, container scan.</strong> govulncheck, Trivy, Semgrep. A vulnerability discovered in CI is fixed before it ships. A vulnerability discovered in production is an incident.',
'<strong>Build once, deploy many times.</strong> The same container image built in CI should be promoted from staging to production — not rebuilt. Rebuilding reintroduces non-determinism. Tag with the Git SHA and promote the SHA.',
],
senior:[
'<strong>DORA metrics measure delivery performance — track them.</strong> Deployment frequency, lead time to production, change failure rate, MTTR (mean time to restore). High performers deploy multiple times per day with < 1 hour lead time.',
'<strong>Progressive delivery decouples deploy from release.</strong> Deploy to 5 % of traffic with a feature flag off. Enable the flag for 5 % of users. Monitor. Expand. Roll back by flipping the flag — no redeployment required.',
],
bestPractices:[
{type:'do',   text:'<strong>Build the container image once and promote it.</strong> The image deployed to production is the exact bytes tested in CI.'},
{type:'dont', text:'<strong>Do not give CI broad cloud permissions.</strong> Use OIDC federation (GitHub Actions → AWS IAM role) with least-privilege policies. No static access keys in CI.'},
{type:'warn', text:'<strong>A passing CI pipeline is not evidence of correctness.</strong> Tests that always pass — even when the code is wrong — are worse than no tests: they create false confidence.'},
],
examples:[
{title:'GitHub Actions — Go CI pipeline',lang:'yaml',code:`name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with: { go-version: '1.22', cache: true }
      - run: go vet ./...
      - run: go test -race -coverprofile=coverage.out ./...
      - run: go tool cover -func=coverage.out

      - name: Vulnerability scan
        run: |
          go install golang.org/x/vuln/cmd/govulncheck@latest
          govulncheck ./...

      - name: Build image
        run: docker build -t api:$\${{ github.sha }} .

      - name: Scan image
        uses: aquasecurity/trivy-action@master
        with: { image-ref: "api:$\${{ github.sha }}", severity: CRITICAL, exit-code: '1' }`,note:'-race detects race conditions at test time — critical for concurrent Go code. cache: true caches the Go module download between runs — significant speedup for dependency-heavy projects.'},
]},

{id:'iac',name:'Infrastructure as Code',desc:'Terraform and Pulumi — define infrastructure in version-controlled, peer-reviewed, reproducible code.',
insight:'The difference between IaC and manual infrastructure is the same as the difference between source code and a compiled binary. Infrastructure defined as code can be reviewed, tested, versioned, reproduced, and audited. Manual infrastructure is a snapshot of someone\'s memory.',
levels:['junior','middle','senior'],
junior:[
'<strong>Infrastructure as Code means every resource is declared in a version-controlled file.</strong> A Terraform file describes an S3 bucket, RDS instance, or security group. Running <code>terraform apply</code> creates or updates those resources to match the declaration. The file is the single source of truth — not someone\'s memory or the AWS console.',
'<strong>Version-control infrastructure the same way you version application code.</strong> Every infrastructure change is a commit. Changes go through pull request review. Rollbacks are git reverts. "Who changed the security group and when?" — git blame tells you, not a manual audit trail.',
'<strong>Run <code>terraform plan</code> before every <code>terraform apply</code> — always.</strong> The plan shows exactly what will be created, modified, or destroyed. Never apply without reading the plan output. A plan that says "destroy 1 production database" should be reviewed and rejected before apply, not after.',
],
middle:[
'<strong>Remote state with locking is mandatory for team use.</strong> S3 + DynamoDB for Terraform state. Without locking, two simultaneous applies corrupt the state file. Without remote storage, state is on one developer\'s laptop — a single point of failure.',
'<strong>Plan in CI on PRs; apply on merge to main.</strong> The plan output shows exactly what will change before it happens. PR reviewers can catch "accidentally destroy the production database" before it is applied. Apply only after human review.',
'<strong>Modules are the unit of reuse.</strong> A <code>web-service</code> module encapsulates the ECS task, IAM role, load balancer target group, and CloudWatch log group. Callers provide name and image — infrastructure details are hidden.',
],
senior:[
'<strong>Policy as code enforces guardrails at plan time.</strong> tfsec, checkov, or OPA Conftest lint Terraform plans for security misconfigurations — unencrypted S3 buckets, public-facing security groups, missing tags — before apply.',
'<strong>Drift detection reveals infrastructure that diverged from code.</strong> Someone made a manual change to a security group in the AWS console. The next terraform plan shows the drift. Treat drift as a bug: revert the manual change or codify it.',
],
bestPractices:[
{type:'do',   text:'<strong>Tag every resource with environment, team, and cost centre.</strong> Without tags, cost attribution is impossible and security auditing is incomplete.'},
{type:'dont', text:'<strong>Never commit terraform.tfstate to git.</strong> State files contain plaintext secrets. Use remote state (S3, Terraform Cloud) with encryption at rest.'},
{type:'warn', text:'<strong>terraform destroy in the wrong directory is catastrophic.</strong> Use workspaces or separate directories per environment. Require MFA for production applies.'},
],
examples:[
{title:'Terraform module — Go app on ECS',lang:'hcl',code:`module "order-api" {
  source     = "./modules/ecs-service"
  name       = "order-api"
  image      = "123456789.dkr.ecr.us-east-1.amazonaws.com/order-api:v1.2.3"
  cpu        = 256
  memory     = 512
  port       = 8080
  env_vars = {
    LOG_LEVEL    = "info"
    DATABASE_URL = data.aws_secretsmanager_secret_version.db.secret_string
  }
  min_capacity = 2
  max_capacity = 20
  cluster_arn  = module.cluster.arn
  vpc_id       = module.vpc.id
}`,note:'The module caller specifies intent (name, image, port, scale range). Implementation details (IAM roles, security groups, target group, service discovery) are hidden inside the module — callers do not need to understand ECS internals.'},
]},

{id:'cloud',name:'Cloud Platforms',desc:'AWS, GCP, Azure — managed services, IAM, networking, and the economics of running production infrastructure.',
insight:'The cloud is not a cheaper data centre — it is a set of managed services you rent instead of operating. The economic argument for cloud is that managed RDS, managed Kafka, and managed Kubernetes cost more per unit than self-hosted, but cost far less in engineering time. The trade-off is valid only if you are actually using managed services and not running everything on EC2.',
levels:['junior','middle','senior'],
junior:[
'<strong>IAM least privilege from day one.</strong> Never use the root account. Never use access keys in running code — use IAM roles for EC2, ECS task roles, Lambda execution roles. The principle of least privilege is not optional.',
'<strong>Deploy across multiple availability zones.</strong> A single AZ deployment will experience downtime when AWS has an AZ event. Two AZs with a load balancer gives you AZ-level redundancy for the cost of an extra instance.',
],
middle:[
'<strong>VPC subnets are not optional — they are your network boundary.</strong> Public subnets for load balancers. Private subnets for application servers. Isolated subnets for databases. Security groups control traffic between layers. Databases should never be in a public subnet.',
'<strong>Use managed services for non-differentiating workloads.</strong> RDS instead of self-managed Postgres on EC2. MSK instead of self-managed Kafka. ElastiCache instead of Redis on EC2. The managed service operational overhead is lower; your differentiation is in your application, not in operating databases.',
'<strong>Cost visibility requires tagging discipline.</strong> Tag every resource with team, environment, and application. Use AWS Cost Explorer or GCP Billing to attribute costs. Without tags, you cannot answer "how much does the order service cost to run?".',
],
senior:[
'<strong>Multi-region is an architecture decision, not a deployment detail.</strong> Active-active multi-region requires globally consistent data (Spanner, CockroachDB, DynamoDB global tables) or carefully designed eventual consistency. Active-passive multi-region requires a clear RTO/RPO target and tested failover procedures.',
'<strong>FinOps: match instance type to workload type.</strong> On-demand for variable, unpredictable workloads. Reserved instances for stable baseline. Spot for batch and fault-tolerant workloads. A FinOps programme targeting 30 % cost reduction on a $1M cloud bill funds two engineers.',
],
bestPractices:[
{type:'do',   text:'<strong>Use OIDC federation for CI/CD to cloud — no static access keys.</strong> GitHub Actions can assume an AWS role via OIDC without storing any credentials.'},
{type:'dont', text:'<strong>Never put a database in a public subnet.</strong> A publicly accessible RDS instance is an internet-facing attack surface. Always use private subnets for data tier.'},
{type:'warn', text:'<strong>Cloud egress costs are invisible until they are not.</strong> Transferring 1 TB of data out of AWS costs ~$90. Log queries, backups, and inter-region replication add up quickly. Audit egress before it becomes a surprise line item.'},
],
examples:[
{title:'OIDC federation: GitHub Actions → AWS — no keys',lang:'yaml',code:`permissions:
  id-token: write
  contents: read

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789:role/github-actions-deploy
          aws-region: us-east-1
          <span class="cmt"># No access key or secret — OIDC token exchanged for temporary credentials</span>
      - run: aws ecs update-service --cluster prod --service order-api --force-new-deployment`,note:'The IAM role has a trust policy that allows GitHub Actions OIDC tokens from your specific repo. No long-lived credentials exist anywhere. Temporary credentials expire after 1 hour.'},
]}
]}
]
