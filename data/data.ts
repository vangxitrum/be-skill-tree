import type { Category } from '../lib/types'
// Categories 1–4: API Design · Auth · Databases · Caching
export const CATS_1: Category[] = [
// ─────────────────────────────── 01 API DESIGN ───────────────────────────────
{id:'api',icon:'⚡',title:'API Design',skills:[
{id:'rest',name:'REST API Design',desc:'Resource-oriented HTTP APIs — predictable, consistent, and easy to consume across any client.',
insight:'The power of REST is not the HTTP verbs — it is that resources have stable URLs every client can bookmark, cache, and share. Design the URL first; the code follows from it.',
levels:['junior','middle','senior'],
junior:[
'<strong>HTTP method = the action, URL = the resource.</strong> <code>POST /orders</code> creates an order; <code>DELETE /orders/42</code> removes it. Never encode the action in the URL: <code>/createOrder</code> is a smell.',
'<strong>Status codes carry meaning — use them precisely.</strong> 201 Created (not 200) on successful POST. 204 No Content on DELETE. 422 Unprocessable Entity for validation errors. 401 vs 403 are different: unauthenticated vs unauthorised.',
'<strong>Return a consistent error shape on every failure.</strong> Clients parse <code>error.code</code>, not <code>error.message</code>. Pick a shape and never deviate from it across the whole API.',
'<strong>Path params for identity, query params for filtering.</strong> <code>/users/42</code> identifies a specific user; <code>/users?status=active&page=2</code> filters a collection. Mixing these makes URLs unpredictable.',
],
middle:[
'<strong>Version from day one — you will need it.</strong> <code>/v1/users</code> in the path is the simplest, most client-friendly strategy. Introduce <code>/v2</code> only when breaking changes are unavoidable.',
'<strong>Cursor pagination, not offset.</strong> <code>LIMIT 20 OFFSET 5000</code> re-scans 5000 rows on every page request. Cursor-based pagination (<code>WHERE id &gt; :last_id LIMIT 20</code>) is constant cost at any depth.',
'<strong>Idempotency on writes prevents duplicate side-effects.</strong> Accept an <code>Idempotency-Key</code> header on POST. If the same key arrives twice, return the original response — no second charge, no second email.',
'<strong>Spec-first with OpenAPI 3.x.</strong> Write the YAML before the handler. Generate server stubs and client SDKs from it. Run Spectral in CI to enforce naming conventions and catch breaking changes before merge.',
],
senior:[
'<strong>Design for evolution, not just the current shape.</strong> Only additive changes (new optional fields, new endpoints) are safe. Emit <code>Deprecation</code> and <code>Sunset</code> headers months before removing anything.',
'<strong>BFF per client surface, not one API for everyone.</strong> A mobile BFF returns pre-shaped, minimal payloads. A web BFF can be richer. Sharing one API with both forces the slowest client to dictate everyone\'s contract.',
'<strong>Define SLAs as part of the API contract.</strong> Latency p99 targets, error budget, rate limit tiers per API key tier. An API without an SLA is a promise you cannot keep.',
'<strong>Govern API design across teams.</strong> Lint specs in CI (Spectral), detect breaking changes automatically (oasdiff), run weekly API design reviews. Standards drift without enforcement.',
],
bestPractices:[
{type:'do',   text:'<strong>Noun resources, verb HTTP methods.</strong> <code>POST /payments</code> not <code>POST /makePayment</code>.'},
{type:'dont', text:'<strong>Never return 200 for errors.</strong> Clients cannot distinguish success from failure without checking a body field.'},
{type:'do',   text:'<strong>Return the created resource in the 201 response body.</strong> Saves the client a follow-up GET request.'},
{type:'warn', text:'<strong>Empty 204 responses are a trap on deletes.</strong> If the resource had references elsewhere, callers need to know what changed.'},
],
examples:[
{title:'Gin HTTP handler — Go',lang:'go',code:`<span class="kw">func</span> CreateOrder(c *gin.Context) {
    <span class="kw">var</span> req CreateOrderRequest
    <span class="kw">if</span> err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusUnprocessableEntity, ErrorResponse{
            Code:    <span class="str">"VALIDATION_FAILED"</span>,
            Message: err.Error(),
        })
        <span class="kw">return</span>
    }
    order, err := orderSvc.Create(c.Request.Context(), req)
    <span class="kw">if</span> err != nil {
        c.JSON(http.StatusInternalServerError, internalErr(err))
        <span class="kw">return</span>
    }
    c.JSON(http.StatusCreated, order) <span class="cmt">// 201, not 200</span>
}`,note:'ShouldBindJSON validates struct tags automatically. Return 201 Created with the new resource — clients should not need a second GET.'},
{title:'Cursor pagination response',lang:'go',code:`<span class="kw">type</span> PagedResponse[T any] <span class="kw">struct</span> {
    Data       []T    <span class="str">\`json:"data"\`</span>
    NextCursor <span class="kw">string</span> <span class="str">\`json:"next_cursor,omitempty"\`</span>
    HasMore    <span class="kw">bool</span>   <span class="str">\`json:"has_more"\`</span>
}
<span class="cmt">// Query: WHERE id > :cursor ORDER BY id LIMIT :limit+1</span>
<span class="cmt">// If len(rows) > limit → HasMore=true, pop last row</span>`,note:'Fetch limit+1 rows. If you get limit+1, there is a next page. Encode cursor as opaque base64 — never expose raw IDs.'},
]},

{id:'graphql',name:'GraphQL',desc:'Client-driven query language — consumers request exactly the shape they need; servers declare what is possible.',
insight:'GraphQL shifts power to the client, but complexity to the server. Every query is a potential N+1 problem and a potential denial-of-service vector. Design the schema like a public API — it is one.',
levels:['junior','middle','senior'],
junior:[
'<strong>GraphQL is a query language for APIs — the client specifies exactly the fields it needs.</strong> A REST endpoint returns a fixed shape; a GraphQL query returns only the fields you asked for. No over-fetching, no under-fetching. One request can retrieve nested related data that REST would need multiple roundtrips to assemble.',
'<strong>A schema defines every type and operation the API supports.</strong> <code>type Query { user(id: ID!): User }</code> declares that callers can request a User by ID. The schema is the contract — both the server and all clients are validated against it.',
'<strong>Queries read data; mutations write data.</strong> <code>query { user(id: "42") { name email } }</code> fetches. <code>mutation { createOrder(input: {...}) { id } }</code> writes. Mutations run serially; queries may run in parallel. Never use a query to trigger a side effect.',
],
middle:[
'<strong>DataLoader is mandatory — without it every list query is N+1.</strong> DataLoader batches all <code>user.id</code> lookups within one execution tick into a single <code>WHERE id IN (...)</code> query. Without it, a list of 100 posts fires 100 user queries.',
'<strong>Return result unions from mutations, not bare types.</strong> <code>union CreateOrderResult = Order | ValidationError | InsufficientStockError</code> forces callers to handle failures in the type system, not by catching exceptions.',
'<strong>Limit query depth and complexity.</strong> An unbounded recursive query can DDoS your DB. Set max depth (e.g. 7 levels) and max complexity score. Reject queries that exceed them before execution.',
'<strong>Persisted queries in production.</strong> Register query hashes at deploy time. In production, accept only the hash — not arbitrary query strings. Eliminates injection and makes analysis tractable.',
],
senior:[
'<strong>Federation lets each service own its slice of the graph.</strong> Apollo Federation: the order service extends <code>User</code> with an <code>orders</code> field without touching the user service\'s schema. Teams deploy independently.',
'<strong>Field-level authorisation, not just gateway auth.</strong> A user authenticated at the gateway may not be allowed to see <code>User.ssn</code>. Check permissions in the resolver, not in middleware that cannot see field context.',
'<strong>Schema contracts need governance.</strong> Treat the schema file like a public API. Breaking changes (removing a field, changing a type) require a deprecation period and consumer notification. Run schema-registry checks in CI.',
],
bestPractices:[
{type:'do',   text:'<strong>Use DataLoader for every relation.</strong> One missing DataLoader can send your query count from O(1) to O(n).'},
{type:'dont', text:'<strong>Do not expose your internal domain model directly.</strong> The graph schema is a product API — design it for consumers, not for your DB schema.'},
{type:'warn', text:'<strong>Introspection should be disabled in production.</strong> It hands attackers a complete map of your API surface.'},
],
examples:[
{title:'DataLoader batch function — Go',lang:'go',code:`<span class="kw">func</span> NewUserLoader(db *sql.DB) *dataloader.Loader {
    <span class="kw">return</span> dataloader.NewBatchedLoader(<span class="kw">func</span>(
        ctx context.Context, keys dataloader.Keys,
    ) []*dataloader.Result {
        ids := keys.Keys() <span class="cmt">// ["1","2","3"...]</span>
        users, _ := db.QueryUsers(ctx, ids) <span class="cmt">// single IN query</span>
        byID := indexByID(users)
        results := make([]*dataloader.Result, len(keys))
        <span class="kw">for</span> i, key := range keys {
            results[i] = &dataloader.Result{Data: byID[key.String()]}
        }
        <span class="kw">return</span> results
    })
}`,note:'All user lookups within one GraphQL request are batched into a single DB query — regardless of how deeply nested the resolvers are.'},
]},

{id:'grpc',name:'gRPC & Protocol Buffers',desc:'Binary RPC over HTTP/2 — the default choice for internal service-to-service calls where performance and schema contracts matter.',
insight:'gRPC\'s real value is not speed — it is the contract. The .proto file is the source of truth, and generated stubs ensure both sides of a service call stay in sync as you evolve the schema.',
levels:['junior','middle','senior'],
junior:[
'<strong>gRPC uses .proto files to define the service contract — both sides generated from the same schema.</strong> The proto file specifies service methods and message types. Code generation produces client and server stubs in any supported language. Both sides are always in sync: a change to the proto that breaks callers will not compile.',
'<strong>Protocol Buffers encode messages as binary — smaller and faster to parse than JSON.</strong> A protobuf message is typically 5–10× smaller than equivalent JSON. Fields are identified by number on the wire, not by name — enabling backward-compatible schema evolution as long as you never change or reuse a field number.',
'<strong>gRPC runs over HTTP/2, enabling streaming and request multiplexing.</strong> Four stream patterns: unary (one request, one response), server streaming (one request, many responses), client streaming (many requests, one response), bidirectional. Use server streaming to transfer large datasets without buffering the entire result in memory.',
],
middle:[
'<strong>Proto field numbers are permanent — treat them like DB column IDs.</strong> Changing a field number is a wire-level breaking change. Only add new fields at the end. Use <code>reserved</code> to retire old ones safely.',
'<strong>Always set a deadline on outgoing calls.</strong> <code>ctx, cancel := context.WithTimeout(ctx, 3*time.Second)</code>. Without a deadline, a slow downstream stalls your goroutine forever — then your thread pool, then your service.',
'<strong>Interceptors are gRPC\'s middleware.</strong> Add logging, auth, retry, and tracing in interceptor chains — not inline in every handler. The unary interceptor pattern is identical to HTTP middleware.',
'<strong>Use status codes correctly.</strong> <code>codes.NotFound</code>, <code>codes.InvalidArgument</code>, <code>codes.Unauthenticated</code>. Never return <code>codes.Internal</code> when the error is the caller\'s fault.',
],
senior:[
'<strong>gRPC-Gateway bridges gRPC to REST/JSON.</strong> One proto definition generates both the gRPC server and an HTTP/JSON reverse proxy. Internal callers use gRPC; external callers or browsers use REST — one implementation.',
'<strong>Client-side load balancing with name resolver.</strong> gRPC does not use a TCP load balancer by default — it opens one long-lived connection. Use <code>grpc.WithBalancerName("round_robin")</code> with a service-discovery name resolver for proper distribution.',
'<strong>buf.build for schema governance.</strong> Run <code>buf lint</code> and <code>buf breaking</code> in CI. Breaking change detection catches removed fields, type changes, and number conflicts before they reach production.',
],
bestPractices:[
{type:'do',   text:'<strong>Always add a deadline.</strong> A gRPC call without a deadline can block a goroutine for the lifetime of the connection.'},
{type:'dont', text:'<strong>Never change or reuse a field number.</strong> Reused numbers produce silent data corruption — old clients decode the new field as the old type.'},
{type:'do',   text:'<strong>Stream large datasets, do not paginate.</strong> Server streaming is built for exactly this — no client-side retry loop required.'},
{type:'warn', text:'<strong>Default TLS is off in dev.</strong> Always configure TLS in production — gRPC over plaintext is trivial to intercept.'},
],
examples:[
{title:'gRPC server with interceptor — Go',lang:'go',code:`<span class="kw">func</span> main() {
    srv := grpc.NewServer(
        grpc.ChainUnaryInterceptor(
            otelgrpc.UnaryServerInterceptor(), <span class="cmt">// tracing</span>
            authInterceptor,                   <span class="cmt">// JWT validation</span>
            loggingInterceptor,                <span class="cmt">// structured logs</span>
        ),
    )
    pb.RegisterUserServiceServer(srv, &userServer{db: db})
    lis, _ := net.Listen(<span class="str">"tcp"</span>, <span class="str">":50051"</span>)
    srv.Serve(lis)
}

<span class="kw">func</span> (s *userServer) GetUser(
    ctx context.Context, req *pb.GetUserRequest,
) (*pb.User, error) {
    u, err := s.db.GetUser(ctx, req.Id)
    <span class="kw">if</span> err == sql.ErrNoRows {
        <span class="kw">return</span> nil, status.Errorf(codes.NotFound, <span class="str">"user %s not found"</span>, req.Id)
    }
    <span class="kw">return</span> &pb.User{Id: u.ID, Email: u.Email}, err
}`,note:'ChainUnaryInterceptor composes middleware left-to-right. Each interceptor calls the next handler — identical mental model to HTTP middleware.'},
]},

{id:'websockets',name:'WebSockets & SSE',desc:'Persistent connections for real-time data — WebSockets for bidirectional, SSE for server-push-only.',
insight:'The hard part of WebSockets is not the protocol — it is connection state at scale. Once you have two servers, every message-to-all becomes a fan-out problem. Design the pub/sub layer before you write a single WebSocket handler.',
levels:['junior','middle','senior'],
junior:[
'<strong>WebSocket upgrades from HTTP — not a separate protocol.</strong> The client sends <code>Upgrade: websocket</code>; the server responds 101 Switching Protocols. After that, the connection is full-duplex TCP.',
'<strong>Heartbeat pings detect dead connections.</strong> A silent client may be disconnected without a TCP FIN. Send a ping every 30 seconds; close the connection if no pong arrives within 10 seconds.',
'<strong>SSE when you only need server→client push.</strong> SSE is just a long-lived HTTP response with <code>text/event-stream</code>. It auto-reconnects, works through HTTP/2, and requires no special client library.',
],
middle:[
'<strong>Fan-out requires a pub/sub relay between nodes.</strong> Node A cannot push to a client connected to Node B. Use Redis Pub/Sub (fire-and-forget) or Redis Streams (durable) as the message bus between WebSocket servers.',
'<strong>Authenticate before subscribing — not after.</strong> Validate the JWT in the HTTP upgrade request (via query param or first message). Never send data to an unauthenticated connection, even briefly.',
'<strong>Backpressure: drop or buffer for slow consumers.</strong> A client reading slower than you write fills its send buffer. When the buffer is full, block the writer briefly, then drop the message — never block your goroutine indefinitely.',
],
senior:[
'<strong>Presence systems need TTL heartbeats in Redis.</strong> Store <code>online:{userID} = 1</code> with a 60-second TTL. Client sends a heartbeat every 30 seconds to refresh it. On TTL expiry, the user is offline — no explicit disconnect event needed.',
'<strong>Message ordering is not guaranteed across partitioned pub/sub.</strong> If order matters (collaborative editing, financial feeds), add sequence numbers and buffer out-of-order delivery on the client.',
],
bestPractices:[
{type:'do',   text:'<strong>Always set a read and write deadline on the connection.</strong> Unclosed goroutines leak memory — one per stale connection.'},
{type:'dont', text:'<strong>Do not store subscriptions in-process.</strong> Process restarts lose all subscriptions silently. Use Redis or a message broker.'},
{type:'warn', text:'<strong>WebSocket connections are stateful — they complicate deploys.</strong> Drain connections gracefully before shutdown or clients will disconnect mid-stream.'},
],
examples:[
{title:'WebSocket hub with Redis fan-out — Go',lang:'go',code:`<span class="kw">func</span> (h *Hub) Subscribe(ctx context.Context, topic <span class="kw">string</span>) {
    sub := h.rdb.Subscribe(ctx, topic)
    ch  := sub.Channel()
    <span class="kw">defer</span> sub.Close()
    <span class="kw">for</span> {
        <span class="kw">select</span> {
        <span class="kw">case</span> msg := <-ch:
            h.broadcast(topic, []byte(msg.Payload))
        <span class="kw">case</span> <-ctx.Done():
            <span class="kw">return</span>
        }
    }
}
<span class="kw">func</span> (h *Hub) Publish(topic <span class="str">string</span>, payload []byte) {
    h.rdb.Publish(context.Background(), topic, payload)
}`,note:'Each server subscribes to its own Redis channel per topic. Publishing to Redis broadcasts to all servers — each delivers to their own connected clients.'},
]},

{id:'rate-limiting',name:'Rate Limiting & Throttling',desc:'Protect the API from abuse, guarantee fair usage, and prevent your infrastructure from collapsing under load.',
insight:'Rate limiting is not just about stopping bad actors — it is about making explicit the contract between your service and its callers. Without it, one misbehaving client can starve everyone else.',
levels:['junior','middle','senior'],
junior:[
'<strong>Return 429 with <code>Retry-After</code>.</strong> Tell the client exactly when it can retry — in seconds or as an epoch timestamp. Without it, clients retry immediately and make the problem worse.',
'<strong>Limit by user, not just by IP.</strong> Shared networks (NAT, offices, mobile carriers) have many users behind one IP. Limiting by IP punishes innocent users. Prefer API key or user ID as the limit key.',
'<strong>Fixed window is the simplest but has edge-case bursts.</strong> A 60-request/minute window resets at :00. A client can send 60 at :59 and 60 at :00 — 120 in two seconds. This is acceptable for most APIs.',
],
middle:[
'<strong>Sliding window eliminates burst edge cases.</strong> Track request timestamps in a sorted set. Count those within the last 60 seconds. Remove old entries. Costs more memory but gives a truly smooth limit.',
'<strong>Redis INCR + EXPIRE is the distributed counter pattern.</strong> <code>INCR key</code> is atomic — no race condition. <code>EXPIRE key 60</code> makes it auto-reset. Works across all nodes with no coordination overhead.',
'<strong>Circuit breaker on downstream calls.</strong> If a downstream service is returning errors, stop calling it. Open the circuit after N failures; probe with a single request after a timeout. Fail fast, not with a full thread-pool stall.',
],
senior:[
'<strong>Adaptive rate limiting responds to system load.</strong> When DB queue depth exceeds threshold, tighten limits dynamically — do not wait for humans to intervene. Rate limiting and autoscaling are complementary, not alternatives.',
'<strong>Build rate limiting as a platform concern at the API gateway.</strong> Per-service implementations drift and diverge. A single Kong or Envoy plugin applies consistent limits with zero per-service code.',
],
bestPractices:[
{type:'do',   text:'<strong>Always include rate limit headers in every response.</strong> <code>X-RateLimit-Limit</code>, <code>X-RateLimit-Remaining</code>, <code>X-RateLimit-Reset</code>. Well-behaved clients will back off automatically.'},
{type:'dont', text:'<strong>Do not rate limit by IP in a cloud environment.</strong> Many Lambda functions or mobile users share IPs. Always prefer an authenticated identifier.'},
{type:'warn', text:'<strong>Rate limiting without monitoring is blind.</strong> Alert when 429 rate exceeds 1 % of traffic — it means something is wrong with a client integration.'},
],
examples:[
{title:'Redis sliding window — Go',lang:'go',code:`<span class="kw">func</span> IsAllowed(ctx context.Context, rdb *redis.Client, key <span class="kw">string</span>, limit <span class="kw">int</span>, window time.Duration) (<span class="kw">bool</span>, error) {
    now  := time.Now().UnixMilli()
    pipe := rdb.Pipeline()
    pipe.ZRemRangeByScore(ctx, key, <span class="str">"0"</span>, strconv.FormatInt(now-window.Milliseconds(), 10))
    pipe.ZAdd(ctx, key, redis.Z{Score: float64(now), Member: now})
    pipe.ZCard(ctx, key)
    pipe.Expire(ctx, key, window)
    cmds, err := pipe.Exec(ctx)
    <span class="kw">if</span> err != nil { <span class="kw">return</span> false, err }
    count := cmds[2].(*redis.IntCmd).Val()
    <span class="kw">return</span> count <= int64(limit), nil
}`,note:'Sorted set score = timestamp. ZRemRangeByScore evicts old entries. ZCard counts the window. Four commands, one pipeline round trip.'},
]},

{id:'api-docs',name:'API Documentation',desc:'OpenAPI specs, developer portals, and spec-first workflows — docs that stay in sync because they generate the code.',
insight:'Documentation written after the code describes what was built, not what was intended. Specs written before implementation force design decisions to be made explicitly — before they become expensive to change.',
levels:['junior','middle','senior'],
junior:[
'<strong>Document every non-obvious field.</strong> <code>status</code> with enum values, <code>amount</code> in cents not dollars, <code>expires_at</code> timezone. The fields that seem obvious to you will confuse the next developer.',
'<strong>Live docs or they are wrong.</strong> Swagger UI or Redoc generated from the same OpenAPI file as your server. If the doc and the server diverge, the doc is useless.',
],
middle:[
'<strong>Spec-first: write the YAML before the handler.</strong> Designing the API in YAML is fast, reviewable, and forces you to think about the caller before the implementation. Generate server stubs from the spec — not the other way around.',
'<strong>Contract tests validate the spec against the running server.</strong> Schemathesis generates test cases from your OpenAPI spec and throws them at your server. Regressions are caught automatically without writing a single test.',
'<strong>Breaking change detection in CI blocks bad merges.</strong> <code>oasdiff breaking old.yaml new.yaml</code> exits non-zero if the PR removes a field, changes a type, or adds a required parameter. Merge is blocked until fixed.',
],
senior:[
'<strong>A developer portal is a product, not an afterthought.</strong> Getting-started guides, authentication walkthroughs, code samples in multiple languages. The spec is the foundation, not the whole thing.',
'<strong>Deprecation is a workflow, not a comment.</strong> Emit <code>Deprecation: true</code> and <code>Sunset: Sat, 01 Jan 2026 00:00:00 GMT</code> headers in every response from deprecated endpoints. Monitor usage, notify consumers, remove on the sunset date.',
],
bestPractices:[
{type:'do',   text:'<strong>Treat the OpenAPI spec as source of truth</strong> — generate code from it, not the reverse.'},
{type:'dont', text:'<strong>Do not document error responses as 200 with an error field.</strong> Use proper 4xx/5xx status codes so clients can handle errors programmatically.'},
{type:'do',   text:'<strong>Include example values for every field.</strong> Examples are what developers actually read first.'},
],
examples:[
{title:'Spec-first with oapi-codegen — Go',lang:'bash',code:`<span class="cmt"># Generate server interfaces from OpenAPI spec</span>
oapi-codegen -generate types,server,spec \
    -package api \
    openapi.yaml > api/api.gen.go

<span class="cmt"># Your handler implements the generated interface</span>
<span class="cmt"># type StrictServerInterface interface {</span>
<span class="cmt">#   CreateOrder(ctx, CreateOrderRequestObject) (CreateOrderResponseObject, error)</span>
<span class="cmt"># }</span>

<span class="cmt"># CI: detect breaking changes before merge</span>
oasdiff breaking openapi-main.yaml openapi-pr.yaml`,note:'The spec compiles. If you change the spec, the Go interface changes, and the code stops compiling. Drift is impossible.'},
]}
]},

// ─────────────────────────────── 02 AUTH ─────────────────────────────────────
{id:'auth',icon:'🔐',title:'Auth & Authorization',skills:[
{id:'session-auth',name:'Session-Based Auth',desc:'Server-side sessions identified by a cookie — simple, auditable, and trivially revocable.',
insight:'Sessions win when you need instant revocation — log out one user, delete their session from Redis and they are out immediately. JWTs cannot do this without a blocklist, which makes them stateful anyway.',
levels:['junior','middle','senior'],
junior:[
'<strong>Secure, HttpOnly, SameSite=Lax — always.</strong> Secure prevents transmission over HTTP. HttpOnly makes the cookie invisible to JavaScript — XSS cannot steal it. SameSite=Lax blocks cross-site POST abuse (CSRF).',
'<strong>Store sessions in Redis, not in-process.</strong> In-process sessions break the moment you add a second server. Any request for a user can land on any node — all nodes must read the same session store.',
'<strong>Regenerate the session ID on login.</strong> Session fixation: an attacker who knows your pre-login session ID can hijack your post-login session. A new ID after authentication makes the pre-login ID worthless.',
],
middle:[
'<strong>Sliding expiry vs absolute expiry — know the difference.</strong> Sliding resets the TTL on every request (keeps active users logged in). Absolute expires at a fixed point regardless of activity. Use both: slide within a day, expire absolutely after 7 days.',
'<strong>Track session metadata for security UX.</strong> Store IP, user-agent, and last-seen timestamp with the session. Let users see and revoke active sessions from their account settings — this is a baseline security feature now.',
'<strong>Concurrent session limits protect against credential sharing.</strong> Limit to 3 active sessions per user. When the 4th is created, revoke the oldest. Optionally notify the user of the new device.',
],
senior:[
'<strong>Distributed session invalidation must be synchronous.</strong> On password change or account compromise, delete all sessions from Redis immediately — not lazily at next request. Active users should be kicked within one request cycle.',
'<strong>Evaluate session vs short-lived JWT per threat model.</strong> Sessions are easier to revoke but require a Redis lookup on every request. JWTs skip the lookup but revocation requires a blocklist — making them partially stateful. Neither is universally better.',
],
bestPractices:[
{type:'do',   text:'<strong>Set both sliding and absolute expiry.</strong> Sliding keeps active users in; absolute forces re-authentication after a period regardless.'},
{type:'dont', text:'<strong>Never store session IDs in localStorage.</strong> JavaScript can read it — XSS can steal it. Cookies with HttpOnly are the only safe option.'},
{type:'warn', text:'<strong>SameSite=Strict breaks OAuth redirect flows.</strong> Use Lax for apps that need cross-site redirects (OAuth callbacks, payment returns).'},
],
examples:[
{title:'Session middleware — Go (gin)',lang:'go',code:`store, _ := redisstore.NewRedisStore(ctx, rdb)
store.Options(sessions.Options{
    Path:     <span class="str">"/"</span>,
    MaxAge:   7 * 24 * 60 * 60, <span class="cmt">// 7 days absolute</span>
    HttpOnly: true,
    Secure:   true,
    SameSite: http.SameSiteLaxMode,
})
r.Use(sessions.Sessions(<span class="str">"sid"</span>, store))

<span class="kw">func</span> Login(c *gin.Context) {
    user := authenticateUser(c)
    sess := sessions.Default(c)
    sess.Set(<span class="str">"user_id"</span>, user.ID)
    sess.Options(sessions.Options{MaxAge: 24 * 60 * 60}) <span class="cmt">// slide 1 day</span>
    sess.Save()
    c.JSON(http.StatusOK, user)
}`,note:'RedisStore serialises the session to Redis. The cookie holds only the encrypted session ID — no user data in the cookie itself.'},
]},

{id:'jwt',name:'JWT',desc:'Stateless, self-contained tokens — no server-side session store required, at the cost of instant revocability.',
insight:'A JWT is a signed claim, not a session. Anyone who holds it can use it until it expires — including attackers. The shorter the expiry, the less it matters if one is stolen. Everything else in JWT security flows from this.',
levels:['junior','middle','senior'],
junior:[
'<strong>Three parts: header, payload, signature.</strong> Base64-encoded, not encrypted. Anyone can decode the payload. Never put passwords, PII, or secrets in a JWT — put only what a service needs to authorise a request.',
'<strong>Short-lived access token + long-lived refresh token.</strong> Access token: 15 minutes. Refresh token: 7–30 days, stored securely (httpOnly cookie), used only to issue new access tokens. This limits the blast radius of a stolen access token.',
'<strong>Always verify the signature before trusting any claim.</strong> A JWT without signature verification is just base64 — any attacker can craft one. Use a library; never write the verification yourself.',
'<strong>Validate <code>exp</code>, <code>iss</code>, and <code>aud</code> on every request.</strong> Expired tokens from old sessions, tokens issued by a different service, or tokens intended for a different audience should all be rejected explicitly.',
],
middle:[
'<strong>Refresh token rotation prevents silent theft.</strong> Issue a new refresh token on every use; mark the old one as consumed. If a consumed token is presented again, revoke the entire family — that is a theft signal.',
'<strong>RS256 for multi-service, HS256 for single-service.</strong> RS256 lets services verify with the public key without knowing the signing key. HS256 requires sharing the secret — every service that verifies must also be trusted to sign.',
'<strong>Algorithm confusion attacks are real — pin the algorithm.</strong> Specify the expected algorithm explicitly: <code>jwt.Parse(token, keyFunc, jwt.WithValidMethods([]string{"RS256"}))</code>. Never trust the <code>alg</code> header value.',
],
senior:[
'<strong>JWKS endpoint enables zero-downtime key rotation.</strong> Publish public keys at <code>/.well-known/jwks.json</code>. Introduce new key → dual-accept old + new for one TTL cycle → retire old key. No restarts, no config changes.',
'<strong>For microservices: validate at the gateway, propagate as a trusted header.</strong> The gateway validates the JWT once. Inside the cluster, services receive <code>X-User-Id</code> and <code>X-User-Roles</code> as plain headers — no JWT verification overhead per service.',
],
bestPractices:[
{type:'do',   text:'<strong>Keep access tokens short-lived — 15 minutes is right for most apps.</strong> If stolen, they expire quickly.'},
{type:'dont', text:'<strong>Never store JWTs in localStorage.</strong> XSS can read localStorage. Use httpOnly cookies for refresh tokens.'},
{type:'warn', text:'<strong>JWT revocation requires a blocklist — which makes them partially stateful.</strong> Accept this trade-off consciously.'},
],
examples:[
{title:'JWT issue + verify — Go',lang:'go',code:`<span class="kw">var</span> (
    privateKey *rsa.PrivateKey
    publicKey  *rsa.PublicKey
)

<span class="kw">func</span> IssueToken(userID <span class="kw">string</span>) (<span class="kw">string</span>, error) {
    claims := jwt.MapClaims{
        <span class="str">"sub"</span>: userID,
        <span class="str">"iss"</span>: <span class="str">"api.example.com"</span>,
        <span class="str">"aud"</span>: jwt.ClaimStrings{<span class="str">"app.example.com"</span>},
        <span class="str">"exp"</span>: time.Now().Add(15 * time.Minute).Unix(),
        <span class="str">"iat"</span>: time.Now().Unix(),
    }
    <span class="kw">return</span> jwt.NewWithClaims(jwt.SigningMethodRS256, claims).SignedString(privateKey)
}

<span class="kw">func</span> VerifyToken(tokenStr <span class="kw">string</span>) (jwt.MapClaims, error) {
    token, err := jwt.Parse(tokenStr, <span class="kw">func</span>(t *jwt.Token) (interface{}, error) {
        <span class="kw">if</span> _, ok := t.Method.(*jwt.SigningMethodRSA); !ok {
            <span class="kw">return</span> nil, fmt.Errorf(<span class="str">"unexpected alg: %v"</span>, t.Header[<span class="str">"alg"</span>])
        }
        <span class="kw">return</span> publicKey, nil
    }, jwt.WithAudience(<span class="str">"app.example.com"</span>))
    <span class="kw">return</span> token.Claims.(jwt.MapClaims), err
}`,note:'The keyFunc explicitly checks the signing method before returning the public key. This blocks algorithm-confusion attacks where an attacker changes alg to "none".'},
]},

{id:'oauth',name:'OAuth 2.0 & OIDC',desc:'Delegated authorisation and federated identity — the standard behind "Sign in with Google" and every modern API permissions model.',
insight:'OAuth grants permission on behalf of a user without sharing their credentials. OIDC adds identity on top. The most common mistake is using an access token as proof of identity — only an ID token proves who the user is.',
levels:['junior','middle','senior'],
junior:[
'<strong>OAuth 2.0 is about authorisation, not authentication.</strong> OAuth lets a user grant a third-party application limited access to their resources without sharing their password. It answers "what can this application do?" — not "who is this user?" OIDC (OpenID Connect) extends OAuth to answer the identity question.',
'<strong>OIDC introduces the ID token for identity; the access token is for API calls.</strong> The ID token is a JWT proving who logged in — your app reads it to establish a session. The access token is the credential passed to APIs on the user\'s behalf. Never use an access token to identify a user in your own system.',
'<strong>Never hardcode redirect URIs — validate them against a strict allowlist.</strong> An open redirector in the OAuth flow allows an attacker to steal the auth code by substituting their own redirect URI. Register exact permitted URIs in the authorization server and reject anything that does not match exactly.',
],
middle:[
'<strong>Authorization Code + PKCE is the only safe flow for user-facing apps.</strong> PKCE prevents auth code interception even in public clients (mobile, SPA). The code verifier is generated by the client and never sent in the redirect URL.',
'<strong>ID token proves identity; access token proves authorisation — never swap them.</strong> The ID token is for your app to know who logged in. The access token is for calling APIs on the user\'s behalf. Passing an access token to your own API to identify a user is a common and dangerous mistake.',
'<strong>Validate every claim of the ID token.</strong> Signature, <code>iss</code>, <code>aud</code>, <code>exp</code>, and <code>nonce</code>. A replay attack presents a valid but old token. The <code>nonce</code> ties the token to the specific login attempt.',
'<strong>Narrow scopes — request only what you need.</strong> <code>openid profile email</code>, not <code>openid profile email calendar contacts drive</code>. Users see the permissions screen; excessive scopes reduce trust.',
],
senior:[
'<strong>Token Exchange (RFC 8693) for service-to-service delegation.</strong> Service A presents its token to the auth server and receives a new token scoped for Service B. No sharing of secrets between services — each has its own identity.',
'<strong>SCIM automates user lifecycle across your products.</strong> When an employee is offboarded in the IdP, SCIM deprovisions them from every connected app automatically. Without SCIM, offboarding is a manual process that misses systems.',
],
bestPractices:[
{type:'do',   text:'<strong>Always use PKCE</strong> — even for confidential clients. It adds negligible overhead and eliminates a class of attacks.'},
{type:'dont', text:'<strong>Do not use the Implicit flow</strong> — it was deprecated in OAuth 2.1. Access tokens in URL fragments are logged by browsers and proxies.'},
{type:'warn', text:'<strong>State parameter is mandatory to prevent CSRF on the redirect.</strong> Generate a random value, store it in the session, verify it on callback.'},
],
examples:[
{title:'PKCE authorization flow — Go',lang:'go',code:`<span class="kw">func</span> StartLogin(c *gin.Context) {
    verifier := oauth2.GenerateVerifier() <span class="cmt">// random 43-128 chars</span>
    sessions.Default(c).Set(<span class="str">"pkce_verifier"</span>, verifier)
    sessions.Default(c).Set(<span class="str">"state"</span>, generateState())
    sessions.Default(c).Save()
    url := oauthConfig.AuthCodeURL(
        sessions.Default(c).Get(<span class="str">"state"</span>).(<span class="kw">string</span>),
        oauth2.S256ChallengeOption(verifier), <span class="cmt">// code_challenge</span>
    )
    c.Redirect(http.StatusFound, url)
}
<span class="kw">func</span> Callback(c *gin.Context) {
    sess := sessions.Default(c)
    <span class="kw">if</span> c.Query(<span class="str">"state"</span>) != sess.Get(<span class="str">"state"</span>) {
        c.AbortWithStatus(http.StatusBadRequest); <span class="kw">return</span>
    }
    token, _ := oauthConfig.Exchange(ctx, c.Query(<span class="str">"code"</span>),
        oauth2.VerifierOption(sess.Get(<span class="str">"pkce_verifier"</span>).(<span class="kw">string</span>)))
    <span class="cmt">// extract ID token, create session</span>
}`,note:'S256ChallengeOption hashes the verifier with SHA-256. The auth server verifies it on exchange — only the original client can complete the flow.'},
]},

{id:'api-keys',name:'API Key Management',desc:'Machine-to-machine authentication for integrations and developer access — simple, auditable, and easy to rotate.',
insight:'An API key is a password. Store it hashed, show it once, and treat every rotation as a security event. The prefix trick — showing only the first 8 characters in the UI — lets users identify which key is which without ever exposing the full value.',
levels:['junior','middle','senior'],
junior:[
'<strong>Generate 32+ bytes of cryptographic randomness.</strong> <code>crypto/rand</code>, not <code>math/rand</code>. URL-safe base64 encoding. Add a prefix for identification: <code>sk_live_</code> or <code>pk_test_</code>.',
'<strong>Hash before storing — store only the hash, show the key once.</strong> If your database is leaked, raw keys in plaintext are immediately usable. SHA-256 hashed keys require a brute-force attack that is not feasible for 32-byte random keys.',
'<strong>Never log the full key.</strong> Show only the prefix (<code>sk_live_abc1****</code>) in logs, error messages, and admin UIs. Keys appear in logs more often than you expect.',
],
middle:[
'<strong>Scopes limit blast radius.</strong> A read-only key cannot create orders even if stolen. Define scopes that match real use cases: <code>orders:read</code>, <code>webhooks:write</code>. Enforce in middleware, not in individual handlers.',
'<strong>Last-used timestamp enables key hygiene.</strong> Show users when each key was last used. A key unused for 90 days is a candidate for rotation. Surface this in the dashboard — do not rely on users to track it.',
'<strong>Rotate secrets without downtime using a brief dual-accept window.</strong> Issue the new key → accept both old and new for 24 hours → retire the old key. Services that rotate keys properly never need emergency outages.',
],
senior:[
'<strong>IP allowlisting per key reduces exposure.</strong> A key that can only be used from specific CIDR ranges is useless if stolen from a different network. Implement as an optional per-key restriction, not a global requirement.',
'<strong>Key issuance is an audit event.</strong> Every create, rotate, and revoke should produce an immutable audit log entry: who did it, when, from which IP, using which admin identity. This is table stakes for SOC2.',
],
bestPractices:[
{type:'do',   text:'<strong>Prefix keys by environment and type.</strong> <code>sk_live_</code> vs <code>sk_test_</code>. Accidental use of production keys in tests is a real and common incident.'},
{type:'dont', text:'<strong>Do not use the full key as the DB lookup field.</strong> Hash it first. A timing attack on string comparison is theoretical but avoidable with constant-time comparison.'},
{type:'warn', text:'<strong>Log the prefix, not the key.</strong> Grep your logs right now for your own API key format — you may be surprised what you find.'},
],
examples:[
{title:'Key generation and verification — Go',lang:'go',code:`<span class="kw">func</span> CreateAPIKey() (raw, hash <span class="kw">string</span>) {
    b := make([]byte, 32)
    rand.Read(b) <span class="cmt">// crypto/rand</span>
    raw  = <span class="str">"sk_live_"</span> + base64.RawURLEncoding.EncodeToString(b)
    h   := sha256.Sum256([]byte(raw))
    hash = hex.EncodeToString(h[:])
    <span class="kw">return</span> raw, hash <span class="cmt">// store hash, return raw once</span>
}

<span class="kw">func</span> VerifyAPIKey(ctx context.Context, raw <span class="kw">string</span>) (*APIKey, error) {
    h    := sha256.Sum256([]byte(raw))
    hash := hex.EncodeToString(h[:])
    <span class="kw">return</span> db.FindAPIKeyByHash(ctx, hash)
}`,note:'sha256.Sum256 is constant-time for equal-length inputs. Store only hash. The raw key is shown to the user exactly once — never retrievable from the system again.'},
]},

{id:'rbac',name:'RBAC & ABAC',desc:'Control who can do what — role-based for simplicity, attribute-based for fine-grained, relationship-based for complex social graphs.',
insight:'Authorisation is not authentication\'s second half — it is an entirely separate problem. Getting authentication right does not mean your authorisation is correct. A user can be legitimately authenticated and still access another user\'s data if IDOR checks are missing.',
levels:['junior','middle','senior'],
junior:[
'<strong>Return 403 Forbidden for authorisation failures — not 401, not 404.</strong> 401 means "please authenticate". 403 means "you are authenticated but not allowed". Some teams return 404 to avoid leaking resource existence — document which and be consistent.',
'<strong>Centralise permission checks.</strong> A permission check scattered across handlers will eventually be skipped in one place. A single <code>can(user, action, resource)</code> function called everywhere is auditable and testable.',
'<strong>Check authorisation on every request — not just on the list endpoint.</strong> If a user can list orders, that does not mean they can read any order by ID. Insecure Direct Object Reference (IDOR) is the most common authorisation bug.',
],
middle:[
'<strong>Resource-level ownership check on every write.</strong> Before updating or deleting any resource, verify <code>resource.owner_id == authenticated_user_id</code> — or that the user has an explicit admin grant. Middleware role checks are necessary but not sufficient.',
'<strong>Policy libraries externalise logic from code.</strong> Casbin, OPA, or AWS Cedar let you define rules as data: <code>allow if user.role == "admin" OR resource.owner == user.id</code>. Rules change without redeployment.',
'<strong>Audit authorisation decisions.</strong> Log: who, what resource, what action, allow/deny, timestamp. You cannot investigate a data breach without these logs. They are also required for SOC2 and GDPR compliance.',
],
senior:[
'<strong>ReBAC for complex social-graph permissions (Zanzibar model).</strong> "User X can view document Y if X is in a group that has viewer access to Y" — this is a relationship, not a role. SpiceDB and similar systems model this efficiently.',
'<strong>Authorisation as a platform service.</strong> A central policy decision point (PDP) that all services query is more consistent than N independent implementations. Trade-off: latency and availability dependency.',
],
bestPractices:[
{type:'do',   text:'<strong>Check ownership on every write, not just on listing.</strong> The most common authorisation bug is IDOR — accessing resource by ID without verifying ownership.'},
{type:'dont', text:'<strong>Do not use roles as a substitute for fine-grained checks.</strong> "Admin can do anything" is not an authorisation model — it is an absence of one.'},
{type:'warn', text:'<strong>Role proliferation is a maintenance problem.</strong> Fifty roles that nobody understands are worse than five well-defined ones. Audit and prune regularly.'},
],
examples:[
{title:'Middleware + resource ownership — Go',lang:'go',code:`<span class="kw">func</span> RequireRole(roles ...<span class="kw">string</span>) gin.HandlerFunc {
    <span class="kw">return</span> <span class="kw">func</span>(c *gin.Context) {
        user := CurrentUser(c)
        <span class="kw">for</span> _, r := range roles {
            <span class="kw">if</span> slices.Contains(user.Roles, r) { c.Next(); <span class="kw">return</span> }
        }
        c.AbortWithStatusJSON(403, gin.H{<span class="str">"error"</span>: <span class="str">"forbidden"</span>})
    }
}

<span class="kw">func</span> UpdateOrder(c *gin.Context) {
    order, _ := orderSvc.Get(c, c.Param(<span class="str">"id"</span>))
    <span class="cmt">// Role check is not enough — verify ownership too</span>
    <span class="kw">if</span> order.UserID != CurrentUser(c).ID && !CurrentUser(c).HasRole(<span class="str">"admin"</span>) {
        c.AbortWithStatusJSON(403, gin.H{<span class="str">"error"</span>: <span class="str">"forbidden"</span>}); <span class="kw">return</span>
    }
    <span class="cmt">// proceed with update</span>
}`,note:'RequireRole checks the role; UpdateOrder checks ownership. Both checks are required. Role middleware alone allows any user to edit any order.'},
]},

{id:'mfa',name:'MFA & SSO',desc:'Multi-factor authentication and single sign-on — stronger identity verification and frictionless enterprise access.',
insight:'MFA is not about making login harder — it is about ensuring that a stolen password alone is not enough. The goal is to require something the attacker cannot easily steal remotely: a physical device, a hardware key, a biometric.',
levels:['junior','middle','senior'],
junior:[
'<strong>MFA requires something you know AND something you have (or are).</strong> A password is something you know. A TOTP code from a phone app is something you have. An attacker who steals a password database still cannot log in without the second factor — this is why MFA stops credential-stuffing attacks cold.',
'<strong>Enroll users in MFA on registration — not after a breach.</strong> MFA enforced as the default path is adopted by almost all users. MFA offered as an optional security setting is adopted by very few. Make it easy and default; let users who understand the trade-off opt out.',
'<strong>Never store TOTP secrets in plain text.</strong> Encrypt the secret at rest using a key stored separately from the database. A leaked database with plaintext TOTP secrets gives an attacker full access — defeating the purpose of having a second factor.',
],
middle:[
'<strong>TOTP is the baseline — implement it correctly.</strong> Use RFC 6238. Accept a ±1 window to account for clock skew. Store the TOTP secret encrypted at rest. Generate recovery codes (8 × 8-char random strings) at enrollment and hash-store them.',
'<strong>Passkeys / WebAuthn are phishing-resistant — TOTP is not.</strong> A real-time phishing proxy can relay a TOTP code. WebAuthn ties the credential to the origin URL at the hardware level — a phishing site gets a different credential and cannot use it.',
'<strong>Recovery codes must be handled like passwords.</strong> Hash them (bcrypt) before storage, mark each as used on consumption, never send them over SMS. They are the fallback for a lost device — treat them seriously.',
'<strong>SAML 2.0 and OIDC cover most enterprise SSO requirements.</strong> OIDC is preferred for new integrations — it is JSON-based and much simpler than SAML\'s XML assertion model. Support both — large enterprises often have legacy SAML IDPs.',
],
senior:[
'<strong>Step-up authentication for sensitive operations.</strong> Re-verify MFA before changing email, password, or payment method — even within an active session. The session proves who logged in; step-up proves they are still present.',
'<strong>Adaptive MFA risk-scores each login attempt.</strong> New country + new device + unusual hour → require MFA even if normally trusted. Implement risk signals without making them visible to attackers.',
],
bestPractices:[
{type:'do',   text:'<strong>Validate nonce and state on every OAuth/SSO callback.</strong> Replay attacks present a valid but old token — the nonce prevents this.'},
{type:'dont', text:'<strong>Never bypass MFA for "internal" users.</strong> Insider threats are real. Admin accounts should require MFA most strictly.'},
{type:'warn', text:'<strong>SMS OTP is better than nothing but is SIM-swappable.</strong> Use it as a fallback, not the primary factor. Prefer TOTP or WebAuthn.'},
],
examples:[
{title:'TOTP verify — Go',lang:'go',code:`<span class="kw">import</span> <span class="str">"github.com/pquerna/otp/totp"</span>

<span class="kw">func</span> VerifyTOTP(secret, code <span class="kw">string</span>) <span class="kw">bool</span> {
    <span class="kw">return</span> totp.Validate(code, secret)
    <span class="cmt">// Validate accepts ±1 step (30s window) by default</span>
    <span class="cmt">// Secret stored encrypted in DB; never in logs</span>
}

<span class="kw">func</span> EnrollTOTP(userEmail <span class="kw">string</span>) (*otp.Key, error) {
    key, err := totp.Generate(totp.GenerateOpts{
        Issuer:      <span class="str">"MyApp"</span>,
        AccountName: userEmail,
        SecretSize:  20,
    })
    <span class="cmt">// key.URL() → otpauth:// URI for QR code</span>
    <span class="cmt">// key.Secret() → store encrypted in DB</span>
    <span class="kw">return</span> key, err
}`,note:'pquerna/otp handles HMAC-SHA1 time windows per RFC 6238. Never implement the HOTP math yourself — off-by-one errors in window handling are exploitable.'},
]}
]},

// ─────────────────────────────── 03 DATABASES ────────────────────────────────
{id:'db',icon:'🗄️',title:'Databases',skills:[
{id:'sql',name:'SQL Fundamentals',desc:'Relational data modelling, querying, and manipulation — the skill that underpins everything else in the data tier.',
insight:'SQL is the most valuable skill in backend engineering that most engineers stop practising after the basics. Window functions, CTEs, and query plan analysis alone will solve 90 % of the performance problems you will face in your career.',
levels:['junior','middle','senior'],
junior:[
'<strong>Write every DELETE and UPDATE with a WHERE clause — always.</strong> <code>DELETE FROM users</code> deletes every row. Run your WHERE clause as a SELECT first to verify the affected rows. This habit has saved careers.',
'<strong>JOIN semantics: INNER drops non-matching rows; LEFT keeps all left rows.</strong> The most common bug is using INNER JOIN where LEFT is needed, causing data to silently disappear from result sets when a foreign key is NULL.',
'<strong>GROUP BY requires every non-aggregate column to be in the clause.</strong> If you SELECT <code>user_id, name, COUNT(*)</code> with GROUP BY, <code>name</code> must also be in GROUP BY (or be functionally dependent on the key).',
],
middle:[
'<strong>Window functions compute across rows without collapsing them.</strong> <code>SUM(amount) OVER (PARTITION BY user_id ORDER BY created_at)</code> gives a running total per user without a self-join. <code>LAG()</code> accesses the previous row. These replace subqueries in most cases.',
'<strong>Read EXPLAIN ANALYZE — do not guess at query plans.</strong> <code>Seq Scan</code> on a large table with a WHERE clause means your index is missing or not being used. <code>Rows=</code> estimates that are wildly wrong mean stale statistics — run <code>ANALYZE</code>.',
'<strong>CTEs improve readability; materialised CTEs can hide performance issues.</strong> In Postgres, a CTE with <code>WITH</code> is a fence — the planner cannot push WHERE clauses through it. Use subqueries when the optimiser needs full visibility.',
],
senior:[
'<strong>Design schemas that survive millions of rows and future migrations.</strong> Adding a NOT NULL column to a 100M-row table without a default locks the table. Every schema decision today is a migration constraint tomorrow.',
'<strong>pg_stat_statements is your slow query log.</strong> <code>SELECT query, mean_exec_time, calls FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 20</code>. Enable it in production from day one — you will need it.',
],
bestPractices:[
{type:'do',   text:'<strong>Run EXPLAIN ANALYZE before declaring a query "fast".</strong> Fast on 1k rows in dev may be a full table scan on 10M rows in prod.'},
{type:'dont', text:'<strong>Never SELECT * in application code.</strong> Over-fetching transfers unnecessary data and breaks when columns are added or removed.'},
{type:'warn', text:'<strong>Long-running transactions hold locks.</strong> A transaction open during a network call or user interaction can block other writes for seconds to minutes.'},
],
examples:[
{title:'sqlx query with struct scan — Go',lang:'go',code:`<span class="kw">type</span> Order <span class="kw">struct</span> {
    ID        <span class="kw">string</span>    <span class="str">\`db:"id"\`</span>
    UserID    <span class="kw">string</span>    <span class="str">\`db:"user_id"\`</span>
    Total     <span class="kw">int64</span>     <span class="str">\`db:"total_cents"\`</span>
    CreatedAt time.Time <span class="str">\`db:"created_at"\`</span>
}
<span class="kw">var</span> orders []Order
err := db.SelectContext(ctx, &orders,
    <span class="str">\`SELECT id, user_id, total_cents, created_at
     FROM orders
     WHERE user_id = $1 AND status = $2
     ORDER BY created_at DESC LIMIT $3\`</span>,
    userID, <span class="str">"completed"</span>, 20,
)`,note:'sqlx scans directly into structs via the db tag. Parameterised queries ($1, $2) prevent SQL injection at the driver level — never fmt.Sprintf into a query.'},
{title:'Window function — running total',lang:'sql',code:`SELECT
    id, user_id, total_cents, created_at,
    SUM(total_cents)  OVER (PARTITION BY user_id
                            ORDER BY created_at) AS running_total,
    RANK()            OVER (PARTITION BY user_id
                            ORDER BY total_cents DESC) AS rank_by_size,
    LAG(total_cents)  OVER (PARTITION BY user_id
                            ORDER BY created_at) AS prev_order_total
FROM orders
WHERE status = 'completed';`,note:'No self-join, no subquery. Window functions are executed after WHERE and GROUP BY — they see the filtered, grouped result set.'},
]},

{id:'nosql',name:'NoSQL Databases',desc:'Document, key-value, column-family — each optimised for a specific access pattern that relational databases handle poorly.',
insight:'NoSQL does not mean "no schema" — it means the schema is in the application, not the database. The discipline required is higher: you must design for every access pattern upfront because adding a new query pattern often requires duplicating data.',
levels:['junior','middle','senior'],
junior:[
'<strong>NoSQL wins on specific access patterns, not universally.</strong> DynamoDB at single-digit millisecond latency at any scale. MongoDB for flexible document shapes. Redis for sub-millisecond key lookups. Choosing NoSQL because it is "modern" is an anti-pattern.',
'<strong>Eventual consistency means reads may return stale data.</strong> After a write, a subsequent read from a different replica may return the old value for up to seconds. Design your application to tolerate this — or use strong consistency where available (at a cost).',
],
middle:[
'<strong>DynamoDB single-table design: access patterns first, table second.</strong> Define every query your application needs, then design PK/SK to serve them all from one table. Adding a new access pattern often means a new GSI — not a JOIN.',
'<strong>TTL fields let the database manage expiry.</strong> Set <code>ExpiresAt</code> as a Unix timestamp. DynamoDB deletes expired items within 48 hours. MongoDB TTL indexes fire within 60 seconds. No cleanup job needed.',
'<strong>Aggregation pipeline in MongoDB replaces JOINs.</strong> <code>$lookup</code> is a left outer join. <code>$group</code> + <code>$sum</code> is GROUP BY + SUM. Design documents to minimise lookups — embed what you always read together.',
],
senior:[
'<strong>Cassandra partitioning: get the partition key wrong and you have hot partitions.</strong> A partition key with low cardinality (e.g. <code>country</code>) routes all data for that country to one node. Use high-cardinality keys and distribute writes evenly.',
'<strong>Polyglot persistence: use multiple databases for what each does best.</strong> Postgres for transactional data, Elasticsearch for full-text search, Redis for caching, S3 for blobs. The overhead is operational complexity — worth it when you hit the ceiling of any single store.',
],
bestPractices:[
{type:'do',   text:'<strong>Model DynamoDB around access patterns.</strong> A table designed for the query it serves will outperform any relational workaround.'},
{type:'dont', text:'<strong>Do not use MongoDB as a dumping ground for unstructured data.</strong> Schemaless does not mean schema-free — enforce structure in the application layer.'},
{type:'warn', text:'<strong>Document stores make it easy to embed too much.</strong> An embedded array that grows without bound (e.g. comments on a post) will eventually hit document size limits.'},
],
examples:[
{title:'DynamoDB single-table query — Go',lang:'go',code:`<span class="cmt">// PK=USER#u42, SK begins_with ORDER# → user's orders</span>
out, err := ddb.Query(ctx, &dynamodb.QueryInput{
    TableName:              aws.String(<span class="str">"app-table"</span>),
    KeyConditionExpression: aws.String(<span class="str">"PK = :pk AND begins_with(SK, :prefix)"</span>),
    ExpressionAttributeValues: map[string]types.AttributeValue{
        <span class="str">":pk"</span>:     &types.AttributeValueMemberS{Value: <span class="str">"USER#u42"</span>},
        <span class="str">":prefix"</span>: &types.AttributeValueMemberS{Value: <span class="str">"ORDER#"</span>},
    },
    ScanIndexForward: aws.Bool(false), <span class="cmt">// newest first</span>
})`,note:'begins_with on the sort key is the DynamoDB equivalent of a range query. Single-table design avoids JOINs entirely — all related data is co-located by PK.'},
]},

{id:'indexing',name:'Indexing Strategies',desc:'The right index turns a seconds-long sequential scan into a millisecond lookup — and the wrong index silently slows every write.',
insight:'An index is a bet: you are trading write speed and disk space for read speed. The only way to know if the bet paid off is to measure. Always check EXPLAIN ANALYZE after adding an index — many indexes are never used.',
levels:['junior','middle','senior'],
junior:[
'<strong>Index columns you filter and sort on.</strong> <code>WHERE user_id = $1</code> benefits from <code>CREATE INDEX ON orders(user_id)</code>. <code>ORDER BY created_at DESC</code> benefits from an index on <code>created_at</code>. Both together need a composite index.',
'<strong>High selectivity = useful index.</strong> An index on <code>status</code> with 3 possible values is almost useless — the planner will scan the table instead. An index on <code>user_id</code> with millions of distinct values is highly selective.',
],
middle:[
'<strong>Composite index column order is critical.</strong> <code>INDEX ON orders(user_id, created_at)</code> serves <code>WHERE user_id = $1</code> and <code>WHERE user_id = $1 AND created_at > $2</code>. It does NOT serve <code>WHERE created_at > $2</code> alone — the leading column must be present.',
'<strong>Partial indexes are smaller and faster for filtered queries.</strong> <code>CREATE INDEX ON orders(user_id) WHERE status = \'active\'</code> only indexes active orders. For a table with 90 % completed orders, this index is 10× smaller and fits in memory more easily.',
'<strong>CREATE INDEX CONCURRENTLY avoids the table lock in production.</strong> Regular CREATE INDEX holds an exclusive lock for the duration. CONCURRENTLY takes longer but only needs brief locks — safe to run on a live table.',
],
senior:[
'<strong>Unused indexes have a real cost.</strong> Every index on a table slows INSERT, UPDATE, and DELETE — the DB must update each index on every write. Run <code>SELECT * FROM pg_stat_user_indexes WHERE idx_scan = 0</code> and drop what is not being used.',
'<strong>Index bloat accumulates over time.</strong> MVCC leaves dead row versions in indexes. Run <code>VACUUM ANALYZE</code> regularly (it is often automatic, but confirm). Use <code>pg_stat_user_tables.n_dead_tup</code> to monitor.',
],
bestPractices:[
{type:'do',   text:'<strong>Always EXPLAIN ANALYZE after adding an index</strong> to confirm the planner uses it. The planner may prefer a seq scan if the table is small or the index is low-selectivity.'},
{type:'dont', text:'<strong>Do not index every column.</strong> 10 indexes on one table means 10 index updates on every INSERT. Profile first.'},
{type:'do',   text:'<strong>Use INCLUDE to create covering indexes.</strong> <code>CREATE INDEX ON users(email) INCLUDE (name, created_at)</code> — the query reads only the index, never the heap.'},
],
examples:[
{title:'Index analysis — psql',lang:'sql',code:`-- Confirm index is used
EXPLAIN ANALYZE
SELECT id, total_cents FROM orders
WHERE user_id = 'u_42' AND status = 'active'
ORDER BY created_at DESC LIMIT 20;

-- → Index Scan using idx_orders_user_status on orders
--    Index Cond: ((user_id = 'u_42') AND (status = 'active'))
--    Actual rows=12, Actual time=0.043ms

-- Unused indexes (safe to drop)
SELECT schemaname, tablename, indexname, idx_scan
FROM pg_stat_user_indexes
WHERE idx_scan = 0 AND schemaname = 'public';`,note:'Actual time=0.043ms confirms the index is effective. idx_scan=0 indexes have never been used since the last stats reset — candidates for removal.'},
]},

{id:'transactions',name:'ACID Transactions',desc:'Atomicity, Consistency, Isolation, Durability — and the isolation levels that determine what concurrency anomalies you are willing to accept.',
insight:'Most applications run fine at Read Committed isolation. Serializable is correct but expensive. The dangerous middle ground is writing code that assumes Serializable semantics while running at Read Committed — that is where lost updates and phantom reads hide.',
levels:['junior','middle','senior'],
junior:[
'<strong>Wrap multi-step mutations in a transaction.</strong> If step 2 fails after step 1 succeeds without a transaction, you have partial state. A rolled-back transaction leaves the database as if nothing happened.',
'<strong>Keep transactions short — never wait on I/O inside one.</strong> A transaction open during an HTTP call to a payment provider holds locks for the duration of that call. Other writers queue behind it. This is how 1 slow request stalls 100 others.',
],
middle:[
'<strong>Read Committed is the default isolation level — know what it allows.</strong> Non-repeatable reads: a row you read twice within one transaction can return different values. Phantom reads: a range query can return different rows. This is usually acceptable.',
'<strong>Optimistic locking avoids holding locks during business logic.</strong> Read row + version number. Before writing, check that the version is still the same. If it changed, someone else wrote — retry. No locks held between read and write.',
'<strong>SELECT FOR UPDATE locks the row for the transaction duration.</strong> Use it when you read a value to make a decision that you then write back: <code>SELECT balance FOR UPDATE</code> → check → update. Without it, two concurrent transactions can both read the same balance.',
],
senior:[
'<strong>Saga pattern for distributed transactions across services.</strong> Each service does its local work and emits an event. If a downstream service fails, upstream services execute compensating transactions to undo their work. No 2PC, no distributed locks.',
'<strong>Outbox pattern atomically commits DB row and domain event.</strong> Write both the business row and the outbox event in the same local transaction. A relay process reads the outbox and publishes to Kafka. Eliminates dual-write inconsistency.',
],
bestPractices:[
{type:'do',   text:'<strong>Use transactions for multi-table writes.</strong> Any operation that touches more than one table should be in a transaction.'},
{type:'dont', text:'<strong>Never open a transaction and then call an external service.</strong> Network calls inside transactions hold locks for seconds — a ticking time bomb.'},
{type:'warn', text:'<strong>Deadlocks happen when lock order is inconsistent.</strong> Always acquire locks in the same order: if service A locks user then order, service B must never lock order then user.'},
],
examples:[
{title:'Transaction with rollback — Go',lang:'go',code:`tx, err := db.BeginTx(ctx, &sql.TxOptions{Isolation: sql.LevelReadCommitted})
<span class="kw">if</span> err != nil { <span class="kw">return</span> err }
<span class="kw">defer</span> tx.Rollback() <span class="cmt">// no-op if committed</span>

_, err = tx.ExecContext(ctx,
    <span class="str">"UPDATE accounts SET balance = balance - $1 WHERE id = $2"</span>, amount, fromID)
<span class="kw">if</span> err != nil { <span class="kw">return</span> err }

_, err = tx.ExecContext(ctx,
    <span class="str">"UPDATE accounts SET balance = balance + $1 WHERE id = $2"</span>, amount, toID)
<span class="kw">if</span> err != nil { <span class="kw">return</span> err }

<span class="kw">return</span> tx.Commit()`,note:'defer tx.Rollback() is idiomatic Go. After a successful Commit(), Rollback() is a no-op — the deferred cleanup never harms a committed transaction.'},
]},

{id:'migrations',name:'Migrations & Schema Evolution',desc:'Change database schemas in production without downtime — backward-compatible, reversible, and automated.',
insight:'Every migration is a coordination problem between the old code and the new schema. During a rolling deploy, old and new versions of your code run simultaneously against the same database. The schema must work for both at every point in time.',
levels:['junior','middle','senior'],
junior:[
'<strong>Use a migration tool — never alter schema manually in production.</strong> golang-migrate, Flyway, Liquibase. Migrations are versioned, ordered, and tracked in a schema_migrations table. Manual changes are unrepeatable and undiscoverable.',
'<strong>Never modify an applied migration.</strong> Other developers and environments have already run it. Edit it, and their migration state diverges. Always write a new migration to fix a previous one.',
],
middle:[
'<strong>Expand-contract pattern for zero-downtime schema changes.</strong> Adding a NOT NULL column: first add nullable (deploy 1), backfill existing rows (background job), then add constraint (deploy 2). Two deploys, one constraint-free cutover. Never add NOT NULL in one step on a large table.',
'<strong>Backfill in batches, not one UPDATE.</strong> <code>UPDATE orders SET new_column = ... LIMIT 1000</code> in a loop. A single <code>UPDATE orders SET ...</code> on 100M rows is a multi-minute exclusive lock.',
'<strong>Test migrations on a production-like data volume.</strong> A migration that runs in 200ms on 100k dev rows may run for 45 minutes on 100M prod rows. Always test against a copy of production data before the real deploy.',
],
senior:[
'<strong>Online schema change for large tables.</strong> <code>gh-ost</code> (GitHub) and <code>pg_repack</code> perform schema changes by copying rows in the background, applying binlog changes, then atomic rename — no long table lock.',
'<strong>Make migrations idempotent where possible.</strong> <code>CREATE INDEX IF NOT EXISTS</code>, <code>ALTER TABLE ... ADD COLUMN IF NOT EXISTS</code>. Idempotent migrations can be retried safely if interrupted mid-run.',
],
bestPractices:[
{type:'do',   text:'<strong>Add columns as nullable first, populate, then add constraint.</strong> This is the safest sequence for NOT NULL additions on large tables.'},
{type:'dont', text:'<strong>Never rename a column in one migration.</strong> Add the new column, dual-write both, backfill, drop the old column — in three separate deploys.'},
{type:'warn', text:'<strong>Removing a column while old code still references it will crash deploys.</strong> Remove code references first, deploy, then drop the column.'},
],
examples:[
{title:'golang-migrate with embedded migrations — Go',lang:'go',code:`//go:embed migrations/*.sql
<span class="kw">var</span> migrationsFS embed.FS

<span class="kw">func</span> RunMigrations(db *sql.DB) error {
    driver, err := postgres.WithInstance(db, &postgres.Config{})
    <span class="kw">if</span> err != nil { <span class="kw">return</span> err }
    src, err := iofs.New(migrationsFS, <span class="str">"migrations"</span>)
    <span class="kw">if</span> err != nil { <span class="kw">return</span> err }
    m, err := migrate.NewWithInstance(<span class="str">"iofs"</span>, src, <span class="str">"postgres"</span>, driver)
    <span class="kw">if</span> err != nil { <span class="kw">return</span> err }
    <span class="kw">if</span> err := m.Up(); err != nil && err != migrate.ErrNoChange {
        <span class="kw">return</span> err
    }
    <span class="kw">return</span> nil
}`,note:'Embedded SQL files compile into the binary — no migration files to deploy separately. m.Up() is idempotent: ErrNoChange means already up-to-date.'},
]},

{id:'replication',name:'Replication & Sharding',desc:'Scale reads with replicas; scale writes by partitioning data across shards — each with its own set of failure modes.',
insight:'Replication and sharding solve different problems. Replication scales reads and adds redundancy. Sharding scales writes and total data volume. Most applications need replication long before they need sharding — sharding adds enormous operational complexity.',
levels:['junior','middle','senior'],
junior:[
'<strong>Replication copies writes from the primary to one or more replicas in near real-time.</strong> The primary handles all writes. Replicas receive those writes asynchronously and maintain an identical (or near-identical) copy. Route reads to replicas to distribute load — most applications are 80–95 % reads.',
'<strong>Replication lag means replicas may be seconds behind the primary.</strong> After a write to the primary, the replica may return the old value briefly. For "read your own writes" scenarios — showing a user their own profile update — route that read to the primary to guarantee freshness.',
'<strong>Replicas are not backups — replication propagates destructive writes too.</strong> A <code>DELETE FROM users</code> on the primary propagates to all replicas within seconds. A replica is a live copy, not a snapshot. Run a separate backup strategy (point-in-time recovery, WAL archiving) in addition to replication.',
],
middle:[
'<strong>Replicas are not backups.</strong> Replication propagates all writes — including <code>DROP TABLE</code>. A replica that replicates a catastrophic write is not a backup. Separate backup strategy from replication strategy.',
'<strong>Route reads to replicas, but be careful about replication lag.</strong> After a write, a read from the replica may return the old value for seconds. For "read your own write" requirements (e.g. profile update → display updated profile), route that read to the primary.',
'<strong>Connection pooling prevents connection exhaustion.</strong> 100 app pods × 100 connections each = 10,000 DB connections. Postgres max_connections is typically 100–500. PgBouncer sits in front and multiplexes thousands of app connections onto tens of real DB connections.',
],
senior:[
'<strong>Sharding strategy determines your scalability ceiling.</strong> Hash sharding distributes writes evenly but cannot serve range queries efficiently. Range sharding serves range queries but creates hot shards when ranges have uneven traffic. Choose based on your dominant access pattern.',
'<strong>Cross-shard transactions require Saga or 2PC — both are expensive.</strong> Design your application to avoid cross-shard transactions wherever possible. If your data model requires them frequently, reconsider your sharding key.',
],
bestPractices:[
{type:'do',   text:'<strong>Add PgBouncer before you think you need it.</strong> Adding it after you hit connection limits means a configuration change under load.'},
{type:'dont', text:'<strong>Do not shard prematurely.</strong> Most applications never need sharding. Vertical scaling, read replicas, and caching will take you much further than you think.'},
{type:'warn', text:'<strong>Replication lag monitoring is mandatory.</strong> Alert when replica lag exceeds your application\'s tolerance. Silent lag causes stale reads without any error signal.'},
],
examples:[
{title:'PgBouncer config (transaction mode)',lang:'ini',code:`[databases]
app = host=primary.postgres.internal port=5432 dbname=app

[pgbouncer]
pool_mode         = transaction
max_client_conn   = 2000   ; app-facing connections
default_pool_size = 25     ; real DB connections per pool
min_pool_size     = 5
server_idle_timeout = 600
listen_addr       = *
listen_port       = 5432`,note:'Transaction mode: a DB connection is held only for the duration of one transaction, then returned to the pool. 2000 app connections share 25 real DB connections.'},
]},

{id:'connection-pooling',name:'Connection Pooling',desc:'Database connections are expensive to open — pool them so hundreds of concurrent requests share a small set of real connections.',
insight:'A database connection is not free: it involves a TCP handshake, TLS negotiation, and PostgreSQL process allocation. Opening a new connection per request is the equivalent of hiring a new employee for each customer interaction — it does not scale.',
levels:['junior','middle','senior'],
junior:[
'<strong>Configure pool size — the ORM default is often wrong.</strong> GORM defaults to 1 max open connection. That serialises your entire application through a single DB connection. Set <code>db.SetMaxOpenConns(20)</code> based on your DB\'s capacity.',
'<strong>Always return connections to the pool.</strong> In Go, defer rows.Close() and stmt.Close(). A leaked connection is a connection the pool cannot reuse — eventually the pool is empty and all requests hang.',
],
middle:[
'<strong>Pool size formula: CPU cores × 2 + disk spindles (for PostgreSQL).</strong> This is not a rule — it is a starting point. Benchmark under load and adjust. I/O-bound queries benefit from more connections; CPU-bound queries do not.',
'<strong>Separate read and write pools when using replicas.</strong> Write pool points to primary, read pool points to replicas. Size them independently: read pool is typically larger since reads are more frequent.',
'<strong>Monitor pool wait time.</strong> Requests queuing for a connection means your pool is undersized or your queries are too slow. Alert on P99 connection wait time > 50ms.',
],
senior:[
'<strong>Serverless functions need a proxy — not a pool.</strong> AWS Lambda functions are ephemeral and cannot maintain persistent connections. RDS Proxy or PgBouncer receives connections from thousands of Lambda instances and maintains a small pool to the database.',
],
bestPractices:[
{type:'do',   text:'<strong>Set both max open and max idle connections.</strong> Max idle prevents too many idle connections from being held; max open prevents overwhelming the DB.'},
{type:'dont', text:'<strong>Never open a DB connection outside a request context.</strong> Application startup connects the pool; request handlers borrow from it.'},
{type:'warn', text:'<strong>Long-running queries hold connections for their duration.</strong> A 30-second report query occupies a pool slot for 30 seconds — size the pool to account for this.'},
],
examples:[
{title:'Connection pool configuration — Go',lang:'go',code:`db, err := sql.Open(<span class="str">"postgres"</span>, os.Getenv(<span class="str">"DATABASE_URL"</span>))
<span class="kw">if</span> err != nil { log.Fatal(err) }

db.SetMaxOpenConns(25)                  <span class="cmt">// max connections to DB</span>
db.SetMaxIdleConns(10)                  <span class="cmt">// keep warm connections ready</span>
db.SetConnMaxLifetime(5 * time.Minute)  <span class="cmt">// recycle before DB timeout</span>
db.SetConnMaxIdleTime(1 * time.Minute)  <span class="cmt">// close long-idle connections</span>

<span class="kw">if</span> err := db.PingContext(ctx); err != nil {
    log.Fatalf(<span class="str">"db unreachable: %v"</span>, err)
}`,note:'ConnMaxLifetime prevents connections older than 5 minutes from being reused — important when the DB has shorter idle timeouts than the application assumes.'},
]}
]},

// ─────────────────────────────── 04 CACHING ──────────────────────────────────
{id:'caching',icon:'⚡',title:'Caching',skills:[
{id:'redis',name:'Redis & In-Memory Caching',desc:'The standard tool for fast caching, sessions, distributed locks, queues, and pub/sub.',
insight:'Redis is shared memory for distributed systems. The moment you run more than one app process, every coordination problem — sessions, rate limits, locks, real-time state — needs a neutral third party all nodes can reach. Redis is that party.',
levels:['junior','middle','senior'],
junior:[
'<strong>Always set a TTL.</strong> Redis lives entirely in RAM. Without an expiry, keys accumulate until memory is exhausted and eviction kicks in silently — often evicting the wrong things at the worst time. Default every key to expire.',
'<strong>Hit rate tells you if caching is working.</strong> A hit returns from RAM in ~0.1 ms. A miss falls through to the DB at 10–50 ms. At 90 % hit rate your effective latency is 2 ms. At 50 % hit rate it\'s 25 ms. Below 80 % your cache is adding complexity without much benefit.',
'<strong>Namespace your keys: <code>user:42</code>, not <code>42</code>.</strong> Namespacing prevents silent key collisions when multiple services share a Redis instance and makes it obvious what a key is for when you\'re debugging at 2 am.',
'<strong>Sessions belong in Redis, not in the process.</strong> In-process sessions break load balancing — the next request might land on a different server. Redis makes every node see the same session data without sticky routing.',
],
middle:[
'<strong>Use the right data structure.</strong> Hash for user objects (one HGETALL round trip). Sorted Set for leaderboards (ZRANGEBYSCORE is built in). List for job queues (RPUSH/BLPOP is atomic). Stream for durable message queues. Using strings for everything misses most of what Redis offers.',
'<strong>Distributed lock: <code>SET key 1 NX PX 30000</code> is the only safe pattern.</strong> NX makes it atomic — only one caller wins. PX 30000 auto-releases if the holder crashes. A naive GET-then-SET has a race between the two commands.',
'<strong>Pipeline bulk operations.</strong> Without pipelining, 100 INCR calls = 100 network round trips. With a pipeline: one round trip. On a remote Redis, that is the difference between 100 ms and 1 ms.',
],
senior:[
'<strong>Cluster slot design determines your throughput ceiling.</strong> Redis Cluster distributes 16 384 hash slots across nodes. MGET across different slots requires multiple round trips. Use hash tags — <code>{user:42}.profile</code> and <code>{user:42}.orders</code> — to force related keys onto the same slot.',
'<strong>Multi-layer cache for extreme read performance.</strong> L1 in-process (0.001 ms, per-node, volatile) → L2 Redis (0.1 ms, shared) → L3 DB (10–50 ms). Use L1 for immutable reference data, L2 for shared mutable state.',
'<strong>Cache warming is a deployment concern.</strong> After a Redis failover, hit rate drops to 0 and every request hits the DB simultaneously. Design a warming job that pre-populates hot keys before traffic cuts over.',
],
bestPractices:[
{type:'do',   text:'<strong>Set TTL on every key.</strong> Memory is finite. A key without TTL is a memory leak.'},
{type:'dont', text:'<strong>Do not use Redis as your primary database.</strong> It is a cache and coordination layer — not a source of truth. Data without persistence enabled can be lost on restart.'},
{type:'do',   text:'<strong>Know your eviction policy.</strong> <code>allkeys-lru</code> for pure cache; <code>noeviction</code> for session stores where silent data loss is unacceptable.'},
{type:'warn', text:'<strong>Disable OS swap for Redis.</strong> When Redis swaps to disk, latency jumps from milliseconds to seconds. Lock Redis memory with <code>vm.overcommit_memory = 1</code>.'},
],
examples:[
{title:'Cache-aside pattern — Go',lang:'go',code:`<span class="kw">func</span> (r *UserRepo) GetByID(ctx context.Context, id <span class="kw">string</span>) (*User, error) {
    key := <span class="str">"user:"</span> + id
    if data, err := r.rdb.Get(ctx, key).Bytes(); err == nil {
        <span class="kw">var</span> u User
        json.Unmarshal(data, &u)
        <span class="kw">return</span> &u, nil <span class="cmt">// cache hit</span>
    }
    u, err := r.db.QueryUserByID(ctx, id) <span class="cmt">// cache miss → DB</span>
    <span class="kw">if</span> err != nil { <span class="kw">return</span> nil, err }
    data, _ := json.Marshal(u)
    r.rdb.SetEx(ctx, key, data, 5*time.Minute) <span class="cmt">// populate cache</span>
    <span class="kw">return</span> u, nil
}`,note:'err == redis.Nil (not err != nil) means cache miss. err != nil means Redis is unavailable — fall through to DB silently so cache failure never breaks the request.'},
{title:'Distributed lock — Go',lang:'go',code:`<span class="kw">func</span> AcquireLock(ctx context.Context, rdb *redis.Client, key <span class="kw">string</span>) (ok <span class="kw">bool</span>, release <span class="kw">func</span>()) {
    token := uuid.NewString()
    ok, _ = rdb.SetNX(ctx, <span class="str">"lock:"</span>+key, token, 30*time.Second).Result()
    <span class="kw">if</span> !ok { <span class="kw">return</span> false, nil }
    release = <span class="kw">func</span>() {
        <span class="cmt">// Lua: only delete if token matches — prevents releasing another holder's lock</span>
        script := redis.NewScript(<span class="str">\`if redis.call("get",KEYS[1])==ARGV[1] then return redis.call("del",KEYS[1]) else return 0 end\`</span>)
        script.Run(ctx, rdb, []<span class="kw">string</span>{<span class="str">"lock:"</span>+key}, token)
    }
    <span class="kw">return</span>
}`,note:'The Lua script makes release atomic — it reads and deletes in one operation. Without it, a race between GET and DEL can release a lock acquired by a different holder.'},
]},

{id:'cache-patterns',name:'Cache Strategies & Patterns',desc:'Cache-aside, write-through, write-behind, stale-while-revalidate — choosing the right pattern determines your consistency guarantees.',
insight:'Cache invalidation is famously one of the two hard problems in computer science. The reason is that "invalidate when data changes" sounds simple but requires the cache to know about every write path — including writes from other services, background jobs, and DB migrations.',
levels:['junior','middle','senior'],
junior:[
'<strong>Cache-aside (lazy loading) is the default pattern.</strong> On read: check cache first, on miss query DB, populate cache. On write: invalidate the cache key. Simple to implement and reason about — start here.',
'<strong>TTL is your last-resort invalidation mechanism.</strong> Set TTLs proportional to acceptable staleness: user profile (minutes), exchange rate (seconds), static config (hours). TTL is not a substitute for explicit invalidation — it is a fallback.',
'<strong>Know what must not be cached.</strong> Financial balances, one-time tokens, inventory levels during checkout. If stale data causes incorrect business decisions, do not cache it.',
],
middle:[
'<strong>Write-through keeps the cache warm after writes.</strong> On every write: update DB + update cache in the same operation. Readers always find the key. Cost: every write touches the cache even for rarely-read data.',
'<strong>Write-behind (write-back) trades durability for write speed.</strong> Write to cache immediately, flush to DB asynchronously. Reads are fast, writes are fast. Risk: unflused cache entries can be lost if the cache crashes before flushing.',
'<strong>Stale-while-revalidate returns stale data instantly while refreshing in background.</strong> The user sees a response immediately. The refresh happens asynchronously. Acceptable when brief staleness is invisible to users (dashboards, feeds, analytics).',
],
senior:[
'<strong>Event-driven invalidation is more precise than TTL.</strong> Subscribe to domain events (order.updated, user.changed). Invalidate exactly the affected cache keys. No stale data window, no unnecessary invalidation.',
'<strong>Cache stampede prevention for high-traffic keys.</strong> When a hot key expires, hundreds of requests miss simultaneously — all query the DB at once. Use a mutex (one request rebuilds, others wait) or probabilistic early expiration (proactively rebuild before expiry with some probability).',
],
bestPractices:[
{type:'do',   text:'<strong>Invalidate proactively on writes, not just via TTL.</strong> TTL is a fallback for when you missed an invalidation — not the primary strategy.'},
{type:'dont', text:'<strong>Do not cache at multiple layers without a single invalidation strategy.</strong> L1 in-process + L2 Redis caches require invalidating both layers on writes — missing one creates hard-to-debug stale data.'},
{type:'warn', text:'<strong>Cache invalidation bugs are invisible in dev.</strong> Dev caches are cold and TTLs are short. Add integration tests that write, then read, and assert fresh data.'},
],
examples:[
{title:'Stale-while-revalidate — Go',lang:'go',code:`<span class="kw">type</span> entry <span class="kw">struct</span> { Data []byte; ExpiresAt time.Time }

<span class="kw">func</span> Get(ctx context.Context, key <span class="kw">string</span>, ttl time.Duration, fetch <span class="kw">func</span>() ([]byte, error)) ([]byte, error) {
    <span class="kw">var</span> e entry
    <span class="kw">if</span> raw, err := rdb.Get(ctx, key).Bytes(); err == nil {
        json.Unmarshal(raw, &e)
        <span class="kw">if</span> time.Now().After(e.ExpiresAt) {
            go func() { <span class="cmt">// stale: refresh in background</span>
                <span class="kw">if</span> fresh, err := fetch(); err == nil { populate(key, fresh, ttl) }
            }()
        }
        <span class="kw">return</span> e.Data, nil <span class="cmt">// return stale immediately</span>
    }
    fresh, err := fetch() <span class="cmt">// cold miss: block and populate</span>
    <span class="kw">if</span> err == nil { populate(key, fresh, ttl) }
    <span class="kw">return</span> fresh, err
}`,note:'On cold miss (no entry): block and fetch. On stale hit: return stale data instantly and refresh asynchronously. Users never wait for a cache refresh.'},
]},

{id:'cdn',name:'CDN & HTTP Caching',desc:'Cache at the edge and in the browser — the only cache that reduces both server load and user-perceived latency simultaneously.',
insight:'CDN caching is the highest-leverage cache in most systems: it serves content from a server 10 ms from the user instead of 200 ms from your origin, and it eliminates the request from your infrastructure entirely. The challenge is cache invalidation — once a response is cached at the edge, you cannot un-cache it without an explicit purge.',
levels:['junior','middle','senior'],
junior:[
'<strong><code>Cache-Control: max-age=N</code> tells both browsers and CDNs how long to cache.</strong> <code>max-age=3600</code> means "cache for 1 hour". <code>no-store</code> means never cache — use this for authenticated API responses. <code>no-cache</code> means "cache but revalidate every time".',
'<strong>Content-hashed filenames + immutable = permanent browser cache.</strong> <code>main.8f3a1b.js</code> with <code>Cache-Control: immutable, max-age=31536000</code>. The hash changes when the file changes, forcing a new URL — old versions are cached forever, new versions are always fresh.',
],
middle:[
'<strong><code>Vary</code> header creates separate cache entries per variant.</strong> <code>Vary: Accept-Encoding</code> caches gzipped and non-gzipped versions separately. <code>Vary: Authorization</code> effectively disables the CDN cache (every user gets a separate entry). Be deliberate about what you put in Vary.',
'<strong>Surrogate keys / cache tags enable targeted purges.</strong> Tag a response with <code>Cache-Tag: user-42, order-100</code>. When order 100 changes, purge all edges tagged with <code>order-100</code> in one API call — without invalidating unrelated content.',
'<strong>Origin shield collapses cache misses to one origin hit.</strong> Without a shield, 200 edge PoPs all miss simultaneously and all hit your origin at once on cache expiry. With a shield, all 200 PoPs route misses to a single shield PoP — only one request reaches your origin.',
],
senior:[
'<strong>Edge compute moves business logic to the CDN.</strong> Cloudflare Workers or Lambda@Edge can validate JWTs, A/B test, personalise content, and rewrite URLs — all before the request reaches your origin. Latency drops; origin load drops more.',
],
bestPractices:[
{type:'do',   text:'<strong>Set immutable on content-hashed static assets.</strong> The browser will never re-request them — zero conditional GETs for returning users.'},
{type:'dont', text:'<strong>Never cache responses with Set-Cookie at the CDN.</strong> Cookie-carrying responses are user-specific — caching them serves one user\'s cookies to another.'},
{type:'warn', text:'<strong>CDN purge propagation takes seconds.</strong> After a purge API call, stale content may still be served for up to 30 seconds globally. Design critical updates to tolerate this window.'},
],
examples:[
{title:'Cache-Control by resource type — Go',lang:'go',code:`<span class="kw">func</span> setCacheHeaders(c *gin.Context, resource <span class="kw">string</span>) {
    <span class="kw">switch</span> resource {
    <span class="kw">case</span> <span class="str">"static-asset"</span>: <span class="cmt">// content-hashed filename</span>
        c.Header(<span class="str">"Cache-Control"</span>, <span class="str">"public, max-age=31536000, immutable"</span>)
    <span class="kw">case</span> <span class="str">"api-public"</span>: <span class="cmt">// shared, short-lived</span>
        c.Header(<span class="str">"Cache-Control"</span>, <span class="str">"public, max-age=60, stale-while-revalidate=600"</span>)
    <span class="kw">case</span> <span class="str">"api-private"</span>: <span class="cmt">// user-specific</span>
        c.Header(<span class="str">"Cache-Control"</span>, <span class="str">"private, no-store"</span>)
    <span class="kw">case</span> <span class="str">"html"</span>:
        c.Header(<span class="str">"Cache-Control"</span>, <span class="str">"no-cache"</span>)
        c.Header(<span class="str">"ETag"</span>, computeETag(c))
    }
}`,note:'stale-while-revalidate=600 means: serve stale for up to 600s while refreshing in the background. CDNs honour this; users never wait for the origin.'},
]},

{id:'distributed-cache',name:'Distributed Caching',desc:'Cache that spans multiple nodes — consistency, replication, and partitioning across a Redis Cluster.',
insight:'Distributed caching is not just "Redis with more nodes". Each new node adds a coordination problem: which node holds this key? What happens when a node fails? What happens during resharding? Design for these failure modes before you need them.',
levels:['junior','middle','senior'],
junior:[
'<strong>A distributed cache partitions data across multiple nodes — no single node holds everything.</strong> Unlike a single Redis instance, Redis Cluster divides keys across N primaries using a hash-slot algorithm. Scale out by adding nodes rather than scaling up one machine. Each node holds a fraction of the total keyspace.',
'<strong>The client routes commands to the correct node based on the key hash — transparently.</strong> Redis Cluster uses CRC16(key) % 16384 to determine which of 16 384 hash slots holds a key. A cluster-aware client handles this routing automatically. If the client routes to the wrong node, the node responds with MOVED — the client retries the correct node.',
'<strong>Node failures trigger automatic replica promotion — plan for a brief unavailability window.</strong> When a primary node fails, Redis Cluster elects a replica to take over — this takes 1–10 seconds. Configure at least one replica per primary. Write clients to retry with exponential backoff during this promotion window.',
],
middle:[
'<strong>Redis Cluster partitions keys across nodes via hash slots.</strong> 16 384 hash slots; each node owns a range. The client (or a proxy) routes each command to the correct node based on CRC16(key) % 16384. This is transparent if you use a cluster-aware client.',
'<strong>Hash tags force related keys to the same slot.</strong> <code>{order:42}.items</code> and <code>{order:42}.metadata</code> have the same hash tag — same slot, same node. Enables MGET and Lua scripts across these keys without cross-slot errors.',
'<strong>Cluster rebalancing happens during resharding.</strong> When adding or removing nodes, hash slots migrate between nodes. During migration, a key may be on either the old or new node — the MOVED redirect tells the client where to retry.',
],
senior:[
'<strong>Design for node failure — Redis Cluster promotes a replica automatically.</strong> Configure at least one replica per primary: <code>cluster-replica-validity-factor 0</code>. Promotion takes 1–10 seconds — design clients to retry during this window.',
'<strong>Evaluate Redis vs Memcached at extreme scale.</strong> Memcached is multi-threaded and can saturate multiple CPU cores more efficiently for pure get/set. Redis is single-threaded per core but adds data structures, persistence, Lua, and cluster. Profile with your actual workload before deciding.',
],
bestPractices:[
{type:'do',   text:'<strong>Use hash tags to co-locate related keys on the same slot.</strong> Without them, MGET across related keys requires multiple round trips.'},
{type:'dont', text:'<strong>Do not use KEYS * in production.</strong> KEYS * is O(N) and blocks the Redis thread for the duration. Use SCAN instead.'},
{type:'warn', text:'<strong>Monitor cluster rebalancing during resharding.</strong> Performance degrades during slot migration — schedule it during low-traffic windows.'},
],
examples:[
{title:'Redis Cluster client — Go',lang:'go',code:`rdb := redis.NewClusterClient(&redis.ClusterOptions{
    Addrs: []<span class="kw">string</span>{
        <span class="str">"redis-1:6379"</span>, <span class="str">"redis-2:6379"</span>, <span class="str">"redis-3:6379"</span>,
    },
    ReadOnly:       true,  <span class="cmt">// allow reading from replicas</span>
    RouteByLatency: true,  <span class="cmt">// prefer lowest-latency node</span>
})

<span class="cmt">// Hash tag: both keys land on the same node</span>
rdb.MSet(ctx, <span class="str">"{user:42}.profile"</span>, profileData, <span class="str">"{user:42}.prefs"</span>, prefsData)
vals, _ := rdb.MGet(ctx, <span class="str">"{user:42}.profile"</span>, <span class="str">"{user:42}.prefs"</span>).Result()`,note:'RouteByLatency selects the closest node for reads. Hash tags ensure MGET is served by a single node — not scattered across the cluster.'},
]},

{id:'cache-stampede',name:'Cache Stampede Prevention',desc:'Prevent the thundering herd when a hot key expires — one expiry should not trigger hundreds of simultaneous DB queries.',
insight:'Cache stampede is a self-inflicted DDoS: your own cache, by expiring a hot key, causes a burst of origin traffic that is orders of magnitude larger than steady-state load. The fix is to never let the hot key expire while it is still hot.',
levels:['junior','middle','senior'],
junior:[
'<strong>A cache stampede occurs when many requests miss a hot key simultaneously.</strong> When a popular cache entry expires, all concurrent requests miss at the same instant and race to rebuild the value from the origin. The origin receives a burst many times larger than steady-state load — potentially enough to bring it down.',
'<strong>TTL jitter is the simplest prevention — add randomness to every expiry time.</strong> If you populate 10,000 keys with a fixed 60-second TTL, they all expire at the same instant. Adding ±10 % random jitter at write time (<code>TTL = 60 + rand(0, 6)</code>) spreads expirations over time and eliminates the coordinated burst.',
'<strong>Know your hot keys — they need special treatment.</strong> A key accessed 10,000 times per second has a very different stampede profile than one accessed 10 times per second. Identify hot keys in production (Redis <code>MONITOR</code> or keyspace analysis) and apply stampede prevention specifically to them.',
],
middle:[
'<strong>Mutex lock: one request rebuilds, others wait.</strong> The first request to miss acquires a Redis lock, rebuilds the value, releases the lock. Other concurrent misses wait for the lock — then read the rebuilt value. Cost: latency for waiters during rebuild.',
'<strong>Stale-while-revalidate: serve stale, refresh async.</strong> Never let the key fully expire — always return the stale value immediately while refreshing in the background. No stampede because there is always something to return.',
'<strong>TTL jitter eliminates correlated expiry.</strong> If 1000 keys were populated at the same time (e.g. during a cache warm), they all expire at the same time. Add ±10–20 % random jitter to TTLs at population time to spread expirations.',
],
senior:[
'<strong>Probabilistic early expiration (PER).</strong> When the remaining TTL is low, recompute the cache with probability proportional to <code>recompute_time / remaining_ttl</code>. Hot keys effectively self-refresh before expiry — no stampede, no background goroutine management.',
'<strong>Background refresh worker for ultra-hot keys.</strong> A dedicated goroutine monitors TTLs on designated hot keys and refreshes them before expiry. Zero latency impact, zero stampede risk. Worth the operational complexity for keys that are hit millions of times per second.',
],
bestPractices:[
{type:'do',   text:'<strong>Add TTL jitter to all cache population.</strong> It costs nothing and prevents coordinated expiry for batch-populated caches.'},
{type:'dont', text:'<strong>Do not use sleep-and-retry as the stampede mitigation.</strong> It burns CPU and does not actually prevent multiple rebuilds.'},
{type:'warn', text:'<strong>Stampede happens at traffic spikes too.</strong> A sudden 10× traffic surge on a low-TTL cache is functionally the same as a stampede. Rate limit origin calls from cache code.'},
],
examples:[
{title:'Mutex-based stampede prevention — Go',lang:'go',code:`<span class="kw">var</span> sf singleflight.Group

<span class="kw">func</span> GetWithSingleFlight(ctx context.Context, key <span class="kw">string</span>, fetch <span class="kw">func</span>() ([]byte, error)) ([]byte, error) {
    <span class="cmt">// Only one goroutine fetches; others share the result</span>
    result, err, _ := sf.Do(key, <span class="kw">func</span>() (interface{}, error) {
        <span class="kw">if</span> data, err := rdb.Get(ctx, key).Bytes(); err == nil {
            <span class="kw">return</span> data, nil <span class="cmt">// another goroutine populated it</span>
        }
        data, err := fetch()
        <span class="kw">if</span> err == nil { rdb.SetEx(ctx, key, data, 5*time.Minute) }
        <span class="kw">return</span> data, err
    })
    <span class="kw">return</span> result.([]byte), err
}`,note:'singleflight.Group deduplicates concurrent calls with the same key. If 500 goroutines miss simultaneously, only one calls fetch() — the rest share its result.'},
]}
]}
]
