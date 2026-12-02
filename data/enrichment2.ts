import type { ContentEnrichment } from '../lib/types'

export const ENRICHMENT_2: Record<string, ContentEnrichment> = {
  owasp: {
    productionScenario: 'A marketplace team threat-models a new seller payout API against the OWASP Top 10 before exposing it publicly. They add object-level authorization tests, parameterized queries, and server-side request forgery controls to the release gate.',
    failureModes: [
      'Authorizing the route but not ownership of the requested order ID lets an authenticated buyer enumerate another buyer\'s orders.',
      'Interpolating a support search term into SQL lets crafted input alter the query and disclose or modify records.',
      'Accepting arbitrary URL preview destinations lets an attacker query instance metadata or internal control planes.',
    ],
    checklist: [
      'Map each public endpoint to applicable OWASP Top 10 risks during design review.',
      'Test authorization with valid identifiers owned by a different tenant.',
      'Verify all database access uses protocol-level parameters rather than string construction.',
      'Block private, loopback, link-local, and unapproved destinations in outbound fetchers.',
    ],
    references: [
      { title: 'OWASP Top 10: 2021', url: 'https://owasp.org/Top10/2021/' },
      { title: 'OWASP Application Security Verification Standard', url: 'https://owasp.org/www-project-application-security-verification-standard/' },
    ],
  },
  'input-validation': {
    productionScenario: 'A document-ingestion API accepts JSON metadata and image uploads from untrusted partners. The handler rejects unknown JSON fields, enforces business ranges, verifies image signatures, and stores files outside the web root.',
    failureModes: [
      'Silently accepting an unexpected role field lets generic binding overwrite a server-controlled authorization attribute.',
      'Trusting an upload extension and client MIME type allows executable or polyglot content to be served as trusted media.',
      'Applying a backtracking regular expression to unbounded input lets a small request monopolize a worker CPU.',
    ],
    checklist: [
      'Define allowed fields, types, lengths, ranges, and enum values at every input boundary.',
      'Reject unknown fields and trailing data after the expected request document.',
      'Inspect upload signatures, cap decompressed size, and generate server-side filenames.',
      'Encode output for its destination context instead of attempting universal sanitization.',
    ],
    references: [
      { title: 'OWASP Input Validation Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html' },
      { title: 'OWASP File Upload Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html' },
    ],
  },
  encryption: {
    productionScenario: 'A healthcare service encrypts patient attachments with a fresh data-encryption key per object and stores only the KMS-wrapped key beside the ciphertext. Key use is authorized by workload identity, audited, and exercised in a quarterly rotation drill.',
    failureModes: [
      'Reusing an AES-GCM nonce with the same key reveals plaintext relationships and may permit authenticated ciphertext forgery.',
      'Storing encryption keys beside encrypted records makes one database compromise expose both ciphertext and decryption capability.',
      'Replacing a leaked credential in one step either prolongs attacker access or abruptly breaks legitimate instances.',
    ],
    checklist: [
      'Use an authenticated-encryption mode with a cryptographically generated unique nonce.',
      'Keep key-encryption keys in KMS or an HSM and restrict decrypt permission by workload.',
      'Record key identifiers and algorithms with ciphertext so data remains decryptable after rotation.',
      'Test dual-credential rotation, revocation, backup restoration, and audit-log visibility.',
    ],
    references: [
      { title: 'NIST SP 800-38D: Galois/Counter Mode', url: 'https://csrc.nist.gov/pubs/sp/800/38/d/final' },
      { title: 'AWS KMS Envelope Encryption', url: 'https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html#enveloping' },
    ],
  },
  'security-headers': {
    productionScenario: 'A banking portal first deploys a nonce-based Content Security Policy in report-only mode and reviews violations from real traffic. After eliminating unsafe inline code, the edge enforces CSP, HSTS, nosniff, referrer restrictions, and explicit browser permissions.',
    failureModes: [
      'Permitting unsafe-inline scripts or broad wildcard sources lets injected markup execute despite the CSP header.',
      'Reusing a static CSP nonce lets an attacker who learns it authorize injected scripts on later responses.',
      'Enabling HSTS includeSubDomains before legacy hosts support TLS makes browsers unable to reach those hosts.',
    ],
    checklist: [
      'Generate an unpredictable CSP nonce for every response and attach it only to intended scripts.',
      'Collect and triage report-only violations before switching CSP to enforcement.',
      'Verify every covered host supports HTTPS before extending HSTS scope or requesting preload.',
      'Test effective headers at the final public edge, including error and redirect responses.',
    ],
    references: [
      { title: 'W3C Content Security Policy Level 3', url: 'https://www.w3.org/TR/CSP3/' },
      { title: 'RFC 6797: HTTP Strict Transport Security', url: 'https://www.rfc-editor.org/rfc/rfc6797' },
    ],
  },
  'dependency-auditing': {
    productionScenario: 'A Go service generates an SBOM for each signed container image and runs govulncheck against reachable code during pull requests. When a critical advisory appears, responders query deployed SBOMs, patch the affected artifact, and verify provenance before promotion.',
    failureModes: [
      'Scanning only direct modules leaves vulnerable transitive packages present and exploitable in the built binary.',
      'Rebuilding a floating base-image tag after review sends dependency bytes to production that CI never assessed.',
      'Treating every advisory equally without checking reachability consumes capacity while exploitable findings age past their SLA.',
    ],
    checklist: [
      'Scan source dependencies, build tools, and operating-system packages in the final artifact.',
      'Pin resolved versions and image digests, then review lockfile changes with the code.',
      'Generate and retain an SBOM linked to each immutable release identifier.',
      'Triage advisories by affected version, code reachability, runtime exposure, and fix availability.',
    ],
    references: [
      { title: 'Go Vulnerability Management', url: 'https://go.dev/doc/security/vuln/' },
      { title: 'CycloneDX Specification Overview', url: 'https://cyclonedx.org/specification/overview/' },
    ],
  },
  'message-queues': {
    productionScenario: 'An image-processing API writes a compact job reference to SQS and returns HTTP 202 while workers process bursts independently. Workers claim an idempotency key before writing results, extend visibility for long jobs, and route exhausted retries to a monitored DLQ.',
    failureModes: [
      'Performing a side effect before recording its idempotency key makes redelivery create duplicate images, emails, or charges.',
      'Setting visibility timeout below normal processing time lets a second worker receive a job that is still running.',
      'Running more workers than the downstream database pool can support stalls tasks while queue age and retries rise.',
    ],
    checklist: [
      'Define acknowledgement timing and idempotency behavior for every consumer side effect.',
      'Set processing deadlines and visibility timeouts from measured tail latency.',
      'Load-test worker concurrency against database, API, and storage capacity.',
      'Alert on oldest-message age, queue depth, processing failures, and DLQ arrivals.',
    ],
    references: [
      { title: 'RabbitMQ Reliability Guide', url: 'https://www.rabbitmq.com/docs/reliability' },
      { title: 'Amazon SQS Visibility Timeout', url: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html' },
    ],
  },
  kafka: {
    productionScenario: 'A payments platform keys transaction events by account ID so all changes for one account stay ordered within a partition. Consumers disable automatic commits, write idempotently, and commit offsets only after durable processing while operators watch lag by partition.',
    failureModes: [
      'Using random partition keys for account events lets concurrent partitions deliver dependent balance changes out of order.',
      'Committing an offset before the database transaction succeeds makes a crash permanently skip an unstored effect.',
      'Running more group consumers than topic partitions leaves surplus consumers idle without increasing throughput.',
    ],
    checklist: [
      'Choose a stable key that matches the entity-level ordering requirement.',
      'Confirm replication, minimum in-sync replicas, and producer acknowledgement settings meet durability goals.',
      'Commit offsets after durable side effects and make replay safe through deduplication.',
      'Track consumer lag, rebalance frequency, under-replicated partitions, and produce errors.',
    ],
    references: [
      { title: 'Apache Kafka Design', url: 'https://kafka.apache.org/documentation/#design' },
      { title: 'Apache Kafka Consumer Configuration', url: 'https://kafka.apache.org/documentation/#consumerconfigs' },
    ],
  },
  eda: {
    productionScenario: 'An order service inserts an OrderCreated event into an outbox table in the same transaction as the order row. A relay publishes the event with a stable ID, and independently deployed consumers evolve against an additive, compatibility-checked schema.',
    failureModes: [
      'Committing a database write and publishing separately can leave state without its event or emit an event for rolled-back state.',
      'Publishing only an entity ID forces consumers to call the producer and restores the runtime coupling events should remove.',
      'Renaming or removing an established event field breaks older consumers and historical replay.',
    ],
    checklist: [
      'Commit required events atomically with the business state through an outbox or equivalent log.',
      'Give every event a unique ID, occurrence time, stable type, and explicit schema version.',
      'Run backward-compatibility checks before publishing schema changes.',
      'Document event ownership, retention, replay procedure, and consumer idempotency expectations.',
    ],
    references: [
      { title: 'AWS Transactional Outbox Pattern', url: 'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html' },
      { title: 'CloudEvents Specification', url: 'https://github.com/cloudevents/spec/blob/main/cloudevents/spec.md' },
    ],
  },
  dlq: {
    productionScenario: 'A billing consumer sends a poison invoice event to a dedicated DLQ after five backoff attempts, preserving the original body and failure metadata. An operator deploys the schema fix, redrives only matching messages at a controlled rate, and confirms successful idempotent processing.',
    failureModes: [
      'Allowing excessive retries for permanently malformed data consumes worker capacity and delays valid traffic.',
      'Operating a DLQ without an alarm or owner leaves business operations incomplete until retention deletes the evidence.',
      'Bulk replaying before correcting a deterministic failure overloads consumers with the same failing messages.',
    ],
    checklist: [
      'Set retry count, backoff, DLQ retention, and source retention from business recovery needs.',
      'Preserve message ID, source, receive count, timestamps, and sanitized failure details.',
      'Page or ticket the accountable team when new messages enter the DLQ.',
      'Filter, rate-limit, and audit redrive after proving the fix on a small sample.',
    ],
    references: [
      { title: 'Amazon SQS Dead-Letter Queues', url: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html' },
      { title: 'RabbitMQ Dead Letter Exchanges', url: 'https://www.rabbitmq.com/docs/dlx' },
    ],
  },
  saga: {
    productionScenario: 'A travel-booking coordinator persists each flight, hotel, and payment step under one saga ID before issuing the next command. If hotel booking fails, it retries idempotent flight cancellation and refund compensations until all externally visible reservations reach a terminal state.',
    failureModes: [
      'Keeping saga progress only in process memory makes a restart duplicate completed actions or orphan work.',
      'Failing to deduplicate payment commands by saga ID lets a timeout retry charge the traveler twice.',
      'Compensating against an assumed original state can overwrite valid concurrent business updates.',
    ],
    checklist: [
      'Define each forward action, compensation, timeout, and irreversible boundary before implementation.',
      'Persist saga state and participant outcomes before advancing the workflow.',
      'Make commands and compensations idempotent using stable saga and operation identifiers.',
      'Test coordinator crashes, lost replies, duplicate delivery, and compensation retries end to end.',
    ],
    references: [
      { title: 'AWS Saga Orchestration Pattern', url: 'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga.html' },
      { title: 'Azure Saga Pattern', url: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/saga' },
    ],
  },
  logging: {
    productionScenario: 'A checkout service emits JSON records with service version, severity, trace ID, route template, outcome, and duration under one shared schema. The pipeline redacts payment data before export and routes immutable administrative audit events to a separate long-retention sink.',
    failureModes: [
      'Logging access tokens and raw request bodies makes central readers and backups a secondary credential and privacy breach surface.',
      'Using inconsistent fields and unstructured templates prevents responders from correlating one request across the fleet.',
      'Saturating a synchronous log exporter under load blocks application requests or drops evidence during the incident.',
    ],
    checklist: [
      'Emit machine-parseable records under a versioned schema with consistent field names.',
      'Propagate trace context and include trace and span identifiers on relevant records.',
      'Redact secrets, credentials, payment data, and unnecessary personal information before export.',
      'Exercise buffering, backpressure, sampling, retention, and sink-failure behavior under load.',
    ],
    references: [
      { title: 'OpenTelemetry Logs Specification', url: 'https://opentelemetry.io/docs/specs/otel/logs/' },
      { title: 'Go slog Package Documentation', url: 'https://pkg.go.dev/log/slog' },
    ],
  },
  metrics: {
    productionScenario: 'A public API exposes Prometheus counters for requests, histograms aligned to latency objectives, and gauges for queue depth using bounded route-template labels. Operators detect a rising error ratio from metrics, then jump through an exemplar to a representative trace.',
    failureModes: [
      'Labeling request metrics with user IDs and raw URLs creates unbounded cardinality that exhausts monitoring memory.',
      'Ending latency histogram buckets below the service objective hides the difference between acceptable and severe tail latency.',
      'Passing readiness without a mandatory startup dependency sends traffic to instances that cannot complete requests.',
    ],
    checklist: [
      'Instrument traffic, errors, latency, and saturation with metric types matching their semantics.',
      'Use bounded labels such as method, normalized route, status class, and service version.',
      'Place histogram boundaries around explicit user-facing latency thresholds.',
      'Verify scrape failure, stale series, readiness behavior, and dashboard queries in staging.',
    ],
    references: [
      { title: 'Prometheus Metric Types', url: 'https://prometheus.io/docs/concepts/metric_types/' },
      { title: 'Prometheus Instrumentation Practices', url: 'https://prometheus.io/docs/practices/instrumentation/' },
    ],
  },
  tracing: {
    productionScenario: 'A fulfillment request propagates W3C trace context through HTTP, Kafka headers, and worker context so one trace spans API, database, and asynchronous shipment work. Tail sampling retains all failed and slow traces while probabilistically sampling routine successes.',
    failureModes: [
      'Omitting trace context from broker headers makes consumer work start an unrelated trace and breaks the latency chain.',
      'Starting child spans with a background context detaches them as roots that no longer show their actual caller.',
      'Exporting every high-volume success without sampling creates collector pressure that loses diagnostic traces.',
    ],
    checklist: [
      'Inject and extract standard trace context at every synchronous and asynchronous boundary.',
      'Pass the active context into database, cache, RPC, and worker instrumentation.',
      'Record errors and low-cardinality semantic attributes without attaching secrets.',
      'Validate sampling decisions, collector buffering, and backend ingestion during peak load.',
    ],
    references: [
      { title: 'W3C Trace Context', url: 'https://www.w3.org/TR/trace-context/' },
      { title: 'OpenTelemetry Tracing API', url: 'https://opentelemetry.io/docs/specs/otel/trace/' },
    ],
  },
  alerting: {
    productionScenario: 'A payments team pages on sustained user-visible error-budget burn rather than transient CPU utilization. The notification names the service and SLO, links a tested runbook and dashboards, and routes to a primary and backup responder through a quarterly drill.',
    failureModes: [
      'Paging on every brief traffic spike creates non-actionable wakeups that train responders to ignore real incidents.',
      'Omitting minimum duration and grouping lets flapping instances create repeated notifications for one event.',
      'Routing escalation to a departed owner leaves a critical page unacknowledged while customer impact continues.',
    ],
    checklist: [
      'Page only for urgent user impact that requires immediate human action.',
      'Attach an owner, severity, concise symptom, dashboard, and tested runbook to every alert.',
      'Tune duration, grouping, inhibition, and thresholds against historical incidents.',
      'Run notification and escalation drills through the actual production paging path.',
    ],
    references: [
      { title: 'Prometheus Alerting Rules', url: 'https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/' },
      { title: 'Google SRE: Monitoring Distributed Systems', url: 'https://sre.google/sre-book/monitoring-distributed-systems/' },
    ],
  },
  slo: {
    productionScenario: 'A search team defines availability as valid responses and latency as requests completed under 300 milliseconds over a rolling 28-day window. Product and engineering use the remaining error budget to pause risky launches after a fast burn and resume them after reliability recovers.',
    failureModes: [
      'Counting internal health checks as successful user requests keeps reported availability high while search traffic fails.',
      'Adopting a 100 percent availability objective leaves no budget for maintenance or inevitable dependency failure.',
      'Alerting on raw error rate over one short window misses slow budget exhaustion and pages for harmless spikes.',
    ],
    checklist: [
      'Define total and good events from the user-visible service boundary.',
      'Set achievable targets and rolling windows with product-owner agreement.',
      'Calculate budget remaining and multi-window burn rates from the same SLI.',
      'Document deployment and reliability actions for healthy, low, and exhausted budgets.',
    ],
    references: [
      { title: 'Google SRE Workbook: Implementing SLOs', url: 'https://sre.google/workbook/implementing-slos/' },
      { title: 'Google SRE Workbook: Alerting on SLOs', url: 'https://sre.google/workbook/alerting-on-slos/' },
    ],
  },
  docker: {
    productionScenario: 'A Go service builds in a pinned toolchain stage and copies its static binary and CA bundle into a non-root minimal runtime image. CI records the image digest, vulnerability results, and provenance, then promotes those exact bytes across environments.',
    failureModes: [
      'Copying a secret into one image layer and deleting it later still lets image readers recover it from layer history.',
      'Running as root with broad Linux capabilities gives application compromise unnecessary privilege and greater host impact.',
      'Deploying a mutable latest tag lets a restart run different unreviewed bytes without a manifest change.',
    ],
    checklist: [
      'Use multi-stage builds and exclude source-control metadata, credentials, and local artifacts.',
      'Pin base images by digest and rebuild deliberately for patched dependencies.',
      'Run as a numeric non-root user with a read-only filesystem and dropped capabilities where possible.',
      'Scan, sign, and promote the immutable digest produced by the tested build.',
    ],
    references: [
      { title: 'Docker Build Best Practices', url: 'https://docs.docker.com/build/building/best-practices/' },
      { title: 'OCI Image Format Specification', url: 'https://github.com/opencontainers/image-spec/blob/main/spec.md' },
    ],
  },
  kubernetes: {
    productionScenario: 'A three-replica API uses startup, readiness, and liveness probes with resource requests derived from load tests and limits validated under pressure. A rolling deployment keeps capacity through a disruption budget while default-deny network policies permit only required ingress and database egress.',
    failureModes: [
      'Testing a downstream database in liveness makes Kubernetes restart healthy processes and amplify a dependency outage.',
      'Omitting memory requests and limits overcommits nodes and causes unpredictable OOM eviction under pressure.',
      'Allowing every replica to become unavailable across disruption and rollout settings turns maintenance into a full outage.',
    ],
    checklist: [
      'Separate startup, readiness, and liveness semantics and test each failure path.',
      'Set requests and limits from measured CPU, memory, and tail-latency behavior.',
      'Validate rollout surge, unavailable capacity, graceful termination, and disruption budgets together.',
      'Apply default-deny network policy and explicitly allow required traffic flows.',
    ],
    references: [
      { title: 'Kubernetes Probes', url: 'https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/' },
      { title: 'Kubernetes Container Resource Management', url: 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/' },
    ],
  },
  cicd: {
    productionScenario: 'A pull request pipeline runs tests, dependency checks, static analysis, and container scanning before producing one signed image identified by commit and digest. Deployment jobs exchange GitHub OIDC tokens for short-lived cloud credentials and progressively promote that image with automated rollback thresholds.',
    failureModes: [
      'Rebuilding in each environment can make production run dependency or compiler output different from the tested artifact.',
      'Storing a broad long-lived cloud key in CI turns workflow or repository compromise into persistent production access.',
      'Letting a required test command pass after finding zero tests makes the merge gate claim confidence without exercising behavior.',
    ],
    checklist: [
      'Fail the merge when required tests, scans, policy checks, or artifact generation do not execute.',
      'Build once and promote an immutable signed artifact through every environment.',
      'Use workload identity federation and least-privilege deployment roles instead of static secrets.',
      'Exercise rollback, cancellation, concurrency control, and partial deployment recovery.',
    ],
    references: [
      { title: 'GitHub Actions OpenID Connect Security', url: 'https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect' },
      { title: 'SLSA Version 1.0 Requirements', url: 'https://slsa.dev/spec/v1.0/requirements' },
    ],
  },
  iac: {
    productionScenario: 'A platform team runs Terraform plan for each pull request against encrypted remote state with locking and posts the reviewed diff before merge. The production apply uses the saved plan, policy checks reject public storage, and scheduled plans report manual drift.',
    failureModes: [
      'Applying concurrently against local state can lose resource ownership information or overwrite infrastructure changes.',
      'Approving configuration without reading the generated plan lets hidden replacement or destroy actions reach production.',
      'Committing state that contains provider secrets exposes credentials and sensitive attributes through repository history.',
    ],
    checklist: [
      'Store state remotely with encryption, locking, versioning, and narrowly scoped access.',
      'Generate a plan in CI and apply the exact reviewed plan artifact after approval.',
      'Protect critical resources with policy checks, deletion safeguards, and separate production authorization.',
      'Run scheduled drift detection and either codify or revert every out-of-band change.',
    ],
    references: [
      { title: 'Terraform Remote State', url: 'https://developer.hashicorp.com/terraform/language/state/remote' },
      { title: 'Terraform Plan Command', url: 'https://developer.hashicorp.com/terraform/cli/commands/plan' },
    ],
  },
  cloud: {
    productionScenario: 'A customer API runs stateless capacity across three availability zones while its database uses private subnets, managed backups, and a tested multi-zone failover. Workloads assume narrowly scoped IAM roles, and cost tags let owners compare reserved baseline capacity with burst and spot usage.',
    failureModes: [
      'Embedding a shared administrator key in application configuration makes one workload compromise grant broad persistent access.',
      'Placing every replica and the database primary in one zone lets a zonal event remove the entire customer path.',
      'Making a password-only database publicly routable exposes its data plane directly to internet scanning and credential attacks.',
    ],
    checklist: [
      'Use short-lived workload identities with explicit least-privilege policies and access analysis.',
      'Place public ingress, private application tiers, and isolated data tiers in appropriate subnets.',
      'Design and test recovery against declared RTO and RPO across independent failure domains.',
      'Tag resources by owner, service, environment, and cost center, then review spend and egress.',
    ],
    references: [
      { title: 'AWS IAM Security Best Practices', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html' },
      { title: 'AWS Well-Architected Reliability Pillar', url: 'https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html' },
    ],
  },
}
