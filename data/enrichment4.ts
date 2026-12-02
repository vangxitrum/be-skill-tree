import type { ContentEnrichment } from '../lib/types'

export const ENRICHMENT_4: Record<string, ContentEnrichment> = {
  'go-fundamentals': {
    productionScenario: 'A payments team models authorization states as concrete structs with small consumer-defined interfaces so invalid transitions stay inside the package. Constructors establish invariants while useful zero values keep configuration and tests simple.',
    failureModes: [
      'Cause: broad provider interfaces expose unrelated methods; consequence: implementations and tests become tightly coupled to infrastructure changes.',
      'Cause: exported fields let callers bypass validation; consequence: malformed domain values reach persistence and downstream services.',
      'Cause: embedded types are treated as inheritance; consequence: promoted methods accidentally become part of the public API.',
    ],
    checklist: [
      'Design structs so their zero value is safe or reject it explicitly at construction.',
      'Declare narrow interfaces in the package that consumes them.',
      'Keep invariant-bearing fields unexported and expose behavior through methods.',
      'Run gofmt and go vet across every changed package.',
    ],
    references: [
      { title: 'The Go Programming Language Specification', url: 'https://go.dev/ref/spec' },
      { title: 'Effective Go', url: 'https://go.dev/doc/effective_go' },
    ],
  },
  'go-errors': {
    productionScenario: 'An order API wraps storage and payment errors with operation context while preserving sentinel and typed errors for policy decisions. Its HTTP boundary maps known conditions to stable status codes and records an unexpected error only once.',
    failureModes: [
      'Cause: errors are formatted with %v instead of wrapped with %w; consequence: errors.Is and errors.As can no longer classify the root condition.',
      'Cause: callers compare error strings; consequence: harmless wording or added context breaks control flow.',
      'Cause: middleware recovers a panic without logging a stack or terminating the request; consequence: defects become invisible and partial responses may escape.',
    ],
    checklist: [
      'Wrap errors with operation context and %w at package boundaries.',
      'Use errors.Is for sentinel values and errors.As for typed errors.',
      'Translate errors to transport responses in one boundary layer.',
      'Reserve panic for unrecoverable programmer or initialization faults.',
    ],
    references: [
      { title: 'Go errors package', url: 'https://pkg.go.dev/errors' },
      { title: 'Working with Errors in Go 1.13', url: 'https://go.dev/blog/go1.13-errors' },
    ],
  },
  'go-concurrency': {
    productionScenario: 'A batch importer uses an errgroup and a fixed concurrency limit to parallelize remote lookups without exhausting its database pool. Cancellation propagates from the request through every send, receive, and blocking dependency call.',
    failureModes: [
      'Cause: a goroutine blocks on an unobserved channel send after cancellation; consequence: leaked goroutines retain request data and resources.',
      'Cause: multiple goroutines mutate a map without synchronization; consequence: races produce undefined behavior or a runtime crash.',
      'Cause: work is spawned without a concurrency bound; consequence: connection pools and file descriptors are exhausted during traffic spikes.',
    ],
    checklist: [
      'Give every goroutine a documented completion or cancellation path.',
      'Bound parallel work to the capacity of the downstream resource.',
      'Close channels only from the sending side and handle closed receives.',
      'Run go test -race ./... in CI for concurrency-sensitive code.',
    ],
    references: [
      { title: 'The Go Memory Model', url: 'https://go.dev/ref/mem' },
      { title: 'Data Race Detector', url: 'https://go.dev/doc/articles/race_detector' },
    ],
  },
  'go-testing': {
    productionScenario: 'A pricing service uses table-driven subtests for domain rules and fuzzes its external identifier parser with a permanent seed corpus. Repository tests start a real database, apply migrations, and register deterministic cleanup through testing.T.',
    failureModes: [
      'Cause: tests wait with fixed sleeps; consequence: scheduler and host variance create slow, flaky builds.',
      'Cause: parallel subtests share mutable fixtures; consequence: races make outcomes order-dependent.',
      'Cause: integration tests substitute behavior-heavy mocks for the database; consequence: schema and transaction defects reach production.',
    ],
    checklist: [
      'Express input and expected behavior as named table cases and subtests.',
      'Register resource teardown immediately with t.Cleanup.',
      'Run unit, integration, race, and fuzz targets explicitly in CI.',
      'Record benchmark allocations and compare results under stable conditions.',
    ],
    references: [
      { title: 'Go testing package', url: 'https://pkg.go.dev/testing' },
      { title: 'Go Fuzzing', url: 'https://go.dev/doc/security/fuzz' },
    ],
  },
  'go-web': {
    productionScenario: 'A public order service composes authentication, request IDs, recovery, and timeouts around standard HTTP handlers while keeping dependencies in handler structs. On deployment termination, the server stops accepting traffic and drains active requests within a bounded deadline.',
    failureModes: [
      'Cause: middleware writes an error but continues the handler chain; consequence: protected work executes and a second response is attempted.',
      'Cause: request bodies are decoded without size limits or validation; consequence: malformed or oversized input consumes resources and enters domain logic.',
      'Cause: shutdown closes the process without draining requests; consequence: clients receive truncated responses and in-flight writes may be abandoned.',
    ],
    checklist: [
      'Set server read, write, idle, and request-level timeouts deliberately.',
      'Limit request bodies and validate decoded transport models before use.',
      'Keep middleware compatible with net/http when the framework permits it.',
      'Exercise graceful shutdown with live in-flight requests before release.',
    ],
    references: [
      { title: 'Go net/http package', url: 'https://pkg.go.dev/net/http' },
      { title: 'Gin Documentation', url: 'https://gin-gonic.com/en/docs/' },
    ],
  },
  'go-tooling': {
    productionScenario: 'A multi-module service pins its Go directive and toolchain, verifies dependencies, and produces reproducible Linux binaries in CI. Developers use a workspace locally, while release builds consume committed module metadata without local replace directives.',
    failureModes: [
      'Cause: go.sum is omitted or regenerated inconsistently; consequence: dependency integrity failures appear late and builds cease to be reproducible.',
      'Cause: a local replace directive is committed; consequence: CI cannot resolve the path or builds against unintended source.',
      'Cause: generated code is stale relative to its schema; consequence: compilation or wire compatibility fails after deployment.',
    ],
    checklist: [
      'Run go mod tidy and review both go.mod and go.sum changes.',
      'Run gofmt, go vet, tests, and vulnerability analysis in CI.',
      'Pin the intended Go toolchain for development and release jobs.',
      'Regenerate checked-in artifacts and fail CI when they differ.',
    ],
    references: [
      { title: 'Go Modules Reference', url: 'https://go.dev/ref/mod' },
      { title: 'Go Command Documentation', url: 'https://pkg.go.dev/cmd/go' },
    ],
  },
  'py-fundamentals': {
    productionScenario: 'A data ingestion worker streams a large JSON Lines export through generators and uses context managers to close files and database transactions on every path. Dataclasses represent validated internal records, while dictionaries remain confined to the untrusted input boundary.',
    failureModes: [
      'Cause: a mutable list is used as a default argument; consequence: state leaks between requests and produces order-dependent behavior.',
      'Cause: a generator is eagerly converted to a list; consequence: large inputs exhaust worker memory.',
      'Cause: resources are opened without a context manager; consequence: exceptions leak descriptors or leave transactions open.',
    ],
    checklist: [
      'Use None or a factory for every mutable default value.',
      'Stream unbounded inputs with iterators and generators.',
      'Wrap files, locks, and transactions in context managers.',
      'Choose standard-library containers and pathlib before custom helpers.',
    ],
    references: [
      { title: 'Python Language Reference', url: 'https://docs.python.org/3/reference/' },
      { title: 'Python Standard Library', url: 'https://docs.python.org/3/library/' },
    ],
  },
  'py-async': {
    productionScenario: 'A FastAPI aggregation endpoint starts independent upstream calls in an asyncio TaskGroup and applies a deadline to the whole operation. A lifespan context owns shared HTTP and database pools so connections are reused and closed cleanly.',
    failureModes: [
      'Cause: synchronous network or file I/O runs on the event-loop thread; consequence: one slow call stalls every concurrent request.',
      'Cause: tasks are created without retaining or supervising them; consequence: exceptions go unobserved and work survives request cancellation.',
      'Cause: a new client or pool is created per request; consequence: connection churn increases latency and exhausts sockets.',
    ],
    checklist: [
      'Use async-native clients for every I/O dependency in an async path.',
      'Supervise related tasks with TaskGroup and propagate cancellation.',
      'Apply explicit timeouts to external calls and aggregate operations.',
      'Create shared clients in application lifespan and close them at shutdown.',
    ],
    references: [
      { title: 'Python asyncio Documentation', url: 'https://docs.python.org/3/library/asyncio.html' },
      { title: 'FastAPI Concurrency and async await', url: 'https://fastapi.tiangolo.com/async/' },
    ],
  },
  'py-testing': {
    productionScenario: 'A billing suite composes session-scoped service containers with function-scoped transactions that roll back after each pytest case. Parametrized behavior tests cover business boundaries, while only nondeterministic external APIs are replaced with controlled fakes.',
    failureModes: [
      'Cause: a broad fixture mutates session state across tests; consequence: failures depend on execution order and parallel scheduling.',
      'Cause: patch targets the defining module instead of the consumer import; consequence: the real dependency executes during the test.',
      'Cause: implementation details are heavily mocked; consequence: refactors break tests while real integration contracts remain unverified.',
    ],
    checklist: [
      'Give fixtures the narrowest scope compatible with setup cost.',
      'Yield resources from fixtures so teardown runs after the test.',
      'Parametrize meaningful boundary and error cases with descriptive IDs.',
      'Test persistence and transport contracts against real disposable dependencies.',
    ],
    references: [
      { title: 'pytest Fixtures', url: 'https://docs.pytest.org/en/stable/how-to/fixtures.html' },
      { title: 'pytest Parametrizing Tests', url: 'https://docs.pytest.org/en/stable/how-to/parametrize.html' },
    ],
  },
  'py-types': {
    productionScenario: 'A Python API validates untrusted payloads with Pydantic models, then passes typed domain objects through strictly checked service interfaces. Protocols isolate adapters structurally, and CI rejects newly untyped public functions without changing runtime dispatch.',
    failureModes: [
      'Cause: Any spreads from an untyped dependency into domain code; consequence: the checker silently permits invalid calls and attribute access.',
      'Cause: nullable values are annotated as non-null; consequence: unchecked None reaches production-only branches.',
      'Cause: validation models are reused as persistence and domain models; consequence: transport changes leak across architectural boundaries.',
    ],
    checklist: [
      'Annotate public parameters, returns, and nullable values precisely.',
      'Run the selected type checker in strict mode for new modules.',
      'Contain Any at integration boundaries with typed adapters or stubs.',
      'Use Pydantic validation only where data crosses a trust boundary.',
    ],
    references: [
      { title: 'Python typing Documentation', url: 'https://docs.python.org/3/library/typing.html' },
      { title: 'mypy Documentation', url: 'https://mypy.readthedocs.io/en/stable/' },
    ],
  },
  'py-performance': {
    productionScenario: 'A recommendation worker captures a representative cProfile trace, identifies a Python aggregation loop as the dominant cumulative cost, and replaces it with a NumPy ufunc pipeline. Benchmarks include wall time, allocations, and serialization overhead before the optimized path is released.',
    failureModes: [
      'Cause: optimization starts from intuition instead of a production-like profile; consequence: complexity increases while the actual bottleneck remains.',
      'Cause: ProcessPoolExecutor receives large objects for small tasks; consequence: pickle and IPC overhead erase parallel speedup.',
      'Cause: NumPy operations create repeated temporary arrays; consequence: memory bandwidth and peak usage dominate computation.',
    ],
    checklist: [
      'Profile representative inputs and sort by cumulative or total time as appropriate.',
      'Benchmark the baseline and candidate under the same environment.',
      'Select sets, generators, arrays, or caches from measured access patterns.',
      'Include process startup, serialization, and memory cost in parallelism tests.',
    ],
    references: [
      { title: 'Python Profilers', url: 'https://docs.python.org/3/library/profile.html' },
      { title: 'NumPy Universal Functions', url: 'https://numpy.org/doc/stable/reference/ufuncs.html' },
    ],
  },
}
