import type { Category } from '../lib/types'
// Categories 13–14: Go · Python
export const CATS_4: Category[] = [

// ─────────────────────────────── 13 GOLANG ───────────────────────────────────
{id:'golang',icon:'🐹',title:'Golang',skills:[

{id:'go-fundamentals',name:'Go Fundamentals & Idiomatic Go',desc:'The core language — types, interfaces, composition, and the Go way of writing clear, simple code.',
insight:'Go is opinionated about simplicity. The language has fewer features than most, and that is intentional — fewer ways to do something means more consistent codebases across teams. Fighting Go\'s idioms is the most common mistake engineers from other languages make.',
levels:['junior','middle','senior'],
junior:[
'<strong>Go has no classes — use structs with methods.</strong> A <code>type Order struct</code> with methods attached is Go\'s equivalent of a class. There is no inheritance — only composition. Embed one struct in another to reuse behaviour.',
'<strong>Zero values are meaningful — use them.</strong> Every type has a zero value: <code>0</code> for int, <code>""</code> for string, <code>nil</code> for pointers and slices, <code>false</code> for bool. A zero-value struct is often valid and ready to use — design types to exploit this.',
'<strong>Short variable declaration <code>:=</code> vs <code>var</code>.</strong> Use <code>:=</code> inside functions for brevity. Use <code>var</code> at package level or when the zero value is intentional: <code>var mu sync.Mutex</code> is clearer than <code>mu := sync.Mutex{}</code>.',
'<strong><code>defer</code> runs at function return — use it for cleanup.</strong> <code>defer rows.Close()</code>, <code>defer cancel()</code>, <code>defer tx.Rollback()</code>. Paired with the resource acquisition, it is impossible to forget cleanup even across multiple return paths.',
],
middle:[
'<strong>Interfaces are implicit — satisfy them without declaring it.</strong> If your struct has a <code>Write([]byte) (int, error)</code> method, it already implements <code>io.Writer</code>. No <code>implements</code> keyword. This keeps coupling loose and enables composability across packages.',
'<strong>Accept interfaces, return structs.</strong> A function that accepts <code>io.Reader</code> works with any reader. A function that returns <code>*os.File</code> gives callers a concrete, useful type. Returning an interface hides information the caller may need.',
'<strong>Keep interfaces small — one or two methods is ideal.</strong> <code>io.Reader</code>, <code>io.Writer</code>, <code>io.Closer</code> are each one method. Small interfaces are easier to implement, mock, and compose. A 10-method interface is usually a design smell.',
'<strong>Embed types for composition, not inheritance.</strong> <code>type AdminUser struct { User }</code> gives AdminUser all of User\'s methods. Embedding is not inheritance — AdminUser is not a subtype of User. It is a struct that happens to have User\'s methods promoted.',
],
senior:[
'<strong>Design packages around domain concepts, not utility categories.</strong> A package named <code>utils</code> or <code>helpers</code> is a bin for things with no natural home. Every exported name in a package should feel like it belongs to one coherent concept.',
'<strong>Unexported fields enforce invariants.</strong> An unexported field cannot be set directly by other packages — it can only be modified through your exported methods, which can enforce constraints. This is Go\'s encapsulation model.',
'<strong>Functional options pattern for flexible constructors.</strong> <code>NewServer(opts ...Option)</code> with <code>WithTimeout</code>, <code>WithMaxConns</code> functions. Avoids long parameter lists, is backward-compatible as new options are added, and makes call sites self-documenting.',
],
bestPractices:[
{type:'do',   text:'<strong>Follow <code>gofmt</code> and <code>golangci-lint</code> — no debate.</strong> Go formatting is not a matter of style; it is enforced by the toolchain. Run both in CI.'},
{type:'dont', text:'<strong>Do not return <code>interface{}</code> (or <code>any</code>) unless unavoidable.</strong> It throws away type safety and forces callers to type-assert. Return concrete types.'},
{type:'do',   text:'<strong>Name receivers consistently and short: <code>u *User</code>, not <code>this</code> or <code>self</code>.</strong> Go convention is 1–2 letter abbreviation of the type name.'},
{type:'warn', text:'<strong>Package-level <code>init()</code> functions run in unpredictable order.</strong> Avoid side effects in init(). Prefer explicit initialisation in main().'},
],
examples:[
{title:'Functional options pattern',lang:'go',code:`<span class="kw">type</span> Server <span class="kw">struct</span> {
    addr    <span class="kw">string</span>
    timeout time.Duration
    maxConn <span class="kw">int</span>
}
<span class="kw">type</span> Option <span class="kw">func</span>(*Server)

<span class="kw">func</span> WithTimeout(d time.Duration) Option {
    <span class="kw">return func</span>(s *Server) { s.timeout = d }
}
<span class="kw">func</span> WithMaxConns(n <span class="kw">int</span>) Option {
    <span class="kw">return func</span>(s *Server) { s.maxConn = n }
}
<span class="kw">func</span> NewServer(addr <span class="kw">string</span>, opts ...Option) *Server {
    s := &Server{addr: addr, timeout: 30 * time.Second, maxConn: 100}
    <span class="kw">for</span> _, o := range opts { o(s) }
    <span class="kw">return</span> s
}
<span class="cmt">// Usage: NewServer(":8080", WithTimeout(10*time.Second))</span>`,note:'Adding a new option never changes the signature of NewServer — fully backward-compatible. Call sites are self-documenting without needing named parameters.'},
]},

{id:'go-errors',name:'Error Handling & Panics',desc:'Go\'s explicit error return model — wrapping, sentinel errors, and when panic is actually appropriate.',
insight:'Go errors are values, not exceptions. This forces every caller to decide what to do with an error at the point it occurs — rather than letting it bubble up silently until it crashes somewhere unrelated. The verbosity is the feature: explicit error handling means fewer surprises in production.',
levels:['junior','middle','senior'],
junior:[
'<strong>Always handle or explicitly ignore errors.</strong> <code>result, err := doSomething()</code>. If you ignore err with <code>_</code>, write a comment explaining why. An unhandled error is a silent failure waiting to surface at the worst time.',
'<strong>Return <code>error</code> as the last return value — always.</strong> Go convention: <code>func GetUser(id string) (*User, error)</code>. The caller checks <code>if err != nil</code>. Do not return error as the first value or embed it in the result struct.',
'<strong>Panic is not for expected errors.</strong> Panic for programmer errors: nil pointer you should never receive, index out of bounds that should never happen. Never panic for I/O failures, validation errors, or anything that depends on external input.',
],
middle:[
'<strong>Wrap errors with context using <code>fmt.Errorf("...: %w", err)</code>.</strong> The <code>%w</code> verb wraps the error so callers can use <code>errors.Is</code> and <code>errors.As</code> to unwrap it. Without wrapping, the error message loses context as it propagates up the call stack.',
'<strong>Sentinel errors for expected conditions: <code>var ErrNotFound = errors.New("not found")</code>.</strong> Callers use <code>errors.Is(err, ErrNotFound)</code> — this works correctly through wrapped errors. String comparison (<code>err.Error() == "not found"</code>) breaks with wrapping.',
'<strong>Custom error types carry structured context.</strong> <code>type ValidationError struct { Field string; Message string }</code> with <code>func (e *ValidationError) Error() string</code>. Callers use <code>errors.As(err, &ve)</code> to extract the fields. Richer than string errors for programmatic handling.',
],
senior:[
'<strong>Error handling at the boundary, not everywhere.</strong> Internal functions can return raw errors. At the service boundary — HTTP handler, gRPC handler, CLI — translate to the appropriate response code with a user-facing message. Do not log the same error at every layer.',
'<strong><code>recover()</code> in deferred functions for graceful panic handling.</strong> A web server\'s middleware should recover from panics, log them, and return 500 — not crash the entire process. Wrap with <code>defer func() { if r := recover(); r != nil { ... } }()</code>.',
],
bestPractices:[
{type:'do',   text:'<strong>Wrap errors at every layer boundary with <code>%w</code>.</strong> "failed to create order: failed to charge payment: card declined" is debuggable. "card declined" alone is not.'},
{type:'dont', text:'<strong>Do not log and return the same error.</strong> Pick one: log it here and return nil, or return it and let the caller decide. Logging at every layer creates duplicate noise.'},
{type:'warn', text:'<strong><code>errors.Is</code> checks the entire chain — <code>==</code> does not.</strong> After wrapping, <code>err == ErrNotFound</code> is always false. Always use <code>errors.Is(err, ErrNotFound)</code>.'},
],
examples:[
{title:'Wrapping and unwrapping errors',lang:'go',code:`<span class="kw">var</span> ErrNotFound = errors.New(<span class="str">"not found"</span>)

<span class="kw">type</span> ValidationError <span class="kw">struct</span> { Field, Message <span class="kw">string</span> }
<span class="kw">func</span> (e *ValidationError) Error() <span class="kw">string</span> {
    <span class="kw">return</span> fmt.Sprintf(<span class="str">"validation failed on %s: %s"</span>, e.Field, e.Message)
}

<span class="kw">func</span> GetOrder(ctx context.Context, id <span class="kw">string</span>) (*Order, error) {
    o, err := db.Find(ctx, id)
    <span class="kw">if</span> err == sql.ErrNoRows {
        <span class="kw">return</span> nil, fmt.Errorf(<span class="str">"GetOrder %s: %w"</span>, id, ErrNotFound)
    }
    <span class="kw">return</span> o, fmt.Errorf(<span class="str">"GetOrder: %w"</span>, err)
}

<span class="cmt">// Caller:</span>
_, err := GetOrder(ctx, <span class="str">"abc"</span>)
<span class="kw">if</span> errors.Is(err, ErrNotFound) { <span class="cmt">/* 404 */</span> }
<span class="kw">var</span> ve *ValidationError
<span class="kw">if</span> errors.As(err, &ve) { <span class="cmt">/* use ve.Field, ve.Message */</span> }`,note:'errors.Is unwraps the chain to find ErrNotFound even through multiple fmt.Errorf("%w") wrappers. errors.As finds the first matching type in the chain.'},
]},

{id:'go-concurrency',name:'Goroutines & Channels',desc:'Go\'s concurrency primitives — goroutines, channels, select, sync primitives, and patterns for safe concurrent code.',
insight:'A goroutine costs ~2KB of stack and is multiplexed onto OS threads by the Go scheduler. You can spawn thousands of them. The constraint is not the goroutine count — it is the resources they contend for: DB connections, file descriptors, and shared memory.',
levels:['junior','middle','senior'],
junior:[
'<strong>Every goroutine needs a defined exit path.</strong> <code>go func() { ... }()</code> that runs forever leaks memory. Pass a <code>context.Context</code> and select on <code>ctx.Done()</code>, or close a quit channel to signal termination.',
'<strong>Channels communicate and synchronise — pick one purpose per channel.</strong> A channel used for both signalling (send on done) and data transfer is confusing. Keep them separate. Unbuffered channel: sender blocks until receiver is ready. Buffered: sender blocks only when buffer is full.',
'<strong><code>sync.WaitGroup</code> waits for a group of goroutines.</strong> <code>wg.Add(1)</code> before <code>go</code>, <code>defer wg.Done()</code> inside the goroutine, <code>wg.Wait()</code> at the end. Calling <code>Add</code> inside the goroutine is a race condition.',
],
middle:[
'<strong><code>select</code> is the switch statement for channels.</strong> <code>select { case msg := <-ch: ... case <-ctx.Done(): return }</code>. It blocks until one case is ready. With a <code>default</code> case, it is non-blocking. Use for timeouts, cancellation, and fan-in.',
'<strong>Mutex for shared state, channels for ownership transfer.</strong> A <code>sync.Mutex</code> protects a value that multiple goroutines read and write. A channel transfers ownership of a value from one goroutine to another. Use the right tool — mixing them causes both complexity and races.',
'<strong><code>sync.Once</code> for one-time initialisation.</strong> <code>var once sync.Once; once.Do(func() { expensive() })</code>. Thread-safe, no locks in the caller, runs exactly once regardless of how many goroutines call it simultaneously. Standard pattern for lazy singletons.',
'<strong><code>errgroup</code> for fan-out with error propagation.</strong> <code>errgroup.WithContext</code> runs N goroutines; the first error cancels the context for all others. Replaces manual WaitGroup + error channel aggregation for most fan-out use cases.',
],
senior:[
'<strong>Worker pool bounds concurrency and resource usage.</strong> Unbounded goroutine spawning works at 100 req/s; at 100,000 it creates 100,000 goroutines with concurrent DB calls. A buffered channel as a semaphore (<code>sem <- struct{}{}</code> to acquire, <code><-sem</code> to release) gives you a simple, effective pool.',
'<strong>Use <code>-race</code> in tests and CI — it is the only reliable way to detect data races.</strong> The race detector adds ~5–10× overhead but catches races that would only manifest under specific scheduling conditions in production. Never ship without running it.',
],
bestPractices:[
{type:'do',   text:'<strong>Close channels from the sender, never the receiver.</strong> A closed channel panics on send. Only the goroutine that writes to a channel should close it.'},
{type:'dont', text:'<strong>Do not share memory between goroutines without synchronisation.</strong> Reading and writing a map from two goroutines without a mutex is a data race — undefined behaviour in Go.'},
{type:'warn', text:'<strong>Goroutine leaks are silent memory leaks.</strong> Use <code>goleak</code> in tests to detect goroutines that outlive the test. They compound over time.'},
],
examples:[
{title:'Worker pool with semaphore',lang:'go',code:`<span class="kw">func</span> ProcessAll(ctx context.Context, items []Item) error {
    sem := make(<span class="kw">chan</span> <span class="kw">struct</span>{}, 10) <span class="cmt">// max 10 concurrent workers</span>
    g, ctx := errgroup.WithContext(ctx)

    <span class="kw">for</span> _, item := range items {
        item := item <span class="cmt">// capture loop var</span>
        g.Go(<span class="kw">func</span>() error {
            sem <- <span class="kw">struct</span>{}{}       <span class="cmt">// acquire slot</span>
            <span class="kw">defer func</span>() { <-sem }() <span class="cmt">// release slot</span>
            <span class="kw">return</span> process(ctx, item)
        })
    }
    <span class="kw">return</span> g.Wait()
}`,note:'sem <- struct{}{} blocks when 10 workers are active. <-sem releases the slot. errgroup cancels ctx on first error — all workers that check ctx.Done() stop early.'},
{title:'Fan-in with select',lang:'go',code:`<span class="kw">func</span> Merge(ctx context.Context, ch1, ch2 <-<span class="kw">chan</span> Event) <-<span class="kw">chan</span> Event {
    out := make(<span class="kw">chan</span> Event)
    go <span class="kw">func</span>() {
        <span class="kw">defer</span> close(out)
        <span class="kw">for</span> {
            <span class="kw">select</span> {
            <span class="kw">case</span> e, ok := <-ch1:
                <span class="kw">if</span> !ok { ch1 = nil } <span class="kw">else</span> { out <- e }
            <span class="kw">case</span> e, ok := <-ch2:
                <span class="kw">if</span> !ok { ch2 = nil } <span class="kw">else</span> { out <- e }
            <span class="kw">case</span> <-ctx.Done():
                <span class="kw">return</span>
            }
            <span class="kw">if</span> ch1 == nil && ch2 == nil { <span class="kw">return</span> }
        }
    }()
    <span class="kw">return</span> out
}`,note:'Setting a closed channel to nil removes it from select — a nil channel is never selected. When both are nil, all input is exhausted and the goroutine exits cleanly.'},
]},

{id:'go-testing',name:'Go Testing',desc:'The testing package, testify, table-driven tests, benchmarks, and integration testing with Testcontainers.',
insight:'Go\'s testing package is intentionally minimal — no magic, no annotations, no test lifecycle hooks by default. This forces explicit setup and teardown, which is harder to write but much easier to debug. The lack of magic is the feature.',
levels:['junior','middle','senior'],
junior:[
'<strong>Test functions must be named <code>TestXxx</code> and accept <code>*testing.T</code>.</strong> <code>func TestCreateOrder(t *testing.T)</code>. Run with <code>go test ./...</code>. Subtests use <code>t.Run("name", func(t *testing.T) {...})</code> — they run in sequence and share the parent\'s failure state.',
'<strong>Use <code>t.Fatal</code> to stop on critical failures, <code>t.Error</code> to accumulate.</strong> <code>t.Fatal</code> calls <code>runtime.Goexit()</code> — it stops the current test function immediately. <code>t.Error</code> marks failure but continues — useful for collecting all failures in one run.',
'<strong><code>t.Cleanup</code> registers teardown — runs even if the test panics.</strong> <code>t.Cleanup(func() { db.Close() })</code> is safer than <code>defer db.Close()</code> at the test level — it runs after all subtests complete, not just when the parent function returns.',
],
middle:[
'<strong>Table-driven tests: one function, many cases, no duplication.</strong> A slice of anonymous structs: <code>tests := []struct{ name, input string; want int }{...}</code>. Loop over them with <code>t.Run(tt.name, ...)</code>. Adding a test case is one struct — no boilerplate.',
'<strong>Testify\'s <code>require</code> vs <code>assert</code>: know the difference.</strong> <code>require.NoError(t, err)</code> calls <code>t.FailNow()</code> — stops the test. <code>assert.NoError(t, err)</code> calls <code>t.Fail()</code> — continues. Use <code>require</code> when subsequent assertions are meaningless if this one fails.',
'<strong>Benchmarks measure allocations, not just time.</strong> <code>func BenchmarkFoo(b *testing.B)</code> with <code>b.ReportAllocs()</code>. Run with <code>go test -bench=. -benchmem</code>. The output shows ns/op, B/op, allocs/op — all three matter for high-performance code.',
'<strong>Fuzz tests find edge cases you did not think of.</strong> <code>func FuzzParseURL(f *testing.F)</code>. The fuzzer mutates inputs and calls your function — it finds panics and incorrect behaviour with inputs you would never write manually. Introduced in Go 1.18.',
],
senior:[
'<strong>Testcontainers for real dependency integration tests.</strong> <code>postgres.Run(ctx, "postgres:16")</code> starts a real Postgres container, returns a connection string, and registers <code>t.Cleanup</code> to tear it down. Tests run against real infrastructure — no mock surprises.',
'<strong>Golden files for complex output testing.</strong> Store expected output in a <code>testdata/</code> file. Compare actual output to the file. Update with <code>-update</code> flag. Useful for JSON responses, SQL queries, template output — anything where the expected value is too long for a struct field.',
],
bestPractices:[
{type:'do',   text:'<strong>Run <code>go test -race ./...</code> in CI.</strong> Race conditions in Go are undefined behaviour. The race detector is the only reliable way to find them before production.'},
{type:'dont', text:'<strong>Do not use <code>time.Sleep</code> in tests.</strong> It makes tests slow and flaky. Use channels, <code>sync.WaitGroup</code>, or <code>require.Eventually</code> to wait for conditions.'},
{type:'warn', text:'<strong>Parallel subtests share the parent <code>t</code> — be careful with <code>t.Cleanup</code>.</strong> Call <code>t.Parallel()</code> inside <code>t.Run</code>, not outside. Loop variable capture is the most common parallel test bug.'},
],
examples:[
{title:'Table-driven test with subtests',lang:'go',code:`<span class="kw">func</span> TestDiscount(t *testing.T) {
    tests := []<span class="kw">struct</span> {
        name     <span class="kw">string</span>
        tier     <span class="kw">string</span>
        price    int64
        wantTotal int64
    }{
        {<span class="str">"vip 10% off"</span>,    <span class="str">"vip"</span>,     10000, 9000},
        {<span class="str">"regular no disc"</span>, <span class="str">"regular"</span>, 10000, 10000},
        {<span class="str">"zero price"</span>,     <span class="str">"vip"</span>,     0,     0},
    }
    <span class="kw">for</span> _, tt := range tests {
        tt := tt <span class="cmt">// capture range var for parallel</span>
        t.Run(tt.name, <span class="kw">func</span>(t *testing.T) {
            t.Parallel()
            got := ApplyDiscount(tt.tier, tt.price)
            require.Equal(t, tt.wantTotal, got)
        })
    }
}`,note:'tt := tt captures the loop variable before t.Parallel() releases the goroutine. Without it, all subtests share the last value of tt — a classic Go trap. Fixed automatically in Go 1.22+.'},
{title:'Testcontainers integration test',lang:'go',code:`<span class="kw">func</span> TestUserRepo(t *testing.T) {
    ctx := context.Background()
    pg, err := postgres.Run(ctx, <span class="str">"postgres:16-alpine"</span>,
        postgres.WithDatabase(<span class="str">"testdb"</span>),
        testcontainers.WithWaitStrategy(
            wait.ForLog(<span class="str">"database system is ready"</span>)))
    require.NoError(t, err)
    t.Cleanup(<span class="kw">func</span>() { pg.Terminate(ctx) })

    db, _ := sqlx.Connect(<span class="str">"postgres"</span>, pg.ConnectionString(ctx))
    runMigrations(db)

    repo := NewUserRepo(db)
    user, err := repo.Create(ctx, <span class="str">"alice@example.com"</span>)
    require.NoError(t, err)
    require.Equal(t, <span class="str">"alice@example.com"</span>, user.Email)
}`,note:'pg.Terminate is registered in t.Cleanup — runs after all subtests, even on panic. The container is fresh per test function — no shared state between tests.'},
]},

{id:'go-web',name:'Go Web (Gin / Chi / Echo)',desc:'HTTP routing, middleware, request binding, and structured responses in Go\'s most popular web frameworks.',
insight:'Go\'s <code>net/http</code> standard library is production-ready on its own. Frameworks like Gin and Chi add routing, middleware chaining, and request binding — but they are thin wrappers. Understanding the standard library means you can debug any framework.',
levels:['junior','middle','senior'],
junior:[
'<strong>Route parameters, query params, and body binding are different things.</strong> <code>c.Param("id")</code> for path params. <code>c.Query("status")</code> for query strings. <code>c.ShouldBindJSON(&req)</code> for request bodies. Gin validates struct tags on bind.',
'<strong>Middleware runs before and after handlers — use it for cross-cutting concerns.</strong> Auth, logging, rate limiting, request ID injection. <code>r.Use(middleware)</code> applies globally; <code>r.Group("/api").Use(authMiddleware)</code> applies to a route group.',
'<strong>Always call <code>c.Abort()</code> (not just <code>return</code>) when short-circuiting in middleware.</strong> Without Abort, the next handler in the chain runs even after you wrote an error response. <code>c.AbortWithStatusJSON(401, ...)</code> writes the response and stops the chain.',
],
middle:[
'<strong>Bind then validate — two separate steps.</strong> <code>ShouldBindJSON</code> handles JSON decoding and basic type validation. Use <code>go-playground/validator</code> for business rules: <code>validate:"required,email,min=5"</code>. Return structured validation errors from a shared helper.',
'<strong>Graceful shutdown drains in-flight requests.</strong> <code>srv.Shutdown(ctx)</code> stops accepting new connections and waits for active requests to complete — up to the context deadline. Without it, a SIGTERM kills connections mid-request.',
'<strong>Route groups keep related routes and their middleware together.</strong> <code>v1 := r.Group("/v1"); v1.Use(rateLimiter); v1.GET("/orders", ...)</code>. Groups make it easy to apply middleware to a subset of routes and keep the routing table readable.',
],
senior:[
'<strong>Chi\'s middleware composability is its main advantage over Gin.</strong> Chi uses standard <code>http.Handler</code> and <code>http.HandlerFunc</code> — any standard library middleware works. Gin uses its own context type, which breaks compatibility with the wider Go HTTP ecosystem.',
'<strong>Custom context key types prevent key collisions.</strong> <code>type contextKey string; const userKey contextKey = "user"</code>. Using a plain string key risks collision with another package using the same string. Typed keys are unique per package.',
],
bestPractices:[
{type:'do',   text:'<strong>Return consistent error responses from a single helper.</strong> All handlers call the same <code>respondError(c, code, msg)</code> — consistent shape, consistent status codes, one place to add logging.'},
{type:'dont', text:'<strong>Do not store large objects in the Gin context.</strong> <code>c.Set("db", db)</code> for the entire DB pool on every request is an anti-pattern. Inject dependencies at startup, not per-request.'},
{type:'warn', text:'<strong>Binding does not validate automatically in all frameworks.</strong> Check whether <code>ShouldBind</code> vs <code>MustBind</code> vs manual validate call is correct for your framework version.'},
],
examples:[
{title:'Gin router with middleware groups',lang:'go',code:`<span class="kw">func</span> NewRouter(h *Handlers, auth gin.HandlerFunc) *gin.Engine {
    r := gin.New()
    r.Use(RequestID(), StructuredLogger(), Recovery())

    r.GET(<span class="str">"/health"</span>, h.Health)

    v1 := r.Group(<span class="str">"/v1"</span>)
    v1.Use(auth)
    {
        orders := v1.Group(<span class="str">"/orders"</span>)
        orders.GET(<span class="str">""</span>,    h.ListOrders)
        orders.POST(<span class="str">""</span>,   h.CreateOrder)
        orders.GET(<span class="str">"/:id"</span>,  h.GetOrder)
        orders.PATCH(<span class="str">"/:id"</span>,h.UpdateOrder)
    }
    <span class="kw">return</span> r
}`,note:'Middleware is scoped: RequestID/Logger/Recovery apply globally; auth applies only to /v1 routes; /health is public. The {} block is cosmetic grouping — it does not affect routing.'},
{title:'Graceful shutdown',lang:'go',code:`srv := &http.Server{Addr: <span class="str">":8080"</span>, Handler: router}

go <span class="kw">func</span>() {
    <span class="kw">if</span> err := srv.ListenAndServe(); err != http.ErrServerClosed {
        log.Fatal(err)
    }
}()

quit := make(<span class="kw">chan</span> os.Signal, 1)
signal.Notify(quit, syscall.SIGTERM, syscall.SIGINT)
<-quit

ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
<span class="kw">defer</span> cancel()
<span class="kw">if</span> err := srv.Shutdown(ctx); err != nil {
    log.Fatal(<span class="str">"forced shutdown:"</span>, err)
}`,note:'Shutdown stops accepting new connections and waits up to 30 seconds for active requests to complete. ErrServerClosed is the expected error after Shutdown — it is not a real error.'},
]},

{id:'go-tooling',name:'Go Tooling & Modules',desc:'go modules, build flags, linting, and the standard toolchain — everything between writing code and shipping it.',
insight:'Go\'s toolchain is part of the language design. <code>go build</code>, <code>go test</code>, <code>go mod</code>, and <code>go generate</code> are not third-party tools — they are the canonical way to build, test, manage dependencies, and generate code. Knowing the toolchain is knowing Go.',
levels:['junior','middle','senior'],
junior:[
'<strong><code>go mod tidy</code> keeps go.mod and go.sum consistent.</strong> After adding or removing imports, run <code>go mod tidy</code>. It adds missing module requirements and removes unused ones. Commit both go.mod and go.sum — go.sum is a security checksum file, not a lock file to ignore.',
'<strong><code>go vet</code> catches bugs the compiler misses.</strong> Printf format mismatches, unreachable code, incorrect sync.Mutex copies. Run <code>go vet ./...</code> in CI. It is fast and finds real bugs.',
'<strong>Build tags control compilation: <code>//go:build linux</code>.</strong> A file with <code>//go:build integration</code> at the top is only compiled when <code>-tags integration</code> is passed. Standard pattern for separating unit tests from slow integration tests.',
],
middle:[
'<strong><code>golangci-lint</code> runs many linters in one pass.</strong> staticcheck, errcheck, gosec, revive, and 60+ more. Configure with <code>.golangci.yml</code>. Run in CI — it catches everything from unused variables to security issues. One tool to rule them all.',
'<strong><code>go generate</code> automates code generation.</strong> A comment <code>//go:generate mockgen -source=repo.go -destination=mock_repo.go</code> in your source file. Run <code>go generate ./...</code> to regenerate all mocks, protobuf stubs, and other generated files. Commit generated files.',
'<strong>Replace directives for local development.</strong> <code>replace github.com/myorg/lib => ../lib</code> in go.mod points a dependency to a local path. Remove before committing. Useful when working on a library and a consumer simultaneously.',
],
senior:[
'<strong>Build constraints for cross-compilation and platform-specific code.</strong> <code>GOOS=linux GOARCH=amd64 go build</code> compiles a Linux binary on any host. Go\'s cross-compilation is first-class — no toolchain swapping, no Docker required for most targets.',
'<strong>Workspace mode for multi-module repositories.</strong> <code>go work init</code> creates a go.work file that links multiple modules. All modules resolve to local versions — no need for replace directives during active cross-module development.',
],
bestPractices:[
{type:'do',   text:'<strong>Pin Go version in go.mod and in CI.</strong> <code>go 1.22.3</code> in go.mod + <code>go-version: \'1.22.3\'</code> in GitHub Actions. Different Go versions can produce different binaries.'},
{type:'dont', text:'<strong>Do not add go.sum to .gitignore.</strong> go.sum is a security file — it verifies module content. Committing it prevents supply chain attacks via module content substitution.'},
{type:'do',   text:'<strong>Use <code>govulncheck</code> to scan for vulnerabilities in your call graph.</strong> Unlike generic CVE scanners, it only reports vulnerabilities in code paths you actually call — fewer false positives.'},
],
examples:[
{title:'golangci-lint config',lang:'yaml',code:`<span class="cmt"># .golangci.yml</span>
linters:
  enable:
    - errcheck      <span class="cmt"># unchecked errors</span>
    - staticcheck   <span class="cmt"># comprehensive static analysis</span>
    - gosec         <span class="cmt"># security issues</span>
    - revive        <span class="cmt"># style and best practices</span>
    - gocritic      <span class="cmt"># performance and correctness</span>
    - exhaustive    <span class="cmt"># switch exhaustiveness on enums</span>

linters-settings:
  errcheck:
    check-type-assertions: true
  gosec:
    excludes: [G404] <span class="cmt"># allow math/rand in non-crypto contexts</span>

issues:
  exclude-rules:
    - path: _test\.go
      linters: [gosec, errcheck]`,note:'exhaustive catches switch statements on enum-like const types that are missing cases — Go has no enum keyword but this pattern is common and exhaustive enforces it.'},
]}

]}, // end Golang category

// ─────────────────────────────── 14 PYTHON ────────────────────────────────────
{id:'python',icon:'🐍',title:'Python',skills:[

{id:'py-fundamentals',name:'Python Fundamentals & Pythonic Code',desc:'Writing idiomatic Python — list comprehensions, generators, context managers, and the standard library.',
insight:'Pythonic code is not just concise — it is readable. The Zen of Python says "readability counts" and "there should be one obvious way to do it." When you write Python, ask: would a Python developer reading this immediately know what it does? If yes, it is probably Pythonic.',
levels:['junior','middle','senior'],
junior:[
'<strong>List comprehensions over map/filter for simple transformations.</strong> <code>[x*2 for x in nums if x > 0]</code> is more readable than <code>list(filter(lambda x: x>0, map(lambda x: x*2, nums)))</code>. Use them for simple cases; use loops when the logic is complex.',
'<strong>Context managers (<code>with</code>) for resource management.</strong> <code>with open("file") as f:</code> ensures the file is closed even if an exception is raised. Use context managers for any resource that needs explicit cleanup: files, DB connections, locks.',
'<strong>f-strings for string formatting — not <code>%</code> or <code>.format()</code>.</strong> <code>f"Hello {name}, you have {len(items)} items"</code>. f-strings are faster and more readable. Supported since Python 3.6.',
'<strong>Unpack iterables with <code>*</code> and <code>**</code>.</strong> <code>first, *rest = [1,2,3,4]</code>. <code>merged = {**dict1, **dict2}</code>. <code>func(*args, **kwargs)</code>. These are not tricks — they are idiomatic Python for common patterns.',
],
middle:[
'<strong>Generators for lazy evaluation of large sequences.</strong> A generator function uses <code>yield</code> instead of <code>return</code>. It produces values on demand — only one at a time. Processing a 10GB CSV file line-by-line with a generator uses constant memory; loading it all into a list does not.',
'<strong><code>dataclasses</code> for data containers, not plain dicts.</strong> <code>@dataclass class Order: id: str; total: int</code>. Auto-generated <code>__init__</code>, <code>__repr__</code>, and <code>__eq__</code>. Type hints as documentation. <code>frozen=True</code> for immutability. Better than namedtuple, more Pythonic than a plain class.',
'<strong><code>__slots__</code> for memory-efficient classes.</strong> By default, instances store attributes in a dict. <code>__slots__ = ["id", "name"]</code> eliminates the per-instance dict — 40–60 % less memory for classes with many instances (ORM models, domain objects).',
'<strong>Protocol (structural typing) over ABC for interfaces.</strong> <code>class Readable(Protocol): def read(self) -> bytes: ...</code>. Any class with a <code>read</code> method satisfies the protocol without inheriting from it — same as Go interfaces. Checked statically by mypy, not at runtime.',
],
senior:[
'<strong>Descriptor protocol for reusable attribute logic.</strong> A descriptor class with <code>__get__</code>, <code>__set__</code>, <code>__delete__</code> methods can be reused across many classes. SQLAlchemy columns, Django model fields, and property decorators are all descriptors.',
'<strong><code>__init_subclass__</code> and metaclasses for framework-level customisation.</strong> When building frameworks or plugin systems, <code>__init_subclass__</code> is called when a class is subclassed — use it to register subclasses, validate required methods, or inject behaviour without decorators.',
],
bestPractices:[
{type:'do',   text:'<strong>Use <code>pathlib.Path</code> instead of <code>os.path</code>.</strong> <code>Path("data") / "file.csv"</code> is cleaner, cross-platform, and has methods like <code>.read_text()</code>, <code>.exists()</code>, <code>.glob()</code>.'},
{type:'dont', text:'<strong>Do not use mutable default arguments.</strong> <code>def f(items=[])</code> shares the same list across all calls. Use <code>def f(items=None)</code> and <code>if items is None: items = []</code>.'},
{type:'warn', text:'<strong>The GIL limits true parallelism for CPU-bound work.</strong> <code>threading</code> is fine for I/O-bound tasks (network, DB). For CPU-bound tasks, use <code>multiprocessing</code> or <code>ProcessPoolExecutor</code>.'},
],
examples:[
{title:'Dataclass + generator pattern',lang:'python',code:`<span class="kw">from</span> dataclasses <span class="kw">import</span> dataclass, field
<span class="kw">from</span> typing <span class="kw">import</span> Iterator

<span class="fn">@dataclass</span>
<span class="kw">class</span> <span class="type">Order</span>:
    id:      <span class="type">str</span>
    user_id: <span class="type">str</span>
    items:   list[<span class="type">str</span>] = field(default_factory=list)
    total:   <span class="type">int</span> = <span class="num">0</span>

<span class="kw">def</span> <span class="fn">read_orders</span>(path: <span class="type">str</span>) -> Iterator[Order]:
    <span class="str">"""Generator: one Order at a time — constant memory for any file size."""</span>
    <span class="kw">with</span> <span class="fn">open</span>(path) <span class="kw">as</span> f:
        <span class="kw">for</span> line <span class="kw">in</span> f:
            data = json.<span class="fn">loads</span>(line)
            <span class="kw">yield</span> <span class="type">Order</span>(**data)

<span class="cmt"># Memory: one line at a time, regardless of file size</span>
<span class="kw">for</span> order <span class="kw">in</span> <span class="fn">read_orders</span>(<span class="str">"orders.jsonl"</span>):
    <span class="fn">process</span>(order)`,note:'field(default_factory=list) is the correct way to default a mutable field — a plain items: list = [] would share the same list across all instances.'},
]},

{id:'py-async',name:'Async Python (asyncio & FastAPI)',desc:'async/await, event loop, async DB/HTTP clients, and the patterns that keep async code correct.',
insight:'Python\'s async model is single-threaded concurrency — not parallelism. One event loop, many coroutines, each yielding control when waiting on I/O. The constraint is the same as Node.js: one blocking call anywhere blocks everything. The benefit is the same too: thousands of concurrent I/O operations on one thread.',
levels:['junior','middle','senior'],
junior:[
'<strong><code>async def</code> creates a coroutine — <code>await</code> runs it.</strong> Calling <code>my_coroutine()</code> does nothing — it returns a coroutine object. <code>await my_coroutine()</code> actually runs it. You can only <code>await</code> inside an <code>async def</code> function.',
'<strong>Never call blocking functions in async code.</strong> <code>time.sleep(1)</code> in an async function blocks the entire event loop for 1 second — nothing else runs. Use <code>await asyncio.sleep(1)</code>. Same for blocking file I/O, <code>requests</code> library — use async alternatives.',
'<strong>Use async-native libraries in async code.</strong> <code>httpx.AsyncClient</code> for HTTP. <code>asyncpg</code> or <code>SQLAlchemy async</code> for Postgres. <code>aioredis</code> for Redis. Mixing <code>requests</code> (sync) into async code defeats the purpose.',
],
middle:[
'<strong><code>asyncio.gather</code> runs coroutines concurrently.</strong> <code>profile, orders, notifs = await asyncio.gather(get_profile(uid), get_orders(uid), get_notifs(uid))</code>. All three start simultaneously — total time = slowest, not sum. Like Go\'s errgroup.',
'<strong><code>asyncio.TaskGroup</code> (Python 3.11+) handles cancellation correctly.</strong> If one task fails, TaskGroup cancels all others. <code>gather</code> does not do this by default. Prefer TaskGroup for new code on Python 3.11+.',
'<strong>Connection pools are essential in async — open one, share it.</strong> Creating a new DB connection per request is expensive. <code>asyncpg</code> and <code>SQLAlchemy async</code> maintain a pool. Create the pool at startup, inject it into handlers, close it at shutdown.',
'<strong>FastAPI dependency injection manages shared resources cleanly.</strong> <code>async def get_db() -> AsyncGenerator[AsyncSession, None]:</code> — yield the session, FastAPI closes it after the request. Lifespan context for pool startup/shutdown at app level.',
],
senior:[
'<strong>Background tasks in FastAPI are fire-and-forget.</strong> <code>background_tasks.add_task(send_email, user.email)</code> runs after the response is sent — the client does not wait. For durable tasks, use a proper queue (Celery, Asynq-equivalent); background tasks are lost on process restart.',
'<strong>Structuring async apps: avoid mixing sync and async freely.</strong> <code>run_in_executor</code> runs a blocking function in a thread pool from async code. Use it for legacy sync libraries. But every <code>run_in_executor</code> is a signal that you should find or write an async alternative.',
],
bestPractices:[
{type:'do',   text:'<strong>Create one <code>httpx.AsyncClient</code> per app, not per request.</strong> A shared client uses connection pooling. A new client per request opens a new TCP connection each time.'},
{type:'dont', text:'<strong>Do not mix <code>asyncio.run()</code> inside an already-running event loop.</strong> Nest coroutines with <code>await</code>; use <code>asyncio.run()</code> only at the top level (main, test entry point).'},
{type:'warn', text:'<strong>Exception handling in <code>gather</code> is tricky.</strong> By default, <code>gather</code> raises the first exception and ignores the rest. Use <code>return_exceptions=True</code> to collect all results and check each.'},
],
examples:[
{title:'FastAPI with async DB pool + DI',lang:'python',code:`<span class="kw">from</span> contextlib <span class="kw">import</span> asynccontextmanager
<span class="kw">from</span> fastapi <span class="kw">import</span> FastAPI, Depends
<span class="kw">from</span> sqlalchemy.ext.asyncio <span class="kw">import</span> create_async_engine, AsyncSession

engine = <span class="fn">create_async_engine</span>(DATABASE_URL, pool_size=<span class="num">10</span>)

<span class="fn">@asynccontextmanager</span>
<span class="kw">async def</span> <span class="fn">lifespan</span>(app: FastAPI):
    <span class="kw">yield</span>  <span class="cmt"># startup done; serve requests</span>
    <span class="kw">await</span> engine.<span class="fn">dispose</span>()  <span class="cmt"># shutdown: close pool</span>

app = <span class="fn">FastAPI</span>(lifespan=lifespan)

<span class="kw">async def</span> <span class="fn">get_db</span>():
    <span class="kw">async with</span> <span class="fn">AsyncSession</span>(engine) <span class="kw">as</span> session:
        <span class="kw">yield</span> session  <span class="cmt"># FastAPI closes session after request</span>

<span class="fn">@app.get</span>(<span class="str">"/orders/{id}"</span>)
<span class="kw">async def</span> <span class="fn">get_order</span>(id: <span class="type">str</span>, db: AsyncSession = <span class="fn">Depends</span>(get_db)):
    <span class="kw">return await</span> db.<span class="fn">get</span>(Order, id)`,note:'lifespan manages pool creation and cleanup at app start/stop — not per-request. Depends(get_db) injects a session per request and closes it automatically after the response is sent.'},
{title:'Concurrent calls with TaskGroup',lang:'python',code:`<span class="kw">async def</span> <span class="fn">get_dashboard</span>(user_id: <span class="type">str</span>) -> <span class="type">dict</span>:
    <span class="kw">async with</span> asyncio.<span class="fn">TaskGroup</span>() <span class="kw">as</span> tg:
        t_profile = tg.<span class="fn">create_task</span>(<span class="fn">get_profile</span>(user_id))
        t_orders  = tg.<span class="fn">create_task</span>(<span class="fn">get_orders</span>(user_id))
        t_notifs  = tg.<span class="fn">create_task</span>(<span class="fn">get_notifs</span>(user_id))
    <span class="cmt"># All tasks are done here — any exception is re-raised</span>
    <span class="kw">return</span> {
        <span class="str">"profile"</span>: t_profile.<span class="fn">result</span>(),
        <span class="str">"orders"</span>:  t_orders.<span class="fn">result</span>(),
        <span class="str">"notifs"</span>:  t_notifs.<span class="fn">result</span>(),
    }`,note:'TaskGroup cancels all tasks if any one fails — unlike gather which lets other tasks continue. Available in Python 3.11+. Total time = slowest task, not sum.'},
]},

{id:'py-testing',name:'Python Testing (pytest)',desc:'pytest fixtures, parametrize, conftest, mocking, and integration testing with real dependencies.',
insight:'pytest is the de-facto Python testing framework not because of its syntax, but because of its fixture system. Fixtures with dependency injection and automatic teardown make test setup composable — a DB fixture can depend on a schema fixture which depends on a connection fixture, and pytest wires them all together.',
levels:['junior','middle','senior'],
junior:[
'<strong>Test functions start with <code>test_</code> — no class required.</strong> pytest discovers and runs any function named <code>test_something</code> in a <code>test_*.py</code> file. No boilerplate inheritance from <code>unittest.TestCase</code>.',
'<strong><code>assert</code> is enough — pytest rewrites it to show diffs.</strong> <code>assert result == expected</code>. On failure, pytest shows the actual vs expected values with a diff. No need for <code>self.assertEqual</code> or assertion helpers for simple cases.',
'<strong>Fixtures provide reusable test resources via function arguments.</strong> A test that needs a DB connection declares <code>def test_create(db):</code> — pytest sees the <code>db</code> fixture and injects it. Fixtures can be scoped: function (default), class, module, session.',
],
middle:[
'<strong><code>@pytest.mark.parametrize</code> is table-driven testing.</strong> <code>@pytest.mark.parametrize("input,expected", [(1, 2), (0, 0), (-1, -2)])</code>. Each tuple is a separate test run. Adding a case adds one tuple — no boilerplate.',
'<strong>conftest.py is the fixture registry for a directory.</strong> Fixtures defined in <code>conftest.py</code> are automatically available to all tests in the same directory and subdirectories. No import needed. The standard place for shared fixtures: DB sessions, HTTP clients, test users.',
'<strong><code>unittest.mock.patch</code> and <code>pytest-mock</code> for isolating dependencies.</strong> <code>mocker.patch("mymodule.requests.get", return_value=mock_response)</code>. Prefer patching at the point of use, not at the definition — patch where it is imported, not where it is defined.',
'<strong>Use <code>pytest-asyncio</code> for async test functions.</strong> <code>@pytest.mark.asyncio async def test_fetch():</code>. Configure <code>asyncio_mode = "auto"</code> in pyproject.toml to avoid marking every test explicitly.',
],
senior:[
'<strong>Factory fixtures for complex object creation.</strong> A fixture that returns a factory function: <code>def make_order(**kwargs): return Order(id="test-id", **{**defaults, **kwargs})</code>. Tests call <code>make_order(total=5000)</code> — overriding only what matters for the test.',
'<strong><code>pytest-cov</code> + branch coverage reveals untested paths.</strong> <code>pytest --cov=src --cov-branch --cov-report=html</code>. Branch coverage tracks whether both sides of every <code>if</code> were tested — line coverage alone misses untested branches.',
],
bestPractices:[
{type:'do',   text:'<strong>Scope fixtures to the narrowest useful scope.</strong> Function scope is the default — always fresh. Session scope is the fastest — one instance for the whole run. DB connections: session scope. Test-specific data: function scope.'},
{type:'dont', text:'<strong>Do not use <code>monkeypatch</code> for things that should be injectable.</strong> If you need to patch a dependency in every test, the production code needs dependency injection — not more patches.'},
{type:'warn', text:'<strong>Mocking too much couples tests to implementation.</strong> A test that mocks 5 things to test one function is testing the wiring, not the behaviour. Prefer integration tests with real dependencies for complex flows.'},
],
examples:[
{title:'conftest.py with database fixtures',lang:'python',code:`<span class="cmt"># conftest.py</span>
<span class="kw">import</span> pytest
<span class="kw">from</span> sqlalchemy <span class="kw">import</span> create_engine
<span class="kw">from</span> testcontainers.postgres <span class="kw">import</span> PostgresContainer

<span class="fn">@pytest.fixture</span>(scope=<span class="str">"session"</span>)
<span class="kw">def</span> <span class="fn">pg_container</span>():
    <span class="kw">with</span> <span class="fn">PostgresContainer</span>(<span class="str">"postgres:16"</span>) <span class="kw">as</span> pg:
        <span class="kw">yield</span> pg  <span class="cmt"># container runs for the entire test session</span>

<span class="fn">@pytest.fixture</span>(scope=<span class="str">"session"</span>)
<span class="kw">def</span> <span class="fn">engine</span>(pg_container):
    eng = <span class="fn">create_engine</span>(pg_container.<span class="fn">get_connection_url</span>())
    <span class="fn">run_migrations</span>(eng)
    <span class="kw">yield</span> eng
    eng.<span class="fn">dispose</span>()

<span class="fn">@pytest.fixture</span>  <span class="cmt"># function scope — fresh transaction per test</span>
<span class="kw">def</span> <span class="fn">db</span>(engine):
    conn = engine.<span class="fn">connect</span>()
    trans = conn.<span class="fn">begin</span>()
    <span class="kw">yield</span> conn
    trans.<span class="fn">rollback</span>()  <span class="cmt"># undo all test writes — no cleanup needed</span>
    conn.<span class="fn">close</span>()`,note:'Session-scoped container starts once per test run. Function-scoped db rolls back after each test — tests are isolated without truncating tables. Rollback is faster than DELETE.'},
{title:'Parametrize + factory fixture',lang:'python',code:`<span class="fn">@pytest.fixture</span>
<span class="kw">def</span> <span class="fn">make_order</span>(db):
    <span class="kw">def</span> <span class="fn">_factory</span>(**kwargs):
        defaults = {<span class="str">"user_id"</span>: <span class="str">"u_1"</span>, <span class="str">"total"</span>: <span class="num">1000</span>, <span class="str">"status"</span>: <span class="str">"pending"</span>}
        <span class="kw">return</span> Order.<span class="fn">create</span>(db, **{**defaults, **kwargs})
    <span class="kw">return</span> _factory

<span class="fn">@pytest.mark.parametrize</span>(<span class="str">"tier,total,expected"</span>, [
    (<span class="str">"vip"</span>,     <span class="num">10000</span>, <span class="num">9000</span>),
    (<span class="str">"regular"</span>, <span class="num">10000</span>, <span class="num">10000</span>),
    (<span class="str">"vip"</span>,     <span class="num">0</span>,     <span class="num">0</span>),
])
<span class="kw">def</span> <span class="fn">test_discount</span>(make_order, tier, total, expected):
    order = <span class="fn">make_order</span>(total=total)
    <span class="kw">assert</span> <span class="fn">apply_discount</span>(order, tier) == expected`,note:'make_order returns a factory function — tests override only the fields relevant to them. parametrize generates 3 separate test cases from the list.'},
]},

{id:'py-types',name:'Type Hints & Static Analysis',desc:'mypy, pyright, Pydantic, and making Python code self-documenting and safer through type annotations.',
insight:'Type hints do not make Python a statically-typed language — they are optional annotations that static analysers check at development time. The value is not catching every bug; it is making the codebase readable without running it and catching an important class of errors (wrong argument types, wrong return types) before code review.',
levels:['junior','middle','senior'],
junior:[
'<strong>Annotate function signatures at minimum.</strong> <code>def process(order: Order, discount: float) -> int:</code>. Return type annotations are especially valuable — they document the contract for callers.',
'<strong>Use <code>Optional[T]</code> or <code>T | None</code> for nullable values.</strong> <code>user: User | None = None</code>. A plain <code>user: User = None</code> is a lie — it says User but allows None. mypy will catch usages that forget to check for None.',
'<strong><code>list[str]</code>, <code>dict[str, int]</code> — use built-in generics (Python 3.9+).</strong> No need to import <code>List</code>, <code>Dict</code> from <code>typing</code> in modern Python. Use lowercase built-ins directly.',
],
middle:[
'<strong>Pydantic for runtime validation at system boundaries.</strong> Pydantic models parse and validate external data (JSON bodies, env vars, DB rows) with full type checking. A <code>BaseModel</code> with field annotations validates types, formats, and constraints on instantiation.',
'<strong><code>TypeVar</code> and generics for reusable typed functions.</strong> <code>T = TypeVar("T"); def first(items: list[T]) -> T | None</code> preserves type information through the function — the caller knows the return type matches the input element type.',
'<strong>Protocol for structural typing without inheritance.</strong> <code>class Saveable(Protocol): def save(self) -> None: ...</code>. Any class with a <code>save()</code> method satisfies Saveable — no explicit inheritance needed. mypy verifies this statically.',
],
senior:[
'<strong>Run mypy in strict mode in CI.</strong> <code>mypy --strict src/</code>. Strict mode enables <code>--disallow-untyped-defs</code>, <code>--disallow-any-generics</code>, <code>--warn-return-any</code>. It is painful to add to an existing codebase but invaluable to enforce from the start.',
'<strong><code>TYPE_CHECKING</code> guard for circular import issues.</strong> <code>if TYPE_CHECKING: from mymodule import HeavyClass</code> — only imported by type checkers, not at runtime. Solves circular import errors caused by type annotations without affecting runtime behaviour.',
],
bestPractices:[
{type:'do',   text:'<strong>Annotate gradually — start with public APIs and hot paths.</strong> Full annotation coverage is a goal, not a prerequisite. mypy\'s <code>--ignore-missing-imports</code> lets you start without annotating every dependency.'},
{type:'dont', text:'<strong>Do not use <code>Any</code> as a way to avoid thinking about types.</strong> <code>Any</code> disables type checking for that variable — it is an escape hatch, not a type. Use it only when the type is genuinely unknown at development time.'},
{type:'warn', text:'<strong>Pydantic v1 and v2 are not API-compatible.</strong> Many libraries still target v1. Check which version your dependencies expect before upgrading.'},
],
examples:[
{title:'Pydantic model with validation',lang:'python',code:`<span class="kw">from</span> pydantic <span class="kw">import</span> BaseModel, EmailStr, field_validator, model_validator

<span class="kw">class</span> <span class="type">CreateOrderRequest</span>(<span class="type">BaseModel</span>):
    user_email: <span class="type">EmailStr</span>
    items:      list[<span class="type">str</span>]
    total_cents:<span class="type">int</span>

    <span class="fn">@field_validator</span>(<span class="str">"total_cents"</span>)
    <span class="fn">@classmethod</span>
    <span class="kw">def</span> <span class="fn">positive_total</span>(cls, v: <span class="type">int</span>) -> <span class="type">int</span>:
        <span class="kw">if</span> v < <span class="num">0</span>: <span class="kw">raise</span> <span class="fn">ValueError</span>(<span class="str">"total must be non-negative"</span>)
        <span class="kw">return</span> v

    <span class="fn">@model_validator</span>(mode=<span class="str">"after"</span>)
    <span class="kw">def</span> <span class="fn">items_not_empty</span>(self) -> <span class="str">"CreateOrderRequest"</span>:
        <span class="kw">if not</span> self.items: <span class="kw">raise</span> <span class="fn">ValueError</span>(<span class="str">"order must have at least one item"</span>)
        <span class="kw">return</span> self

<span class="cmt"># FastAPI auto-validates on request body parse</span>
<span class="cmt"># ValidationError → 422 Unprocessable Entity automatically</span>`,note:'field_validator runs on one field. model_validator runs after all fields are validated — use it for cross-field constraints. FastAPI returns structured 422 errors from ValidationError automatically.'},
]},

{id:'py-performance',name:'Python Performance & Profiling',desc:'cProfile, line_profiler, numpy, and the techniques that actually make Python fast when it needs to be.',
insight:'Python is not slow — slow Python is slow. The same algorithm written with list comprehensions, NumPy vectorisation, and appropriate data structures is 10–100× faster than naive Python. Profile before optimising: the bottleneck is almost never where you think it is.',
levels:['junior','middle','senior'],
junior:[
'<strong>Profile before optimising — always.</strong> <code>python -m cProfile -s cumtime myscript.py</code> shows cumulative time per function. The function you think is slow is rarely the bottleneck. The profiler tells you where time actually goes.',
'<strong>Built-in data structures are faster than you think.</strong> <code>set</code> for membership testing (<code>x in my_set</code> is O(1); <code>x in my_list</code> is O(n)). <code>collections.defaultdict</code> for grouping. <code>collections.Counter</code> for frequency counts. Use the right structure.',
],
middle:[
'<strong>NumPy vectorisation eliminates Python loops for numerical work.</strong> A Python loop over 10M numbers takes seconds. The equivalent NumPy operation takes milliseconds — the loop runs in C. Any numerical transformation that looks like <code>for x in data: result.append(f(x))</code> is a candidate.',
'<strong><code>functools.lru_cache</code> for memoising pure functions.</strong> <code>@lru_cache(maxsize=128)</code> caches the last 128 unique argument combinations. Use on pure functions with expensive computation and repeated calls with the same arguments.',
'<strong>Generator pipelines for memory-efficient data processing.</strong> <code>result = sum(x**2 for x in filter(lambda x: x > 0, data))</code> — each value is processed one at a time, no intermediate lists created. Processes 10GB files with constant memory.',
],
senior:[
'<strong>Cython and ctypes for CPU-bound hot paths.</strong> A Cython file (<code>.pyx</code>) compiles Python-like code to C — 10–100× speedup for CPU-bound loops. <code>ctypes</code> calls compiled C/C++ libraries directly. Use when profiling confirms the bottleneck is a Python loop that cannot be vectorised.',
'<strong><code>concurrent.futures.ProcessPoolExecutor</code> for CPU-bound parallelism.</strong> The GIL prevents true thread parallelism for CPU work. ProcessPoolExecutor forks multiple processes — each with its own GIL. Effective for embarrassingly parallel CPU work like image processing or ML inference.',
],
bestPractices:[
{type:'do',   text:'<strong>Use <code>__slots__</code> for classes instantiated millions of times.</strong> Eliminates the per-instance <code>__dict__</code> — 40–60 % memory reduction for data-heavy workloads.'},
{type:'dont', text:'<strong>Do not concatenate strings in a loop.</strong> <code>s += piece</code> creates a new string object each iteration — O(n²) total. Use <code>"".join(pieces)</code> — O(n).'},
{type:'warn', text:'<strong>Premature use of multiprocessing adds IPC overhead.</strong> Process startup and data serialisation (pickle) cost can exceed the parallelism benefit for small datasets. Measure first.'},
],
examples:[
{title:'cProfile + line_profiler workflow',lang:'python',code:`<span class="cmt"># Step 1: find the slow function</span>
<span class="kw">import</span> cProfile
cProfile.<span class="fn">run</span>(<span class="str">"process_all(data)"</span>, sort=<span class="str">"cumulative"</span>)

<span class="cmt"># Step 2: line-by-line profile of the slow function</span>
<span class="cmt"># pip install line_profiler</span>
<span class="fn">@profile</span>  <span class="cmt"># kernprof decorates this automatically</span>
<span class="kw">def</span> <span class="fn">process_all</span>(data):
    results = []
    <span class="kw">for</span> item <span class="kw">in</span> data:          <span class="cmt"># ← where is the time?</span>
        cleaned = <span class="fn">clean</span>(item)
        results.<span class="fn">append</span>(<span class="fn">transform</span>(cleaned))
    <span class="kw">return</span> results
<span class="cmt"># kernprof -l -v script.py → shows time per line</span>

<span class="cmt"># Step 3: vectorise the hot path</span>
<span class="kw">import</span> numpy <span class="kw">as</span> np
results = np.<span class="fn">vectorize</span>(transform)(np.<span class="fn">vectorize</span>(clean)(np.<span class="fn">array</span>(data)))`,note:'cProfile finds which function is slow. line_profiler finds which line within that function. Only then do you optimise — and the fix is often one numpy call that replaces the entire loop.'},
]}

]} // end Python category

]
