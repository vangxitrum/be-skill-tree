import type { ContentEnrichment } from '../lib/types'

export const ENRICHMENT_1: Record<string, ContentEnrichment> = {
  rest: {
    productionScenario: 'A payments team must add partial refunds without breaking mobile clients pinned to the existing charge representation. They choose a subordinate refund resource, idempotent creation, and an additive response change rather than turning the charge endpoint into an action RPC.',
    failureModes: [
      'Reusing POST without an idempotency key after a client timeout creates two refunds and forces financial reconciliation.',
      'Changing an optional response field to required causes older generated clients to reject otherwise successful responses.',
      'Returning a validation failure as HTTP 200 makes gateways record success and prevents retry policies from distinguishing caller errors.',
    ],
    checklist: [
      'Map each operation to a stable resource URI and the HTTP method semantics defined for it.',
      'Document success and error status codes with a consistent machine-readable error body.',
      'Exercise write retries with the same idempotency key and confirm only one side effect occurs.',
      'Run an automated breaking-change comparison against the currently published contract.',
    ],
    references: [
      { title: 'RFC 9110: HTTP Semantics', url: 'https://www.rfc-editor.org/rfc/rfc9110.html' },
      { title: 'OpenAPI Specification 3.1.1', url: 'https://spec.openapis.org/oas/v3.1.1.html' },
    ],
  },
  graphql: {
    productionScenario: 'A catalog query that loads 200 products suddenly issues 401 database calls after seller and inventory fields are added. The team must decide where to batch resolvers and how much query complexity to permit before reopening the endpoint.',
    failureModes: [
      'Resolving each product relation independently creates an N+1 query storm and exhausts the database pool.',
      'Allowing recursive fragments without depth or cost controls lets one request monopolize CPU and backend connections.',
      'Removing a deprecated field before checking registered consumers breaks deployed clients at runtime.',
    ],
    checklist: [
      'Capture resolver-level query counts for representative nested list operations.',
      'Set and test maximum depth, aliases, list sizes, and aggregate operation cost.',
      'Authorize access at every sensitive field rather than only at the operation entry point.',
      'Check schema changes against observed or registered client operations before deployment.',
    ],
    references: [
      { title: 'GraphQL Specification', url: 'https://spec.graphql.org/October2021/' },
      { title: 'OWASP GraphQL Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html' },
    ],
  },
  grpc: {
    productionScenario: 'An inventory service must rename a protobuf field while warehouse clients are upgraded over several weeks. Engineers retain the wire number, reserve removed identifiers, and set deadlines so mixed-version calls fail predictably rather than corrupting messages.',
    failureModes: [
      'Reusing a retired field number makes old clients decode unrelated data under the former meaning.',
      'Omitting client deadlines leaves calls pinned to an unhealthy backend until workers and sockets are exhausted.',
      'Retrying a non-idempotent RPC after an ambiguous transport failure applies the same stock adjustment twice.',
    ],
    checklist: [
      'Run protobuf linting and wire-compatibility checks against the released schema.',
      'Reserve every removed field name and number instead of recycling either value.',
      'Propagate bounded deadlines and cancellation through interceptors to downstream work.',
      'Test retry behavior separately for idempotent and side-effecting RPC methods.',
    ],
    references: [
      { title: 'Protocol Buffers Language Guide', url: 'https://protobuf.dev/programming-guides/proto3/' },
      { title: 'gRPC Core Concepts', url: 'https://grpc.io/docs/what-is-grpc/core-concepts/' },
    ],
  },
  websockets: {
    productionScenario: 'During a rolling chat deployment, half the users remain connected to old nodes while new nodes receive room events. The team introduces broker-backed fan-out, connection draining, heartbeats, and sequence numbers before attempting another release.',
    failureModes: [
      'Keeping room membership only in process causes messages to disappear whenever publisher and subscriber land on different nodes.',
      'Writing indefinitely to a slow client fills buffers and leaks a blocked goroutine or event-loop task per connection.',
      'Trusting credentials supplied after subscription exposes initial events before authorization completes.',
    ],
    checklist: [
      'Authenticate the upgrade or stream request before registering any subscription.',
      'Bound outbound queues and define whether overload disconnects, drops, or coalesces messages.',
      'Verify ping, pong, idle timeout, reconnect, and last-event recovery behavior under packet loss.',
      'Drain live connections and preserve cross-node fan-out during a rolling restart test.',
    ],
    references: [
      { title: 'RFC 6455: The WebSocket Protocol', url: 'https://www.rfc-editor.org/rfc/rfc6455.html' },
      { title: 'HTML Living Standard: Server-sent events', url: 'https://html.spec.whatwg.org/multipage/server-sent-events.html' },
    ],
  },
  'rate-limiting': {
    productionScenario: 'A reporting customer starts 5,000 exports at the minute boundary and saturates shared workers despite staying within a fixed-window quota. Operators must switch to a burst-aware policy and decide whether degraded storage should fail open for reads or closed for expensive jobs.',
    failureModes: [
      'Keying only by source IP throttles unrelated users behind corporate NAT and leaves distributed attackers unaffected.',
      'Separating counter increment from expiry leaves immortal quota keys after a crash and permanently blocks callers.',
      'Sending 429 without retry timing triggers immediate client retry loops that amplify the overload.',
    ],
    checklist: [
      'Choose an authenticated quota key and document any fallback used before authentication.',
      'Test boundary bursts, concurrent increments, clock skew, and limiter-store outages.',
      'Return 429 with Retry-After and standardized limit, remaining, and reset fields.',
      'Alert on rejection rate by route and tenant before legitimate traffic is broadly denied.',
    ],
    references: [
      { title: 'RFC 6585: Additional HTTP Status Codes', url: 'https://www.rfc-editor.org/rfc/rfc6585.html' },
      { title: 'RFC 9331: RateLimit Fields for HTTP', url: 'https://www.rfc-editor.org/rfc/rfc9331.html' },
    ],
  },
  'api-docs': {
    productionScenario: 'A partner generates a client from an OpenAPI document that says an amount is a floating-point number, while production accepts integer cents only. The API team corrects the schema, adds examples and contract tests, and treats future documentation drift as a release failure.',
    failureModes: [
      'Generating documentation from annotations after implementation omits uncommon error paths and misleads client generators.',
      'Publishing examples with fake enum values teaches integrations to send requests the server rejects.',
      'Deleting an operation from the specification without a sunset process strands consumers with no migration signal.',
    ],
    checklist: [
      'Validate the OpenAPI document and resolve every reference in CI.',
      'Describe units, formats, nullability, bounds, enums, and examples for nontrivial fields.',
      'Compare documented requests and responses with traffic-level contract tests against the running service.',
      'Publish deprecation and sunset information alongside a tested replacement workflow.',
    ],
    references: [
      { title: 'OpenAPI Specification 3.1.1', url: 'https://spec.openapis.org/oas/v3.1.1.html' },
      { title: 'RFC 9745: The Deprecation HTTP Response Header Field', url: 'https://www.rfc-editor.org/rfc/rfc9745.html' },
    ],
  },
  'session-auth': {
    productionScenario: 'Support confirms an account takeover while the attacker still has an active browser session on another device. The incident response path must revoke all server-side sessions immediately, rotate the login session identifier, and retain enough metadata to identify the suspicious device.',
    failureModes: [
      'Keeping the pre-login identifier enables session fixation because an attacker can reuse a session ID they planted earlier.',
      'Setting SameSite=None without Secure causes modern browsers to reject the cookie and creates environment-specific login failures.',
      'Storing sessions in one application process logs users out on restart and makes authentication depend on load-balancer affinity.',
    ],
    checklist: [
      'Set Secure, HttpOnly, an intentional SameSite mode, a narrow Path, and bounded expiry on the cookie.',
      'Regenerate the session identifier after login and every privilege elevation.',
      'Test logout, password reset, and account lockout for immediate revocation across all nodes.',
      'Protect every state-changing cookie-authenticated request against cross-site request forgery.',
    ],
    references: [
      { title: 'RFC 6265: HTTP State Management Mechanism', url: 'https://www.rfc-editor.org/rfc/rfc6265.html' },
      { title: 'OWASP Session Management Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html' },
    ],
  },
  jwt: {
    productionScenario: 'After a signing key leak, three services continue accepting tokens cached under the compromised key ID. The security team must publish a replacement key, bound verifier cache lifetime, revoke refresh-token families, and measure when every old access token becomes unusable.',
    failureModes: [
      'Selecting verification behavior from the untrusted alg header permits algorithm confusion and forged claims.',
      'Checking the signature but not issuer and audience lets a valid token minted for another service authorize requests here.',
      'Issuing long-lived bearer tokens without a revocation strategy extends a single theft into weeks of unauthorized access.',
    ],
    checklist: [
      'Pin allowed algorithms and resolve keys only from trusted issuer configuration.',
      'Validate exp, nbf, iss, aud, and application-required claims with a small documented clock tolerance.',
      'Rotate signing keys through distinct key IDs and test verifier refresh before retiring the old key.',
      'Exercise refresh-token reuse detection and confirm it invalidates the complete token family.',
    ],
    references: [
      { title: 'RFC 7519: JSON Web Token', url: 'https://www.rfc-editor.org/rfc/rfc7519.html' },
      { title: 'RFC 8725: JSON Web Token Best Current Practices', url: 'https://www.rfc-editor.org/rfc/rfc8725.html' },
    ],
  },
  oauth: {
    productionScenario: 'A native application receives an authorization code through a custom URI that another installed app can claim. The identity team mandates Authorization Code with PKCE, exact redirect matching, and nonce validation before expanding the login rollout.',
    failureModes: [
      'Accepting wildcard redirect URIs sends authorization codes to attacker-controlled endpoints.',
      'Omitting PKCE allows a party that intercepts a public-client authorization code to redeem it first.',
      'Using an access token as local identity confuses audience and token purpose, potentially authenticating the wrong subject.',
    ],
    checklist: [
      'Use Authorization Code with an S256 PKCE challenge for every user-facing client.',
      'Match registered redirect URIs exactly and bind callback state to the initiating browser session.',
      'Validate ID token signature, issuer, audience, expiry, and nonce before creating a session.',
      'Request the narrowest scopes and test consent, denial, refresh, logout, and provider error paths.',
    ],
    references: [
      { title: 'RFC 9700: Best Current Practice for OAuth 2.0 Security', url: 'https://www.rfc-editor.org/rfc/rfc9700.html' },
      { title: 'OpenID Connect Core 1.0', url: 'https://openid.net/specs/openid-connect-core-1_0.html' },
    ],
  },
  'api-keys': {
    productionScenario: 'A CI log accidentally exposes a production shipping key used by dozens of jobs. Platform engineers need to identify the credential from its prefix, revoke it without scanning plaintext secrets, issue a scoped replacement, and prove which calls used the leaked key.',
    failureModes: [
      'Persisting raw keys turns a read-only database leak into immediate authenticated API access.',
      'Logging the Authorization header copies credentials into long-retained and widely accessible observability systems.',
      'Granting every key account-wide privileges lets a compromised reporting integration mutate production resources.',
    ],
    checklist: [
      'Generate at least 256 random bits and reveal the complete credential only at creation.',
      'Store a lookup prefix plus a cryptographic hash, never the recoverable key value.',
      'Enforce per-key scopes, environment boundaries, expiry, and optional network restrictions centrally.',
      'Audit issuance, use, rotation, and revocation while redacting credentials from all telemetry.',
    ],
    references: [
      { title: 'OWASP REST Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html' },
      { title: 'NIST SP 800-63B: Authentication and Lifecycle Management', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' },
    ],
  },
  rbac: {
    productionScenario: 'A tenant administrator discovers that changing the numeric invoice ID in an approved request retrieves another company\'s invoice. The authorization review must decide ownership at the resource level, preserve tenant isolation in policy inputs, and add deny-path tests beyond coarse role checks.',
    failureModes: [
      'Checking only that a caller has the member role permits insecure direct object references across owners or tenants.',
      'Caching allow decisions without policy version and resource attributes keeps revoked privileges effective.',
      'Defaulting to allow when the policy service times out turns an availability incident into unauthorized access.',
    ],
    checklist: [
      'Define subject, action, resource, and contextual attributes for each protected operation.',
      'Apply authorization after loading the target resource so ownership and tenant data are available.',
      'Test cross-tenant identifiers, revoked grants, inherited relationships, and explicit deny rules.',
      'Record policy version and decision metadata without logging sensitive resource contents.',
    ],
    references: [
      { title: 'NIST Role Based Access Control', url: 'https://csrc.nist.gov/projects/role-based-access-control' },
      { title: 'OWASP Authorization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' },
    ],
  },
  mfa: {
    productionScenario: 'Attackers use a reverse proxy to relay employee passwords and TOTP codes into a payroll portal in real time. Security leadership must move privileged users to origin-bound WebAuthn credentials while preserving controlled recovery for lost authenticators.',
    failureModes: [
      'Treating two knowledge factors such as password and security question as MFA provides no resistance to credential theft.',
      'Storing TOTP seeds in plaintext lets a database thief generate the same one-time codes as enrolled devices.',
      'Allowing help-desk recovery with weak identity proofing gives attackers an easier bypass than defeating the second factor.',
    ],
    checklist: [
      'Prefer phishing-resistant WebAuthn for administrators and high-impact operations.',
      'Encrypt TOTP seeds separately, limit clock windows, and reject replay of an accepted code.',
      'Hash single-use recovery codes and notify the account through an independent channel when one is consumed.',
      'Require step-up authentication before credential, payout, or recovery-setting changes.',
    ],
    references: [
      { title: 'Web Authentication: An API for accessing Public Key Credentials Level 3', url: 'https://www.w3.org/TR/webauthn-3/' },
      { title: 'NIST SP 800-63B: Authentication and Lifecycle Management', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' },
    ],
  },
  sql: {
    productionScenario: 'Finance asks for customers whose settled invoice total exceeded a threshold last quarter, excluding reversed payments. The engineer must place predicates and joins so missing adjustments do not remove customers or multiply invoice amounts.',
    failureModes: [
      'Joining two one-to-many tables before aggregation multiplies rows and overstates monetary totals.',
      'Comparing nullable columns with ordinary equality silently excludes UNKNOWN results from the report.',
      'Interpolating user input into a query changes its parse structure and enables SQL injection.',
    ],
    checklist: [
      'Write expected rows for duplicates, NULL values, and unmatched joins before finalizing the query.',
      'Bind every external value through parameters rather than constructing SQL text.',
      'Inspect the execution plan and actual row counts using production-shaped data.',
      'Wrap related writes in a transaction and verify constraints enforce domain invariants.',
    ],
    references: [
      { title: 'PostgreSQL Documentation: Queries', url: 'https://www.postgresql.org/docs/current/queries.html' },
      { title: 'OWASP SQL Injection Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html' },
    ],
  },
  nosql: {
    productionScenario: 'A product team expects to fetch a customer\'s latest device readings by time range at 50,000 writes per second. Architects must choose partition and sort keys from that access pattern rather than copy a normalized relational schema into documents.',
    failureModes: [
      'Using tenant ID alone as a partition key concentrates a large customer on one shard and throttles otherwise idle capacity.',
      'Embedding an unbounded event history grows documents beyond storage limits and makes every update increasingly expensive.',
      'Assuming cross-document atomicity without enabling a supported transaction exposes partially applied business changes.',
    ],
    checklist: [
      'List required reads, writes, ordering, and consistency before selecting the data model.',
      'Estimate key cardinality and traffic skew using the largest expected tenants.',
      'Bound embedded collections and specify archival or bucketing behavior.',
      'Test conditional writes, retry semantics, and consistency under concurrent updates.',
    ],
    references: [
      { title: 'Amazon DynamoDB Developer Guide: Best practices for partition keys', url: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html' },
      { title: 'MongoDB Manual: Data Modeling', url: 'https://www.mongodb.com/docs/manual/data-modeling/' },
    ],
  },
  indexing: {
    productionScenario: 'A support search filters by tenant and status, orders by creation time, and now scans millions of tickets after growth. The database team must choose column order and evaluate write amplification instead of adding separate indexes for each predicate.',
    failureModes: [
      'Placing a low-selectivity column alone in an index still reads most table entries and adds write overhead.',
      'Building overlapping indexes for every query slows inserts, consumes cache, and lengthens maintenance operations.',
      'Ignoring expression or collation differences prevents the planner from using an apparently matching index.',
    ],
    checklist: [
      'Capture the exact predicate, ordering, projected columns, and observed data distribution.',
      'Compare estimated and actual rows in the execution plan before and after the candidate index.',
      'Measure insert, update, storage, and vacuum costs under representative write load.',
      'Review unused and redundant indexes periodically using database statistics.',
    ],
    references: [
      { title: 'PostgreSQL Documentation: Indexes', url: 'https://www.postgresql.org/docs/current/indexes.html' },
      { title: 'SQLite Query Planning', url: 'https://www.sqlite.org/queryplanner.html' },
    ],
  },
  transactions: {
    productionScenario: 'Two checkout requests observe the final unit in stock and both attempt to reserve it. The team must select locking or serializable retry behavior that preserves the inventory invariant without holding a transaction open across payment network calls.',
    failureModes: [
      'Read-then-write logic at weak isolation loses one concurrent update and oversells inventory.',
      'Performing remote API calls inside a transaction holds locks while waiting and causes a queue of blocked sessions.',
      'Retrying a serialization failure without replaying the whole transaction uses stale intermediate decisions.',
    ],
    checklist: [
      'State the invariant and identify which concurrent anomaly could violate it.',
      'Keep transaction boundaries short and exclude user interaction or network calls.',
      'Handle deadlock and serialization errors by retrying the complete idempotent unit of work.',
      'Run concurrent tests that force conflicting reads and writes at the configured isolation level.',
    ],
    references: [
      { title: 'PostgreSQL Documentation: Transaction Isolation', url: 'https://www.postgresql.org/docs/current/transaction-iso.html' },
      { title: 'PostgreSQL Documentation: Explicit Locking', url: 'https://www.postgresql.org/docs/current/explicit-locking.html' },
    ],
  },
  migrations: {
    productionScenario: 'A zero-downtime release replaces a required customer name with separate given and family name columns while old application pods remain live. Engineers sequence nullable additions, backfill, dual-compatible reads, constraint validation, and later cleanup across independent deployments.',
    failureModes: [
      'Renaming or dropping a column before all old instances drain makes their queries fail during the rollout.',
      'Adding a validated constraint through a full table rewrite locks a hot table and stalls production traffic.',
      'Running an unthrottled backfill floods replicas and expands the transaction log until recovery objectives are missed.',
    ],
    checklist: [
      'Separate expand, backfill, validation, application cutover, and contract into deployable phases.',
      'Confirm old and new application versions can operate against every intermediate schema.',
      'Benchmark lock duration and rewrite behavior on production-scale data before release.',
      'Throttle and checkpoint backfills while monitoring replication lag and database load.',
    ],
    references: [
      { title: 'PostgreSQL Documentation: ALTER TABLE', url: 'https://www.postgresql.org/docs/current/sql-altertable.html' },
      { title: 'PostgreSQL Documentation: Constraints', url: 'https://www.postgresql.org/docs/current/ddl-constraints.html' },
    ],
  },
  replication: {
    productionScenario: 'After promoting a lagging replica during a regional outage, users report recently confirmed orders missing and duplicate order numbers after writes resume. Operators must define acceptable data loss, promotion fencing, and shard-key routing before calling the topology highly available.',
    failureModes: [
      'Promoting an asynchronous replica beyond the accepted recovery point loses acknowledged writes.',
      'Failing to fence the former primary permits split-brain writes that cannot be merged safely.',
      'Choosing a monotonically increasing shard key directs all new records to one shard and caps write throughput.',
    ],
    checklist: [
      'Document acknowledgment, lag, recovery point, and recovery time guarantees for each failure class.',
      'Automate promotion with quorum and fencing, then rehearse it under network partition.',
      'Measure shard-key cardinality, distribution, growth direction, and query targeting.',
      'Verify backups and point-in-time recovery independently of replica availability.',
    ],
    references: [
      { title: 'PostgreSQL Documentation: Warm Standby and Replication', url: 'https://www.postgresql.org/docs/current/warm-standby.html' },
      { title: 'MongoDB Manual: Sharding', url: 'https://www.mongodb.com/docs/manual/sharding/' },
    ],
  },
  'connection-pooling': {
    productionScenario: 'Autoscaling triples API pods during a sale, and each pod opens its configured maximum of 100 database sessions. The aggregate exceeds the server limit, so the team must budget pool sizes globally and bound queueing rather than treating each process in isolation.',
    failureModes: [
      'Multiplying a generous per-instance pool by autoscaled replicas exhausts database connection slots during peak demand.',
      'Leaving acquisition waits unbounded converts pool saturation into requests hanging until upstream timeouts cascade.',
      'Returning sessions with open transactions leaks locks and request-local state into the next borrower.',
    ],
    checklist: [
      'Derive per-instance limits from the database budget, reserve, and maximum replica count.',
      'Set finite acquisition, query, idle, and lifetime bounds below request deadlines.',
      'Rollback and reset connection state before returning every session to the pool.',
      'Monitor active, idle, queued, timed-out, and churned connections during load tests.',
    ],
    references: [
      { title: 'PostgreSQL Documentation: Connections and Authentication', url: 'https://www.postgresql.org/docs/current/runtime-config-connection.html' },
      { title: 'PgBouncer Documentation: Config', url: 'https://www.pgbouncer.org/config.html' },
    ],
  },
  redis: {
    productionScenario: 'A Redis primary restarts while workers use SET NX locks to protect invoice generation, and an expired lock is acquired by another worker. The team must decide whether the task tolerates duplicate execution and add ownership-safe release rather than assuming Redis creates linearizable business transactions.',
    failureModes: [
      'Deleting a lock without comparing its owner token can release a newer worker\'s valid lock.',
      'Using unbounded keys without eviction planning consumes memory until writes fail or important cache entries churn.',
      'Relying on Pub/Sub for durable jobs loses messages whenever consumers disconnect.',
    ],
    checklist: [
      'Assign TTLs and an explicit eviction consequence to every transient key family.',
      'Use atomic commands or server-side scripts for multi-step state transitions.',
      'Match Pub/Sub, Streams, lists, or sorted sets to the required durability and ordering.',
      'Exercise failover, memory pressure, slow commands, and duplicate processing in staging.',
    ],
    references: [
      { title: 'Redis Documentation: Data types', url: 'https://redis.io/docs/latest/develop/data-types/' },
      { title: 'Redis Documentation: Distributed Locks with Redis', url: 'https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/' },
    ],
  },
  'cache-patterns': {
    productionScenario: 'A user changes an address, immediately reads stale data from cache, and a shipment is created with the old destination. The service owners must choose write-through or explicit invalidation for address reads while allowing stale-while-revalidate only for low-risk catalog content.',
    failureModes: [
      'Updating the database without invalidating cache serves obsolete values until TTL expiry.',
      'Writing cache before the database succeeds exposes state that never became authoritative.',
      'Caching missing records too long hides newly created resources and appears as a persistent outage.',
    ],
    checklist: [
      'Classify each cached value by staleness tolerance and source-of-truth ownership.',
      'Define write ordering, invalidation trigger, TTL, and failure behavior for the selected pattern.',
      'Version cache keys when serialized shape or interpretation changes.',
      'Test concurrent reads around writes, deletion, negative caching, and cache outages.',
    ],
    references: [
      { title: 'AWS Prescriptive Guidance: Caching patterns', url: 'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/caching-patterns.html' },
      { title: 'Azure Architecture Center: Cache-Aside pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside' },
    ],
  },
  cdn: {
    productionScenario: 'A personalized dashboard response is accidentally cached at the edge and shown to another logged-in user. The incident review must correct Cache-Control and Vary behavior, purge affected objects, and separate immutable public assets from private account responses.',
    failureModes: [
      'Marking authenticated content public lets a shared cache replay one user\'s response to another.',
      'Omitting Vary for representation-driving headers serves compressed, localized, or negotiated content to incompatible clients.',
      'Deploying mutable assets under stable URLs leaves browsers and edge nodes serving old code after the origin changes.',
    ],
    checklist: [
      'Set explicit public, private, no-store, max-age, and shared-max-age directives by response class.',
      'Include only necessary representation selectors in Vary and test the resulting cache key.',
      'Use content-hashed URLs plus long immutable lifetimes for versioned static assets.',
      'Verify Age, validators, revalidation, purge, and authenticated responses through the actual CDN.',
    ],
    references: [
      { title: 'RFC 9111: HTTP Caching', url: 'https://www.rfc-editor.org/rfc/rfc9111.html' },
      { title: 'RFC 5861: HTTP Cache-Control Extensions for Stale Content', url: 'https://www.rfc-editor.org/rfc/rfc5861.html' },
    ],
  },
  'distributed-cache': {
    productionScenario: 'Adding Redis Cluster nodes during peak traffic moves hash slots while application clients continue using stale topology data. The platform team must confirm redirection handling, multi-key slot affinity, and replica consistency before scaling the cache online.',
    failureModes: [
      'Issuing a multi-key operation across different hash slots fails at runtime despite each individual key being valid.',
      'Reading immediately from an asynchronous replica after a primary write returns older state and violates read-your-writes assumptions.',
      'Treating cache node loss as fatal turns a performance layer into a hard application availability dependency.',
    ],
    checklist: [
      'Design key hash tags for operations that truly require same-slot atomicity.',
      'Use a cluster-aware client and test MOVED, ASK, failover, and topology refresh behavior.',
      'Specify whether each read permits replica lag, stale values, or origin fallback.',
      'Load-test resharding and node loss while tracking hit rate, latency, and origin amplification.',
    ],
    references: [
      { title: 'Redis Documentation: Redis Cluster specification', url: 'https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/' },
      { title: 'Redis Documentation: Scale with Redis Cluster', url: 'https://redis.io/docs/latest/operate/oss_and_stack/management/scaling/' },
    ],
  },
  'cache-stampede': {
    productionScenario: 'A celebrity profile key expires during a live broadcast and 20,000 requests simultaneously query the same database row. Engineers must combine jittered freshness, single-flight regeneration, and bounded stale serving so one expiration cannot overload the origin.',
    failureModes: [
      'Giving correlated hot keys the same TTL synchronizes expiration and creates a broad regeneration spike.',
      'Using a regeneration lock without expiry leaves the item permanently stale after the lock holder crashes.',
      'Making every waiter block behind one slow refresh causes request timeouts even though a slightly stale value was safe.',
    ],
    checklist: [
      'Add randomized TTL jitter based on traffic concentration and regeneration cost.',
      'Permit only one bounded refresh per key and verify lock ownership on release.',
      'Define stale-while-revalidate and stale-if-error windows from business tolerance.',
      'Simulate simultaneous expiry of hot keys and measure origin fan-out and waiter latency.',
    ],
    references: [
      { title: 'RFC 5861: HTTP Cache-Control Extensions for Stale Content', url: 'https://www.rfc-editor.org/rfc/rfc5861.html' },
      { title: 'Cloudflare Cache Docs: Revalidation', url: 'https://developers.cloudflare.com/cache/concepts/revalidation/' },
    ],
  },
}
