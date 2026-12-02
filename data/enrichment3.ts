import type { ContentEnrichment } from '../lib/types'

export const ENRICHMENT_3: Record<string, ContentEnrichment> = {
  scalability: {
    productionScenario: 'A ticketing service expects a tenfold burst when concert sales open, with inventory writes concentrated on a few rows. The team load-tests the checkout path, isolates inventory contention, caches catalog reads, and sheds recommendation traffic before scaling stateless API instances.',
    failureModes: [
      'Scaling application replicas while PostgreSQL is saturated increases connection pressure and turns slow queries into a wider outage.',
      'Caching inventory without bounded staleness serves unavailable seats and causes overselling at checkout.',
      'Allowing unbounded queues during overload exhausts memory and converts a recoverable capacity limit into process crashes.',
    ],
    checklist: [
      'Measure CPU, database connections, queue depth, and tail latency at the expected peak rate.',
      'Set explicit concurrency limits and load-shedding priorities for every synchronous dependency.',
      'Verify stateless instances can be added and removed without losing sessions or in-flight work.',
      'Document the next bottleneck and the capacity threshold that triggers remediation.',
    ],
    references: [
      { title: 'Google SRE Book: Handling Overload', url: 'https://sre.google/sre-book/handling-overload/' },
      { title: 'AWS Well-Architected Framework: Performance Efficiency Pillar', url: 'https://docs.aws.amazon.com/wellarchitected/latest/performance-efficiency-pillar/welcome.html' },
    ],
  },
  'capacity-estimation': {
    productionScenario: 'A storage network coordinator handled only ~30 write RPS, yet downloads took 15 s. Phase tracing showed 97% of the time in the coordinator, spent on ECDSA order-limit signing that cost 25-31 ms per signature on that host instead of ~30 us. At ~1,890 signatures/s peak that is ~47 cores of work. The team rebuilt the capacity table with measured unit costs, cached signed limits, capped pieces per download from 80 to 38 and parallelised signing.',
    failureModes: [
      'Estimating only average RPS hides the 3-5x daily peak, so the system is sized for traffic it never sees at the worst hour.',
      'Using per-request costs measured on a laptop instead of the production instance type makes a 1000x CPU difference invisible until an incident.',
      'Ignoring background traffic (repair, audits, backfills) undersizes links and disks; in storage networks repair can exceed user ingest.',
      'Mixing bits and bytes produces an 8x error in bandwidth planning.',
    ],
    checklist: [
      'Write every assumption (users, DAU, actions per user, object size, read:write ratio, peak factor) in a table before computing.',
      'Compute average and peak rates, bandwidth, storage per year with redundancy, and metadata size.',
      'Measure the unit cost of each hot operation on the production hardware.',
      'Build a resource / cost-per-request table and name the bottleneck and its headroom over current peak.',
      'Record the threshold that triggers the next scaling step (partitioning, more replicas, caching).',
    ],
    references: [
      { title: 'Jeff Dean: Numbers Everyone Should Know', url: 'https://static.googleusercontent.com/media/research.google.com/en//people/jeff/stanford-295-talk.pdf' },
      { title: 'Google SRE Book: Software Engineering in SRE (capacity planning)', url: 'https://sre.google/sre-book/software-engineering-in-sre/' },
    ],
  },
  'distributed-storage': {
    productionScenario: 'A DePIN storage network stores user files on ~3,600 home-run nodes. Files are split into 64 MiB segments, encrypted with AES-GCM and Reed-Solomon coded into 80 pieces (29 needed). The coordinator signs an order limit per piece; nodes verify it locally, check the client-signed SHA-256 piece hash and return their own signed hash. Random stripe audits and Merkle chunk proofs feed a Beta reputation model, a checker queues segments below 52 healthy pieces for repair, and nodes are paid from hourly signed-order settlement windows.',
    failureModes: [
      'Letting the coordinator proxy data turns a ~30 RPS control plane into a multi-Gbps bottleneck.',
      'Trusting node-reported hashes without client signatures or random audits lets a node delete data and keep being paid.',
      'Leaving repair disabled lets segments silently fall below the reconstruction threshold as nodes churn.',
      'Accepting an unsigned client Merkle root lets a buggy or malicious client make honest nodes fail audits.',
      'Signing one order limit per piece on a slow crypto path makes coordinator CPU the system ceiling.',
    ],
    checklist: [
      'Keep bytes on the client-to-node path; the coordinator handles only metadata and signatures.',
      'Choose redundancy with numbers: storage overhead, pieces that can be lost, client upload bandwidth, repair cost.',
      'Verify piece hash, size and signatures on receive, on download and before repair.',
      'Audit every node continuously and separate offline results from wrong-data results.',
      'Monitor repair queue depth, segments near the threshold and repair bandwidth against ingest.',
      'Make settlement idempotent per window and serial.',
    ],
    references: [
      { title: 'Storj whitepaper v3', url: 'https://www.storj.io/storjv3.pdf' },
      { title: 'Backblaze: Reed-Solomon erasure coding', url: 'https://www.backblaze.com/blog/reed-solomon/' },
    ],
  },
  microservices: {
    productionScenario: 'A growing commerce team cannot release pricing changes because the shared monolith requires coordinated regression testing with checkout and fulfillment. Engineers first enforce module boundaries, then extract pricing only after it has an independent owner, data contract, deployment pipeline, and scaling profile.',
    failureModes: [
      'Splitting services around technical layers creates chatty synchronous calls and makes one user request depend on every layer being healthy.',
      'Sharing database tables lets one service change another service\'s schema silently, so independent deployment becomes impossible.',
      'Extracting before distributed tracing and ownership exist lengthens incident diagnosis and leaves failures bouncing between teams.',
    ],
    checklist: [
      'Name the bounded context, owning team, and business capability before creating a service.',
      'Prove the service can deploy, roll back, and scale without coordinating another deployment.',
      'Define versioned network and event contracts instead of exposing internal tables.',
      'Add timeouts, telemetry, health checks, and a failure fallback to every remote call.',
    ],
    references: [
      { title: 'Microsoft Azure Architecture Center: Microservices Architecture Style', url: 'https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices' },
      { title: 'Microsoft Azure Architecture Center: Identify Microservice Boundaries', url: 'https://learn.microsoft.com/en-us/azure/architecture/microservices/model/domain-analysis' },
    ],
  },
  cap: {
    productionScenario: 'A multi-region wallet must decide whether balance reads can continue when replication links fail. The ledger rejects operations that cannot reach a quorum, while the transaction-history view remains available from a stale replica and displays its last-updated time.',
    failureModes: [
      'Treating CAP as a permanent choice of any two properties hides that the consistency-availability tradeoff occurs specifically during a partition.',
      'Serving replica reads immediately after a profile update violates read-your-writes expectations and makes the saved value appear lost.',
      'Using last-write-wins for concurrent financial updates discards a valid write and corrupts the recorded balance.',
    ],
    checklist: [
      'Classify consistency requirements per operation rather than per database product.',
      'Specify the response each operation returns during quorum loss or replication failure.',
      'Test stale reads, concurrent writes, and recovery with an injected network partition.',
      'Expose staleness or route to the authority when users require read-your-writes behavior.',
    ],
    references: [
      { title: 'Brewer\'s Conjecture and the Feasibility of Consistent, Available, Partition-Tolerant Web Services', url: 'https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer2.pdf' },
      { title: 'Amazon Dynamo: Highly Available Key-value Store', url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf' },
    ],
  },
  cqrs: {
    productionScenario: 'An order platform enforces inventory and credit invariants on a normalized command model but serves a denormalized customer timeline from projections. Each accepted event carries an ordered stream version, and operators can rebuild a new projection beside the live one before switching reads.',
    failureModes: [
      'Publishing an event before committing the aggregate can update projections for a command that later rolls back.',
      'Running a non-idempotent projection handler twice duplicates totals when the broker redelivers an event.',
      'Changing stored event fields without an upcaster makes historical replay fail and prevents projection recovery.',
    ],
    checklist: [
      'Define command invariants and optimistic concurrency rules on the authoritative write model.',
      'Use an outbox or atomic event-store append so state and publication cannot diverge.',
      'Make projection handlers idempotent and checkpoint their consumed stream position.',
      'Rehearse full replay with old event versions before deploying a projection schema change.',
    ],
    references: [
      { title: 'Microsoft Azure Architecture Center: CQRS Pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs' },
      { title: 'Microsoft Azure Architecture Center: Event Sourcing Pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing' },
    ],
  },
  'api-gateway-mesh': {
    productionScenario: 'A Kubernetes platform accepts partner traffic through a gateway that validates tokens, enforces quotas, and routes stable public paths to internal services. A service mesh separately applies workload identity, mutual TLS, and canary weights to calls among those services.',
    failureModes: [
      'Trusting client-supplied identity headers allows callers to impersonate users unless the gateway strips and replaces them.',
      'Retrying at both gateway and mesh layers multiplies requests and overloads an already failing downstream service.',
      'Embedding order or payment decisions in gateway rules couples business releases to shared network configuration.',
    ],
    checklist: [
      'Separate north-south gateway policy from east-west workload policy and assign owners.',
      'Strip untrusted forwarding and identity headers before adding verified values.',
      'Budget one coordinated retry policy against the request deadline and idempotency rules.',
      'Measure proxy latency, certificate failures, and per-hop error rates before traffic shifting.',
    ],
    references: [
      { title: 'Kubernetes Gateway API Documentation', url: 'https://gateway-api.sigs.k8s.io/' },
      { title: 'Istio Documentation: Security', url: 'https://istio.io/latest/docs/concepts/security/' },
    ],
  },
  profiling: {
    productionScenario: 'A Go image endpoint exceeds its latency budget only under production-shaped concurrency. Engineers capture CPU and allocation profiles during a controlled load test, identify repeated JPEG buffer allocation, then benchmark the fix across multiple runs before rollout.',
    failureModes: [
      'Optimizing the most visible function without a profile adds complexity while leaving the actual hot path unchanged.',
      'Benchmarking setup and network access inside the timed loop measures fixture cost and produces misleading comparisons.',
      'Collecting an unrestricted profile endpoint exposes runtime internals and permits attackers to consume diagnostic resources.',
    ],
    checklist: [
      'Record a baseline workload, latency distribution, throughput, and allocation rate before changing code.',
      'Capture the profile type that matches the symptom, such as CPU, heap, mutex, or block.',
      'Run representative benchmarks repeatedly with allocation reporting and compare statistically.',
      'Restrict profiling endpoints and confirm the optimization improves the end-to-end production metric.',
    ],
    references: [
      { title: 'Go Diagnostics: Profiling Go Programs', url: 'https://go.dev/doc/diagnostics#profiling' },
      { title: 'Go Package testing: Benchmarks', url: 'https://pkg.go.dev/testing#hdr-Benchmarks' },
    ],
  },
  'query-performance': {
    productionScenario: 'A tenant dashboard query that was fast on seed data scans millions of orders after a customer import. The team uses actual execution plans and statement statistics to find a cardinality error, adds a selective composite index, and validates write overhead before release.',
    failureModes: [
      'Trusting an estimated plan without executing the query hides stale statistics and large differences between estimated and actual rows.',
      'Adding overlapping indexes accelerates one read but increases write amplification, storage, and vacuum work.',
      'Fixing an application loop while leaving an N-plus-one access pattern intact preserves hundreds of database round trips.',
    ],
    checklist: [
      'Capture normalized query frequency, total time, tail latency, and returned row count.',
      'Run EXPLAIN ANALYZE with production-scale distributions in a safe environment.',
      'Match index column order to equality, range, ordering, and selectivity requirements.',
      'Recheck execution time, buffer usage, lock waits, and write cost after the change.',
    ],
    references: [
      { title: 'PostgreSQL Documentation: Using EXPLAIN', url: 'https://www.postgresql.org/docs/current/using-explain.html' },
      { title: 'PostgreSQL Documentation: pg_stat_statements', url: 'https://www.postgresql.org/docs/current/pgstatstatements.html' },
    ],
  },
  concurrency: {
    productionScenario: 'An API builds a dashboard by fetching three independent resources concurrently under the incoming request deadline. It uses an error group for cancellation, a semaphore to bound downstream calls, and race-enabled tests to verify shared result handling.',
    failureModes: [
      'Starting goroutines without propagating cancellation leaves blocked calls alive after clients disconnect and leaks resources.',
      'Writing a shared map from concurrent workers without synchronization causes a data race and possible runtime panic.',
      'Spawning one goroutine per queued job without a bound exhausts database connections and amplifies overload.',
    ],
    checklist: [
      'Give every goroutine an owner, cancellation path, and completion wait.',
      'Bound concurrency to the capacity of the downstream resource rather than request volume.',
      'Close channels only from the sending side after all producers have stopped.',
      'Run race detection plus cancellation, timeout, and goroutine-leak tests in CI.',
    ],
    references: [
      { title: 'The Go Memory Model', url: 'https://go.dev/ref/mem' },
      { title: 'Go Blog: Pipelines and Cancellation', url: 'https://go.dev/blog/pipelines' },
    ],
  },
  'load-testing': {
    productionScenario: 'Before a flash sale, a retailer replays a weighted browse, cart, and checkout journey against production-sized staging data. The test ramps through expected and peak arrival rates, fails on latency and error thresholds, and correlates results with pool saturation and queue depth.',
    failureModes: [
      'Driving only a cached health endpoint reports high throughput while exercising none of the expensive user path.',
      'Generating load from an undersized injector caps traffic at the client and falsely labels the server as healthy.',
      'Using open-ended traffic without cleanup creates real orders and contaminates later test measurements.',
    ],
    checklist: [
      'Model arrival rate, workflow mix, think time, payload distribution, and authenticated sessions from real traffic.',
      'Define pass thresholds for tail latency, errors, throughput, and business correctness before execution.',
      'Verify generators, staging dependencies, and test data can sustain the target load.',
      'Ramp up, hold steady, observe recovery, and retain metrics with the exact build and configuration.',
    ],
    references: [
      { title: 'Grafana k6 Documentation: Test Lifecycle', url: 'https://grafana.com/docs/k6/latest/using-k6/test-lifecycle/' },
      { title: 'Grafana k6 Documentation: Thresholds', url: 'https://grafana.com/docs/k6/latest/using-k6/thresholds/' },
    ],
  },
  'unit-integration': {
    productionScenario: 'A payment service unit-tests fee rules with deterministic clocks and runs repository tests against the same PostgreSQL major version used in production. An HTTP integration test submits a payment, verifies the committed ledger rows, and checks the decline response without mocking SQL behavior.',
    failureModes: [
      'Asserting private method calls couples tests to implementation and turns harmless refactoring into widespread failures.',
      'Replacing PostgreSQL with an in-memory fake misses constraints, transaction semantics, and dialect-specific queries.',
      'Sharing mutable fixtures across parallel tests makes outcomes order-dependent and produces intermittent CI failures.',
    ],
    checklist: [
      'Test observable behavior at the narrowest boundary that provides useful confidence.',
      'Inject clocks, randomness, and external clients so unit tests remain deterministic.',
      'Run integration tests with real dependency versions and apply production migrations.',
      'Isolate test data and cover rollback, timeout, malformed input, and dependency failure paths.',
    ],
    references: [
      { title: 'Go Package testing', url: 'https://pkg.go.dev/testing' },
      { title: 'Testcontainers for Go Documentation', url: 'https://golang.testcontainers.org/' },
    ],
  },
  'contract-testing': {
    productionScenario: 'A mobile checkout consumer publishes the exact request and response interactions it relies on to a Pact Broker. Provider CI seeds each declared state, verifies the running API against every supported consumer version, and blocks deployment when compatibility is unknown.',
    failureModes: [
      'Hand-authoring expectations unrelated to consumer code lets the contract pass while the real client sends a different request.',
      'Omitting provider-state setup makes verification depend on ambient data and causes nondeterministic failures.',
      'Validating only schema shape misses provider behavior such as status codes and values required by a specific interaction.',
    ],
    checklist: [
      'Generate consumer expectations from the same client code and serialization path used in production.',
      'Declare minimal provider states with deterministic setup and teardown handlers.',
      'Publish contracts and verification results with deployable version and environment metadata.',
      'Gate release on compatibility for every consumer version currently deployed or awaiting deployment.',
    ],
    references: [
      { title: 'Pact Documentation: How Pact Works', url: 'https://docs.pact.io/getting_started/how_pact_works' },
      { title: 'OpenAPI Specification', url: 'https://spec.openapis.org/oas/latest.html' },
    ],
  },
  tdd: {
    productionScenario: 'A team adding tiered cancellation fees starts with an acceptance example for each booking state, then drives the domain API through short red-green-refactor cycles. Product reviews the executable examples while engineers keep adapters outside the fast unit-test loop.',
    failureModes: [
      'Writing implementation before the first failing test removes API-design feedback and encourages assertions around existing structure.',
      'Skipping refactoring after reaching green accumulates duplication and turns the test suite into a patchwork of special cases.',
      'Mocking every collaborator verifies call choreography rather than cancellation behavior and makes tests brittle.',
    ],
    checklist: [
      'Express one observable behavior in a failing test before adding production logic.',
      'Confirm the failure is for the intended missing behavior rather than setup or compilation noise.',
      'Implement only enough behavior to pass, then remove duplication while tests remain green.',
      'Write BDD examples in domain language and keep technical details out of scenarios.',
    ],
    references: [
      { title: 'Agile Alliance: Test-Driven Development', url: 'https://agilealliance.org/glossary/tdd/' },
      { title: 'Cucumber Documentation: Gherkin Reference', url: 'https://cucumber.io/docs/gherkin/reference/' },
    ],
  },
  http: {
    productionScenario: 'A document API returns strong entity tags and honors conditional GET requests so clients avoid downloading unchanged files. Its client reuses HTTP connections, sets phase-aware deadlines, and retries only idempotent operations or POST requests protected by idempotency keys.',
    failureModes: [
      'Caching a personalized response without an appropriate Vary field serves one user\'s representation to another user.',
      'Retrying a payment POST after an ambiguous timeout duplicates the charge when no idempotency key exists.',
      'Leaving response bodies unread or unclosed prevents connection reuse and eventually exhausts the client transport pool.',
    ],
    checklist: [
      'Choose methods and status codes according to safety, idempotency, and cache semantics.',
      'Set connect, TLS, response-header, and total request deadlines for outbound calls.',
      'Define Cache-Control, validators, and Vary explicitly for every cacheable representation.',
      'Test redirects, cancellation, partial bodies, retries, and HTTP version negotiation.',
    ],
    references: [
      { title: 'RFC 9110: HTTP Semantics', url: 'https://www.rfc-editor.org/rfc/rfc9110.html' },
      { title: 'RFC 9113: HTTP/2', url: 'https://www.rfc-editor.org/rfc/rfc9113.html' },
    ],
  },
  tls: {
    productionScenario: 'A public API terminates TLS with automatically renewed certificates and allows only current protocol versions. Internal workloads use short-lived identities for mutual TLS, while monitoring alerts on renewal failures and remaining certificate lifetime before clients are affected.',
    failureModes: [
      'Manual renewal is missed and an expired leaf certificate causes every strict client handshake to fail.',
      'Serving an incomplete certificate chain works for cached clients but fails for new clients lacking the intermediate.',
      'Disabling hostname verification encrypts traffic but permits a machine-in-the-middle endpoint with an unrelated valid certificate.',
    ],
    checklist: [
      'Automate issuance, deployment, renewal, and rollback for every certificate.',
      'Require TLS 1.2 or newer and test protocol and cipher configuration with representative clients.',
      'Verify hostname, trust chain, key usage, and mutual-authentication policy at each endpoint.',
      'Alert on renewal errors, handshake failures, and certificate lifetime well before expiration.',
    ],
    references: [
      { title: 'RFC 8446: The Transport Layer Security Protocol Version 1.3', url: 'https://www.rfc-editor.org/rfc/rfc8446.html' },
      { title: 'Let\'s Encrypt Integration Guide', url: 'https://letsencrypt.org/docs/integration-guide/' },
    ],
  },
  dns: {
    productionScenario: 'A platform migrates an API between regions by lowering its authoritative record lifetime a day before changing the target. Engineers query the delegation and authoritative servers directly, keep both regions healthy through the cache window, and restore a longer lifetime after validation.',
    failureModes: [
      'Lowering the record lifetime immediately before cutover leaves resolvers holding the previous long-lived answer during migration.',
      'Treating multiple address records as health-aware balancing keeps returning an unreachable server until records change and caches expire.',
      'Publishing an invalid DNSSEC signature makes validating resolvers return failure even though the address record exists.',
    ],
    checklist: [
      'Trace delegation, authoritative answers, record type, lifetime, and DNSSEC status before changing records.',
      'Reduce the lifetime at least one previous lifetime before a planned cutover.',
      'Keep old and new endpoints available until recursive and client caches can expire.',
      'Monitor resolution errors from multiple networks and retain a tested rollback record set.',
    ],
    references: [
      { title: 'RFC 1034: Domain Names - Concepts and Facilities', url: 'https://www.rfc-editor.org/rfc/rfc1034.html' },
      { title: 'RFC 1035: Domain Names - Implementation and Specification', url: 'https://www.rfc-editor.org/rfc/rfc1035.html' },
    ],
  },
  'load-balancing': {
    productionScenario: 'A video API places stateless instances behind a layer-seven balancer with readiness checks and connection draining. During a release, weighted target groups send a small cohort to the new build while operators compare its error rate and tail latency before increasing traffic.',
    failureModes: [
      'A liveness-only health endpoint returns success while the instance cannot serve requests, so the balancer continues routing failures.',
      'Removing a target without draining terminates active uploads and exposes clients to connection resets.',
      'Enabling sticky sessions hides process-local state and produces uneven load that prevents reliable horizontal scaling.',
    ],
    checklist: [
      'Select the balancing algorithm using connection duration, request cost, and backend capacity.',
      'Make readiness checks representative but independent of optional downstream dependencies.',
      'Configure deregistration delay, application shutdown grace, and maximum request duration together.',
      'Automate canary promotion and rollback against per-version traffic, errors, and latency.',
    ],
    references: [
      { title: 'AWS Elastic Load Balancing User Guide', url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html' },
      { title: 'Kubernetes Documentation: Service Traffic Policies', url: 'https://kubernetes.io/docs/reference/networking/virtual-ips/' },
    ],
  },
}
