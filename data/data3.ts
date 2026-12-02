import type { Category } from '../lib/types'
// Categories 9–12: System Design · Performance · Testing · Networking
export const CATS_3: Category[] = [
// ─────────────────────────────── 09 SYSTEM DESIGN ───────────────────────────
{id:'sysdesign',icon:'🏗️',title:'System Design',skills:[
{id:'scalability',name:'Scalability Patterns',desc:'Design systems that handle 10× growth — stateless services, caching layers, read replicas, async processing.',
insight:'Scalability is not about handling infinite load — it is about identifying your current bottleneck and eliminating it systematically. The database is almost always the first bottleneck. Fix that before adding more app servers.',
levels:['junior','middle','senior'],
junior:[
'<strong>Stateless application servers scale trivially.</strong> If your server stores no local state between requests, any server can handle any request. Add more instances behind a load balancer and you scale horizontally. Stateful servers require sticky sessions — that is a ceiling.',
'<strong>The database is usually the first bottleneck.</strong> Adding more application servers does not help when the database is the constraint. Optimise queries, add indexes, and add read replicas before scaling the app tier.',
],
middle:[
'<strong>Read replicas multiply read capacity at low cost.</strong> Route all writes to primary, all reads to replicas. Most web applications are 80–95 % reads. Replication lag is the cost — design reads to tolerate seconds of staleness or explicitly route consistent reads to primary.',
'<strong>Async processing eliminates latency for non-critical operations.</strong> A user creating an account should not wait for a welcome email to be sent. Enqueue the email, respond 201, send asynchronously. Response time drops from 2 seconds to 50ms.',
'<strong>Back-of-envelope estimation drives architecture decisions.</strong> At 10,000 users/day × 50 requests/user = 500,000 requests/day = ~6 RPS average. Peak = 5× average = 30 RPS. One server handles that easily. At 10M users/day — now you need replicas, caching, and CDN.',
],
senior:[
'<strong>Load shedding protects the system when capacity is exceeded.</strong> Return 503 when queue depth exceeds a threshold. Shed low-priority traffic (batch jobs, analytics) before shedding user-facing traffic. A system that fails gracefully under overload is more valuable than one that degrades uniformly.',
'<strong>Capacity planning prevents reactive scaling.</strong> Project traffic growth 6 months out. Add capacity before you need it — not after the incident. Reactive scaling is expensive and unreliable.',
],
bestPractices:[
{type:'do',   text:'<strong>Measure your bottleneck before optimising.</strong> Caching a query that runs in 2ms is not worth the complexity. Profile first.'},
{type:'dont', text:'<strong>Do not optimise for future scale you do not have.</strong> YAGNI applies to infrastructure too. A 3-node Kafka cluster for 100 req/min is over-engineering.'},
{type:'warn', text:'<strong>Horizontal scaling does not help with stateful bottlenecks.</strong> Adding more app servers when the database is the bottleneck makes the database work harder.'},
],
examples:[
{title:'Circuit breaker — Go',lang:'go',code:`<span class="kw">import</span> <span class="str">"github.com/sony/gobreaker"</span>

cb := gobreaker.NewCircuitBreaker(gobreaker.Settings{
    Name:        <span class="str">"payment-service"</span>,
    MaxRequests: 5,                <span class="cmt">// allow 5 requests in half-open state</span>
    Interval:    60 * time.Second, <span class="cmt">// closed-state stats reset interval</span>
    Timeout:     30 * time.Second, <span class="cmt">// open-state duration before half-open</span>
    ReadyToTrip: <span class="kw">func</span>(counts gobreaker.Counts) <span class="kw">bool</span> {
        failureRatio := float64(counts.TotalFailures) / float64(counts.Requests)
        <span class="kw">return</span> counts.Requests >= 5 && failureRatio >= 0.5
    },
})
result, err := cb.Execute(<span class="kw">func</span>() (interface{}, error) {
    <span class="kw">return</span> paymentClient.Charge(ctx, amount)
})`,note:'When 50 % of the last 5+ requests fail, the circuit opens — subsequent calls return immediately with ErrOpenState. After 30s, it enters half-open and tests with 5 real requests.'},
]},

{id:'capacity-estimation',name:'Capacity Estimation & Bottleneck Math',desc:'Turn users, file sizes and traffic shape into requests per second, bandwidth, storage and CPU, then find the resource that breaks first.',
insight:'Request count is rarely the problem. Cost per request is. Write every assumption down, compute rate = volume / 86,400 s, multiply by a peak factor, then divide each resource capacity by the cost one request puts on it. The smallest quotient is your ceiling, and it is often not the resource you expected.',
levels:['junior','middle','senior'],
junior:[
'<strong>State assumptions before any math.</strong> Users, daily active users, actions per user per day, object size, read:write ratio and peak factor. An estimate with hidden assumptions cannot be checked or corrected.',
'<strong>Per day to per second: divide by 86,400 (round to 100,000).</strong> 1M requests/day is about 12 RPS on average. Multiply by a peak factor (2-5x) because traffic is never flat: 12 RPS average becomes ~35 RPS at peak.',
'<strong>Bandwidth = rate x object size.</strong> 35 downloads/s of 50 MB files is 1.75 GB/s, about 14 Gbps. Convert bytes to bits (x8) when comparing with network links.',
],
middle:[
'<strong>Storage grows with redundancy and time.</strong> 10 TB/day logical is 3.65 PB/year. Replication 3x makes it ~11 PB; Reed-Solomon 29-of-80 makes it ~10 PB but survives 51 lost pieces instead of 2.',
'<strong>Count metadata separately from data.</strong> 73M objects/year x 3 KB of pointers is ~220 GB/year. That fits one Postgres, but you should already know the year you will need partitioning.',
'<strong>Include background traffic.</strong> Replication, repair, audits, backups and reindexing are not user requests but they use the same disks and links. In a storage network with 0.5%/day node loss, repair traffic (~50 TB/day) can exceed user ingest (~28 TB/day).',
],
senior:[
'<strong>Bottleneck method: max rate = capacity / cost per request, for every resource.</strong> Coord CPU, DB queries, node egress, client uplink. The minimum is the system ceiling. Then convert back to users: max peak RPS / peak factor x 86,400 / requests per user per day.',
'<strong>Cost per request can change by 1000x without any code change.</strong> An ECDSA signature normally costs ~30 us. On a misconfigured box it cost 25 ms. At 1,890 signatures/s that is the difference between 0.06 cores and 47 cores, with identical traffic. Measure unit costs on the real hardware.',
'<strong>Every scaling fix moves one term of the division.</strong> Caching lowers cost per request, adding replicas raises capacity, batching turns N writes into one. Name which term a proposal changes and by how much.',
],
bestPractices:[
{type:'do',   text:'<strong>Show the math in a table:</strong> quantity, formula, result. Reviewers can then challenge one input instead of the whole conclusion.'},
{type:'do',   text:'<strong>Round aggressively, but keep units.</strong> 86,400 becomes 100,000; 2.76x becomes 3x. Being within 2x is enough to choose an architecture. Losing track of bits vs bytes is an 8x error.'},
{type:'dont', text:'<strong>Do not stop at average RPS.</strong> Systems fail at peak and during background spikes (repair storms, backfills). Always multiply by a peak factor and add background load.'},
{type:'warn', text:'<strong>Unit costs measured on a laptop lie.</strong> CPU flags, virtualisation and noisy neighbours change per-request cost. Benchmark on the production instance type.'},
],
examples:[
{title:'Worked estimate - storage network',lang:'text',code:`<span class="cmt"># assumptions</span>
DAU = 100k, uploads = 2/DAU/day, file = 50 MB, reads:writes = 5:1, peak = 3x

<span class="cmt"># traffic</span>
uploads    = 200k/day  -> 2.3/s avg  -> ~7/s peak
ingest     = 10 TB/day -> 116 MB/s   -> ~350 MB/s peak (~2.8 Gbps)
downloads  = 1M/day    -> 11.6/s avg -> ~35/s peak -> 1.75 GB/s egress

<span class="cmt"># storage</span>
raw/year   = 3.65 PB x 2.76 (RS 80/29) = ~10 PB -> 3,600 nodes of 4 TB at 70%

<span class="cmt"># coordinator CPU: one signature per piece</span>
sig/s      = 7 x 80 + 35 x 38 = ~1,890
healthy    = 1,890 x 30 us = 0.06 core
degraded   = 1,890 x 25 ms = ~47 cores`,note:'Same traffic, two different unit costs. The estimate is only as good as the per-request cost you plug in.'},
{title:'Bottleneck table',lang:'text',code:`resource          capacity             cost/download         max downloads/s
coord CPU (ok)    16 cores             38 sig x 30 us        ~14,000
coord CPU (slow)  16 cores             38 sig x 25 ms        <span class="num">~17</span>   <span class="cmt">&lt;- below 35/s peak</span>
Postgres          10k queries/s        5 queries             ~2,000
node egress       3,600 x 20 Mbps      50 MB                 <span class="num">~180</span>  <span class="cmt">&lt;- healthy ceiling</span>

users = 180 / 3 (peak) x 86,400 / 10 downloads per DAU = ~520k DAU`,note:'The healthy system is capped by node egress (~5x headroom over 100k DAU). The degraded system is capped by signing CPU and falls over at today\'s traffic.'},
{title:'Measure unit cost - Go benchmark',lang:'go',code:`<span class="kw">func</span> BenchmarkSignOrderLimit(b *testing.B) {
    key, _ := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
    digest := sha256.Sum256([]<span class="kw">byte</span>(<span class="str">"order-limit"</span>))
    b.ResetTimer()
    <span class="kw">for</span> i := <span class="num">0</span>; i &lt; b.N; i++ {
        <span class="kw">if</span> _, err := ecdsa.SignASN1(rand.Reader, key, digest[:]); err != <span class="kw">nil</span> {
            b.Fatal(err)
        }
    }
}
<span class="cmt">// go test -bench SignOrderLimit -benchtime 5s on the production instance type</span>`,note:'Run it where the service runs. ns/op x signatures per request x peak RPS = cores needed.'},
]},

{id:'distributed-storage',name:'Distributed Storage & Integrity',desc:'Design storage on untrusted nodes: segments, erasure coding, signed authorisation, piece hashes, proof-of-storage audits, repair and settlement (DePIN case study).',
insight:'Build it as a ladder. Start with one server, show the numbers that break it, then add one component at a time: segments, client-side encryption, a metadata coordinator with a direct data path, erasure coding, long-tail cut, signed order limits, signed piece hashes, audits, repair and batched settlement. Every rung fixes one failure and adds one cost.',
levels:['junior','middle','senior'],
junior:[
'<strong>Keep the coordinator out of the data path.</strong> The coordinator picks nodes and stores metadata (~tens of RPS); clients send bytes straight to nodes. If the coordinator proxied data it would need the whole network bandwidth.',
'<strong>Split files into fixed segments (e.g. 64 MiB).</strong> Segments give parallel transfer, resumable uploads, bounded memory and per-segment repair. Very small files are stored inline in the metadata DB instead.',
'<strong>Hash every piece.</strong> The node recomputes SHA-256 on receive and rejects a mismatch. Encryption with AES-GCM also fails loudly if ciphertext was changed.',
],
middle:[
'<strong>Erasure coding beats replication on untrusted nodes.</strong> Reed-Solomon 29-of-80 costs 2.76x storage and survives 51 lost pieces; 3x replication costs 3x and survives 2. The price: encode CPU, 80 connections, and the client uploads 2.76x its file size.',
'<strong>Cut the long tail.</strong> Start 80 uploads, stop when the optimal count (e.g. 60) succeeds, cancel the rest. Latency follows the 60th-fastest node instead of the slowest.',
'<strong>Signed order limits authorise nodes without a round trip.</strong> The coordinator signs a limit per piece (piece id, action, max bytes, expiry, client key). The node verifies it locally; the client signs orders for bytes actually used; serial numbers are single-use.',
'<strong>Both sides sign the piece hash.</strong> The client signs SHA-256 of the piece; the node verifies, stores it and returns its own signed hash. Neither side can later claim different bytes were stored.',
],
senior:[
'<strong>Proof of storage by random audits.</strong> Erasure-coded data: fetch one stripe from all holders, rebuild from the majority, find the node that disagrees. Replicated data: request a random chunk plus Merkle proof against a stored root. Score results with a reputation model; treat offline separately from wrong data.',
'<strong>Repair bandwidth dominates cost.</strong> A checker queues segments that drop below a repair threshold (e.g. 52 of 80); repairers download 29 pieces and upload the missing ones to fresh nodes. With 0.5%/day node loss this is ~50 TB/day, larger than user ingest.',
'<strong>Know the trust gaps.</strong> If the coordinator generates the encryption key it can decrypt (not end-to-end). If downloads skip per-piece hash checks, one bad piece fails the decode instead of being skipped. If a Merkle root comes unsigned from the client, a failed audit may be the client\'s fault, so it needs a contained state and reverification.',
'<strong>Settle payments in batches.</strong> Nodes submit signed order pairs per hourly window; the coordinator checks signatures and amount &lt;= limit, and a journal credits each window once. Storage is paid from hourly byte-hour tallies.',
],
bestPractices:[
{type:'do',   text:'<strong>Put a number on every component.</strong> "RS 29/80: 2.76x storage, survives 51 losses, 55 s to upload 50 MB on a 20 Mbps uplink." Trade-offs without numbers are opinions.'},
{type:'do',   text:'<strong>Verify on both ends.</strong> The node verifies the hash and signatures on receive; the client verifies pieces (or relies on AEAD) on download; repair verifies the signed hash before using a piece.'},
{type:'dont', text:'<strong>Do not trust a hash reported by a node.</strong> Without a client signature and random challenges, a node can report any hash and delete the data.'},
{type:'warn', text:'<strong>Per-piece signing is on the hot path.</strong> 80 signatures per upload segment means coordinator CPU scales with pieces, not requests. Cache signed limits and cap pieces per download.'},
],
examples:[
{title:'Node-side piece verification - Go',lang:'go',code:`<span class="kw">func</span> verifyPiece(data []<span class="kw">byte</span>, ph *PieceHash, uplinkPub ed25519.PublicKey) error {
    sum := sha256.Sum256(data)
    <span class="kw">if</span> !bytes.Equal(sum[:], ph.Hash) {
        <span class="kw">return</span> errors.New(<span class="str">"piece hash mismatch"</span>)
    }
    <span class="kw">if</span> int64(len(data)) != ph.PieceSize {
        <span class="kw">return</span> errors.New(<span class="str">"piece size mismatch"</span>)
    }
    <span class="kw">if</span> !ed25519.Verify(uplinkPub, ph.SignedBytes(), ph.Signature) {
        <span class="kw">return</span> errors.New(<span class="str">"uplink signature invalid"</span>)
    }
    <span class="kw">return</span> <span class="kw">nil</span> <span class="cmt">// store, then return our own signed PieceHash</span>
}`,note:'Order matters for cost: the cheap size check could go first; the signature check must never be skipped.'},
{title:'Merkle chunk proof check - Go',lang:'go',code:`<span class="cmt">// leaf = sha256(chunk); proof = sibling hashes from leaf to root</span>
<span class="kw">func</span> verifyChunk(chunk []<span class="kw">byte</span>, index <span class="kw">int</span>, proof [][]<span class="kw">byte</span>, root []<span class="kw">byte</span>) <span class="kw">bool</span> {
    h := sha256.Sum256(chunk)
    cur := h[:]
    <span class="kw">for</span> _, sib := <span class="kw">range</span> proof {
        <span class="kw">var</span> next [<span class="num">32</span>]<span class="kw">byte</span>
        <span class="kw">if</span> index%<span class="num">2</span> == <span class="num">0</span> {
            next = sha256.Sum256(append(append([]<span class="kw">byte</span>{}, cur...), sib...))
        } <span class="kw">else</span> {
            next = sha256.Sum256(append(append([]<span class="kw">byte</span>{}, sib...), cur...))
        }
        cur, index = next[:], index/<span class="num">2</span>
    }
    <span class="kw">return</span> bytes.Equal(cur, root)
}`,note:'An audit asks for a random 64 KiB chunk: log2(chunks) hashes of proof instead of downloading the whole copy.'},
{title:'Component ladder - cheat sheet',lang:'text',code:`C0 one server         simple            | SPOF, ~10 Gbps ceiling
C1 segments           parallel, resume  | more metadata
C2 client encryption  nodes see nothing | key management
C3 coord + direct I/O coord ~28 RPS     | coord is control-plane SPOF
C4 RS 29/80           2.76x, 51 losses  | CPU, 80 dials, 2.76x upload
C5 long-tail cut      p99 latency       | wasted bandwidth
C6 inline small files no dials          | coord DB grows
C7 signed limits      no auth round trip| 1 signature per piece
C8 signed piece hash  non-repudiation   | extra signatures
C9 audits+reputation  catch deleters    | sampling, offline vs lying
C10 repair            durability        | ~50 TB/day bandwidth
C11 settlement        batched payments  | delay, reconciliation`,note:'Present in this order in an interview: each step is justified by the number that broke the previous one.'},
]},

{id:'microservices',name:'Microservices vs Monolith',desc:'When to split, how to split, and the real operational cost of distributed systems.',
insight:'The microservices question is not "monolith or microservices" — it is "what is the right granularity for our team size and deployment cadence?" A well-structured monolith is better than a poorly structured microservice mesh. Conways Law: your architecture will mirror your team structure.',
levels:['junior','middle','senior'],
junior:[
'<strong>A microservice is independently deployable — it has its own pipeline and can be deployed without changing any other service.</strong> If two services must always be deployed together to avoid breakage, they are not independent microservices — they are a distributed monolith. Independent deployability is the defining characteristic that unlocks team autonomy.',
'<strong>Services communicate over the network, which adds latency and new failure modes.</strong> A function call between modules takes nanoseconds and never fails. A network call between services takes milliseconds and can fail at any time. Every inter-service call needs a timeout, a retry policy with backoff, and a graceful degradation path.',
'<strong>Start with a well-structured monolith; extract services only when you have a clear reason.</strong> The operational cost of microservices — distributed tracing, deployment coordination, network failures, schema versioning — is only justified by specific benefits: independent scaling, team autonomy, or isolated failure domains. Extract when the benefit outweighs the cost.',
],
middle:[
'<strong>A distributed monolith is the worst of both worlds.</strong> Services that share a database, deploy together, or fail together are a monolith in disguise — but with the complexity and latency of distributed systems. True microservices are independently deployable and independently scalable.',
'<strong>Domain-driven design defines service boundaries.</strong> A bounded context is the natural unit of a microservice: one domain concept, one team, one data model, one deployment. Cross-cutting concerns (auth, logging, tracing) are platform concerns — not per-service concerns.',
'<strong>Set timeouts and circuit breakers on every inter-service call.</strong> In a distributed system, any downstream service can be slow or unavailable at any time. A service that does not protect against slow downstream calls will cascade failures upstream.',
],
senior:[
'<strong>Strangler Fig: migrate incrementally, not big-bang.</strong> Wrap the monolith behind a facade/proxy. Route new features to new services. Extract existing features one bounded context at a time. The monolith shrinks gradually while the system keeps running.',
'<strong>Service template (chassis) reduces new service setup tax.</strong> A new service should start from a template that already has structured logging, metrics, tracing, health checks, CI pipeline, and Kubernetes manifests wired up. Without a template, every team reinvents this inconsistently.',
],
bestPractices:[
{type:'do',   text:'<strong>Start as a modular monolith.</strong> Extract to microservices when a module needs independent scaling, independent deployment, or independent team ownership.'},
{type:'dont', text:'<strong>Do not split by technical layer.</strong> An "API service", "logic service", "data service" split is not microservices — it is a distributed three-tier architecture with all the coupling and none of the benefits.'},
{type:'warn', text:'<strong>Distributed tracing is mandatory in microservices.</strong> Without traces, debugging a slow request across 5 services is guesswork. Add OTEL before you add the second service.'},
],
examples:[
{title:'Strangler fig routing — Nginx',lang:'nginx',code:`<span class="cmt"># New order service handles v2 routes</span>
location /api/v2/orders {
    proxy_pass http://order-service:8080;
    proxy_set_header X-Trace-Id $request_id;
}

<span class="cmt"># Old routes still served by monolith</span>
location /api/v1/orders {
    proxy_pass http://monolith:3000;
}

<span class="cmt"># Everything else → monolith until extracted</span>
location / {
    proxy_pass http://monolith:3000;
}`,note:'The proxy is the seam. v2 endpoints go to the new service; v1 remains on the monolith. Extract, verify, then retire v1. The monolith never knows it is being strangled.'},
]},

{id:'cap',name:'CAP Theorem & Consistency',desc:'Understand the fundamental trade-off between consistency and availability when networks can partition.',
insight:'CAP is not about which two properties you pick — in practice, network partitions are inevitable, so you always lose partition tolerance at your peril. The real question is: when a partition happens, do you return an error (CP) or return potentially stale data (AP)? Both are valid choices for different data types.',
levels:['junior','middle','senior'],
junior:[
'<strong>CAP: Consistency, Availability, Partition tolerance — you can only guarantee two of three simultaneously.</strong> Consistency: every read reflects the most recent write. Availability: every request receives a response. Partition tolerance: the system continues operating when network failures split nodes. In a distributed system, partitions are inevitable — P is non-negotiable.',
'<strong>The real trade-off is CP vs AP — not which two of three to pick.</strong> Since you must tolerate partitions, the choice is: during a partition, do you refuse requests to preserve consistency (CP), or serve potentially stale data to preserve availability (AP)? Both are valid — the right choice depends on the data.',
'<strong>Match consistency requirements to business requirements.</strong> Bank balance: stale data causes real harm — choose CP and refuse the read during a partition. Social media feed: stale data is barely noticeable — choose AP and serve the stale feed. Be explicit about the choice for each data type rather than picking one setting for everything.',
],
middle:[
'<strong>CP vs AP is a per-operation decision, not a per-database decision.</strong> The same database can serve CP reads (from primary) and AP reads (from replica). Choose per operation based on the business requirement — not based on which database you chose.',
'<strong>Eventual consistency means all nodes will agree — eventually.</strong> After a write to a replica, reads from another replica may return the old value for milliseconds to seconds. Design UI to not show users a "ghost" where their own update disappears on the next page load.',
'<strong>Read-your-writes consistency prevents confusing UX.</strong> After a user updates their profile photo, their next request should see the new photo — not the old one from a replica. Route their subsequent reads to the same node (sticky reads) or to the primary.',
],
senior:[
'<strong>PACELC extends CAP to the normal case.</strong> CAP only describes partition behaviour. PACELC asks: even without partition, what is the trade-off between latency and consistency? Aurora: low latency, eventual. Spanner: high latency, linearizable. Know where your system sits.',
'<strong>CRDTs eliminate conflicts by design.</strong> A Conflict-free Replicated Data Type like a G-Counter (grows-only counter) can be written to any replica and merged without conflict. Useful for counters, sets, and last-write-wins registers — not general-purpose data.',
],
bestPractices:[
{type:'do',   text:'<strong>Require strong consistency only where stale data causes harm.</strong> Bank balance: must be consistent. Social feed: eventual is fine. Be explicit about the choice.'},
{type:'dont', text:'<strong>Do not assume your ORM gives you the consistency level you need.</strong> ORMs hide the isolation level. Set it explicitly for operations that require it.'},
{type:'warn', text:'<strong>Read-your-writes bugs are invisible in single-node dev.</strong> They only appear with replicas. Test explicitly with replica lag simulation.'},
],
examples:[
{title:'Consistency choice by use case',lang:'go',code:`<span class="kw">func</span> GetBalance(ctx context.Context, accountID <span class="kw">string</span>) (int64, error) {
    <span class="cmt">// Financial data: always read from primary — strong consistency required</span>
    <span class="kw">return</span> db.Primary().QueryBalance(ctx, accountID)
}

<span class="kw">func</span> GetFeed(ctx context.Context, userID <span class="kw">string</span>) ([]Post, error) {
    <span class="cmt">// Social feed: replica read is fine — eventual consistency acceptable</span>
    <span class="kw">return</span> db.Replica().QueryFeed(ctx, userID)
}

<span class="kw">func</span> GetProfileAfterUpdate(ctx context.Context, userID <span class="kw">string</span>) (*User, error) {
    <span class="cmt">// Read-your-writes: use primary for the request immediately after a write</span>
    <span class="kw">return</span> db.Primary().QueryUser(ctx, userID)
}`,note:'The consistency requirement is business logic — encode it in the data access layer, not scattered through handlers. Primary/replica routing is a policy decision, not an afterthought.'},
]},

{id:'cqrs',name:'CQRS & Event Sourcing',desc:'Separate read and write models; store state as an immutable sequence of events.',
insight:'CQRS is justified when your read and write models are fundamentally different — when optimising one requires compromising the other. Event sourcing is justified when the history of changes is as important as the current state. Applied together without that justification, they add enormous complexity for no gain.',
levels:['junior','middle','senior'],
junior:[
'<strong>CQRS separates the write model (commands) from the read model (queries).</strong> Instead of one model that handles both reading and writing, you have two. The command side validates business rules and records state changes. The query side is optimised purely for reading — it can be a different table, view, or even a separate database.',
'<strong>Apply CQRS when your read and write requirements are in direct conflict.</strong> A write model with complex validation logic (inventory constraints, fraud checks, foreign key enforcement) is not the right shape for a read model that must return a pre-joined, denormalised dashboard payload in under 10ms. CQRS lets each model be optimal for its purpose.',
'<strong>The read model is eventually consistent with the write model.</strong> After a successful command, the read model is updated asynchronously — via projections or events. For a brief window, queries may return slightly stale data. This is a deliberate trade-off, not an implementation gap — design the UI to handle it.',
],
middle:[
'<strong>Projections transform write-side events into read-optimised views.</strong> A <code>UserOrderHistoryProjection</code> listens for <code>OrderCreated</code> and <code>OrderPaid</code> events and maintains a pre-joined, pre-sorted table of orders per user. Read queries hit this projection — not the normalised write-side tables — avoiding expensive joins on every request.',
'<strong>Commands must validate invariants on the write model before being applied.</strong> A <code>PlaceOrder</code> command must verify inventory availability, user eligibility, and order validity on the authoritative write-side data. The read model never enforces business rules — it is a derived view that could be stale.',
'<strong>Read models are cheap to rebuild — treat them as disposable projections.</strong> A read model is a materialised derivative of write-side state. If the read schema needs to change, delete the projection and rebuild it from write-side events or tables. This is a key advantage: read schema migrations are re-projections, not ALTER TABLE operations on live data.',
],
senior:[
'<strong>CQRS: separate the write model from the read model.</strong> The write model (commands) validates invariants and records domain events. The read model (queries) is a projection optimised for the UI. The same table serving both creates compromises that make neither optimal.',
'<strong>Event sourcing: events are the source of truth — state is derived.</strong> You never UPDATE an Order row. You append OrderCreated, ItemAdded, OrderPaid. Current state = replay of all events. Enables audit log, time-travel debugging, and event replay for free.',
'<strong>Snapshots avoid replaying thousands of events on every load.</strong> After 100 events, snapshot the current state. On next load, start from the snapshot and replay only events since the snapshot timestamp.',
'<strong>Event schema evolution requires upward compatibility forever.</strong> Events in the event store may be replayed months or years later. Adding fields is safe. Removing or renaming fields requires an event upcaster that transforms old events to the new schema before handing them to the handler.',
],
bestPractices:[
{type:'do',   text:'<strong>Start with CQRS without event sourcing.</strong> Separate read/write models is the valuable part. Event sourcing is an additional pattern — evaluate separately.'},
{type:'dont', text:'<strong>Do not apply event sourcing to CRUD-heavy domains.</strong> A settings page with 5 fields does not benefit from event sourcing. A financial ledger does.'},
{type:'warn', text:'<strong>Event sourcing systems are hard to operate.</strong> Schema evolution, projection rebuilds, and replay correctness are non-trivial. The operational cost is real.'},
],
examples:[
{title:'Event sourcing — rebuild state from events — Go',lang:'go',code:`<span class="kw">type</span> OrderAggregate <span class="kw">struct</span> {
    ID     <span class="kw">string</span>
    Status <span class="kw">string</span>
    Total  int64
}

<span class="kw">func</span> Rebuild(events []Event) OrderAggregate {
    <span class="kw">var</span> o OrderAggregate
    <span class="kw">for</span> _, e := range events {
        <span class="kw">switch</span> e.Type {
        <span class="kw">case</span> <span class="str">"OrderCreated"</span>:
            o.ID, o.Status = e.Data[<span class="str">"id"</span>], <span class="str">"pending"</span>
        <span class="kw">case</span> <span class="str">"OrderPaid"</span>:
            o.Status = <span class="str">"paid"</span>
            o.Total  = e.Data[<span class="str">"amount"</span>].(int64)
        <span class="kw">case</span> <span class="str">"OrderCancelled"</span>:
            o.Status = <span class="str">"cancelled"</span>
        }
    }
    <span class="kw">return</span> o
}`,note:'Current state is computed by replaying events from the beginning (or from the last snapshot). No mutable state is stored — the event log is the database. To "update" an order, append a new event.'},
]},

{id:'api-gateway-mesh',name:'API Gateway & Service Mesh',desc:'Cross-cutting concerns at the network layer — authentication, routing, rate limiting, and observability without application code.',
insight:'An API gateway and a service mesh solve different problems at different layers. The gateway handles north-south traffic (client to cluster). The mesh handles east-west traffic (service to service). They are complementary, not alternatives — most mature architectures need both.',
levels:['junior','middle','senior'],
junior:[
'<strong>An API gateway is the single entry point for all external traffic into your system.</strong> All client requests pass through the gateway before reaching any service. The gateway handles authentication, rate limiting, routing, and request transformation centrally — so services can focus on business logic instead of cross-cutting concerns.',
'<strong>The gateway decouples your external API contract from your internal service structure.</strong> Clients call <code>/api/v1/orders</code> via the gateway. The gateway routes this to the order service, an aggregator, or a legacy monolith — the caller never knows. Refactor your internals without changing the public API.',
'<strong>Authenticate once at the gateway; forward verified identity as a header.</strong> Validate the JWT at the gateway. Forward the verified user ID as a trusted header (<code>X-User-Id</code>) to downstream services. Services inside the cluster trust the gateway-injected header — no re-validation overhead per service, no JWT library in every service.',
],
middle:[
'<strong>Gateway handles north-south: auth, rate limiting, routing.</strong> Validate JWT at the gateway before it reaches any service. Apply rate limits per API key. Route /api/v2/orders to the order service. Services receive only authenticated, rate-limited requests.',
'<strong>Service mesh handles east-west: mTLS, retries, circuit breaking.</strong> Istio or Linkerd injects a sidecar proxy next to every pod. The sidecar handles TLS between services, retries on failure, and circuit breaking — without any application code changes.',
'<strong>Start with a gateway; add a mesh when cross-service concerns multiply.</strong> A single-service API needs a gateway. A 20-service mesh needs both. The service mesh operational complexity is only justified when cross-service concerns become a significant engineering overhead.',
],
senior:[
'<strong>BFF (Backend for Frontend) pattern: one gateway per client surface.</strong> A mobile BFF returns compact, mobile-optimised payloads. A web BFF returns richer data. A third-party BFF enforces strict rate limits. Each client gets a gateway tailored to its needs.',
'<strong>Traffic shifting enables canary releases at the network layer.</strong> Route 5 % of east-west traffic to a new service version via VirtualService (Istio). Monitor error rate and latency. Expand if good, roll back if not — no redeployment required.',
],
bestPractices:[
{type:'do',   text:'<strong>Validate auth at the gateway.</strong> Services inside the cluster should trust the user context headers forwarded by the gateway — no re-validation overhead per service.'},
{type:'dont', text:'<strong>Do not use the gateway for business logic.</strong> Routing, auth, rate limiting, and logging are gateway concerns. Business logic belongs in services.'},
{type:'warn', text:'<strong>A service mesh adds latency via the sidecar proxy.</strong> Envoy sidecar typically adds 1–2ms per service hop. Measure this overhead before adopting — for latency-sensitive services it may be material.'},
],
examples:[
{title:'Kong gateway plugin config — declarative',lang:'yaml',code:`services:
  - name: order-api
    url: http://order-service:8080
    routes:
      - name: orders-route
        paths: [/api/v1/orders]
    plugins:
      - name: jwt                    <span class="cmt"># validate JWT before upstream</span>
      - name: rate-limiting
        config:
          minute: 100
          policy: redis              <span class="cmt"># distributed counter</span>
      - name: request-transformer
        config:
          add:
            headers:
              - X-User-Id:$(jwt.claims.sub) <span class="cmt"># forward claim as header</span>
      - name: prometheus             <span class="cmt"># metrics — no app code needed</span>`,note:'JWT plugin validates and rejects bad tokens. The request-transformer forwards the validated user ID as a plain header — services never parse JWTs themselves. Prometheus plugin gives per-route metrics for free.'},
]}
]},

// ─────────────────────────────── 10 PERFORMANCE ──────────────────────────────
{id:'performance',icon:'⚙️',title:'Performance',skills:[
{id:'profiling',name:'Profiling & Benchmarking',desc:'Measure before you optimise — find the actual bottleneck, not the assumed one.',
insight:'Every performance optimisation that is not guided by a profile is a guess. Guesses are sometimes correct, but they consume engineering time, add complexity, and occasionally make things worse. A 10-minute profile session tells you where to spend the next 10 hours.',
levels:['junior','middle','senior'],
junior:[
'<strong>Profile first, optimise second — always.</strong> The function you think is slow is rarely the function that is slow. The profiler tells you the truth. Guessing wastes time and adds complexity to the wrong places.',
'<strong>Make performance visible before optimising it.</strong> Add timing to slow endpoints. Log duration_ms on every operation. If you cannot measure it, you cannot improve it — and you cannot tell if your optimisation helped.',
],
middle:[
'<strong>Go\'s pprof is built in — use it.</strong> <code>import _ "net/http/pprof"</code> and curl <code>/debug/pprof/profile?seconds=30</code>. The flame graph shows which functions consume the most CPU. Heap profile shows allocations. The tool costs nothing to add.',
'<strong>Benchmark with the testing package, not time.Now() subtraction.</strong> <code>func BenchmarkFoo(b *testing.B)</code> runs the function b.N times and reports ns/op. It handles warm-up, statistical noise, and compiler optimisation automatically. <code>go test -bench=. -benchmem</code>.',
'<strong>Memory allocations are often the hidden bottleneck.</strong> Excessive small allocations trigger garbage collection pauses. Profile heap allocations (<code>pprof/heap</code>) and look for functions with high allocation counts. Reuse objects with sync.Pool for hot paths.',
],
senior:[
'<strong>Continuous profiling in production finds issues that benchmarks miss.</strong> Pyroscope, Parca, or Datadog Continuous Profiler run always-on with low overhead. They find regressions as they are introduced in production — not weeks later when someone notices slow latency.',
'<strong>Load test in CI to catch performance regressions.</strong> Run k6 on every significant commit. Compare p99 latency to the baseline from main. Alert when p99 degrades by more than 10 %. Catch regressions before users do.',
],
bestPractices:[
{type:'do',   text:'<strong>Set performance budgets.</strong> p99 < 200ms. DB query < 20ms. Cache miss < 5ms. Write these as assertions in your load tests.'},
{type:'dont', text:'<strong>Do not micro-optimise hot paths without measuring allocation count.</strong> Replacing a map with a slice is meaningless if the function is called once per minute.'},
{type:'warn', text:'<strong>Benchmarks that do not prevent dead code elimination are wrong.</strong> The Go compiler may optimise away work in a benchmark. Use <code>b.ReportAllocs()</code> and store results in a package-level variable to prevent elimination.'},
],
examples:[
{title:'pprof CPU profile — Go',lang:'go',code:`<span class="cmt">// In main.go — adds /debug/pprof endpoints</span>
<span class="kw">import</span> _ <span class="str">"net/http/pprof"</span>
go http.ListenAndServe(<span class="str">":6060"</span>, nil) <span class="cmt">// non-public port</span>

<span class="cmt">// Collect 30-second CPU profile</span>
<span class="cmt">// go tool pprof http://localhost:6060/debug/pprof/profile?seconds=30</span>

<span class="cmt">// Table-driven benchmark</span>
<span class="kw">func</span> BenchmarkProcessOrder(b *testing.B) {
    order := makeTestOrder()
    b.ResetTimer()
    b.ReportAllocs()
    <span class="kw">for</span> i := 0; i < b.N; i++ {
        result = ProcessOrder(order) <span class="cmt">// store to prevent dead-code elimination</span>
    }
}
<span class="cmt">// go test -bench=BenchmarkProcessOrder -benchmem -count=5 ./...</span>`,note:'-benchmem reports allocs/op and B/op alongside ns/op. -count=5 runs the benchmark 5 times for statistical confidence. ResetTimer() excludes setup time from the measurement.'},
]},

{id:'query-performance',name:'Query Performance',desc:'Slow queries are the most common source of application latency — diagnose and fix them systematically.',
insight:'A query that takes 200ms in development takes 8 seconds in production on 50M rows. Query performance is not a constant — it is a function of data volume, index coverage, and concurrent load. Always test query plans against production-scale data.',
levels:['junior','middle','senior'],
junior:[
'<strong>Never SELECT * in production code.</strong> Fetch only the columns you need. Over-fetching wastes network bandwidth, memory, and makes it impossible for covering indexes to serve the query without a heap fetch.',
'<strong>EXPLAIN ANALYZE before declaring a query fast.</strong> The output shows whether your index is being used, what the row estimates look like, and where the actual execution time was spent. Run it on production-scale data, not dev data.',
],
middle:[
'<strong>N+1 query problem: one query to list, N queries for details.</strong> Loading 100 posts and then loading each author with a separate query = 101 queries. Fix with a JOIN, a DataLoader (GraphQL), or pre-loading in batch. N+1 queries are invisible in unit tests and obvious in production.',
'<strong>Index scans vs sequential scans: when each is correct.</strong> A sequential scan on a 1000-row table is faster than an index scan — the planner knows this. An index scan on a 1M-row table with a selective WHERE clause is dramatically faster. Trust the planner; intervene only when estimates are wildly wrong.',
'<strong>Materialised views for expensive read-only aggregations.</strong> A dashboard query that joins 5 tables and aggregates 10M rows belongs in a materialised view that refreshes periodically — not in a real-time query path. <code>REFRESH MATERIALIZED VIEW CONCURRENTLY</code>.',
],
senior:[
'<strong>pg_stat_statements is your slow query log — enable it from day one.</strong> <code>SELECT query, calls, mean_exec_time, total_exec_time FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 20</code>. This query tells you which statements are consuming the most cumulative time.',
],
bestPractices:[
{type:'do',   text:'<strong>Test queries against production-scale data in staging.</strong> A 200ms query on 10k dev rows may be a 30s query on 50M prod rows.'},
{type:'dont', text:'<strong>Do not add an index for every slow query without checking if the existing indexes cover it.</strong> First run EXPLAIN; add an index only if the planner confirms it would be used.'},
{type:'warn', text:'<strong>Long transactions cause lock waits that appear as slow queries.</strong> A query that normally takes 5ms shows as 5s because it is waiting behind a long transaction\'s lock.'},
],
examples:[
{title:'N+1 detection and fix — Go + sqlx',lang:'go',code:`<span class="cmt">// N+1: 1 query for posts + N queries for authors</span>
posts, _ := db.QueryPosts(ctx, limit)
<span class="kw">for</span> _, p := range posts {
    p.Author, _ = db.QueryUser(ctx, p.AuthorID) <span class="cmt">// called N times</span>
}

<span class="cmt">// Fixed: collect IDs, batch-fetch authors</span>
posts, _ := db.QueryPosts(ctx, limit)
authorIDs := collectAuthorIDs(posts)
authors, _ := db.QueryUsersByIDs(ctx, authorIDs) <span class="cmt">// one IN query</span>
authorMap := indexByID(authors)
<span class="kw">for</span> _, p := range posts {
    p.Author = authorMap[p.AuthorID]
}
<span class="cmt">// SQL: WHERE id = ANY($1::uuid[])</span>`,note:'The batch fix reduces 101 queries to 2. The PostgreSQL ANY($1::uuid[]) operator efficiently handles arrays of IDs — the query plan uses an index scan on the ids.'},
]},

{id:'concurrency',name:'Concurrency & Async Patterns',desc:'Goroutines, channels, sync primitives — safe concurrent code that does not leak, deadlock, or race.',
insight:'Go makes concurrency easy to write and hard to get right. A goroutine is cheap — but a leaked goroutine is a memory leak that grows indefinitely. A channel is expressive — but an unbuffered channel between goroutines that do not synchronise is a deadlock waiting to happen.',
levels:['junior','middle','senior'],
junior:[
'<strong>Every goroutine must have a defined exit condition.</strong> A goroutine that runs forever leaks memory. Pass a <code>context.Context</code> and select on <code>ctx.Done()</code>. Use <code>sync.WaitGroup</code> to wait for all goroutines before shutdown.',
'<strong>Do not communicate by sharing memory; share memory by communicating.</strong> This is the Go mantra. Pass data through channels; use mutexes only when channels are awkward. The channel makes ownership transfer explicit.',
],
middle:[
'<strong>singleflight deduplicates concurrent calls for the same key.</strong> If 500 goroutines simultaneously request the same cache key that is missing, singleflight ensures only one makes the DB call — the rest wait and share the result. Essential for cache stampede prevention.',
'<strong>errgroup manages a group of goroutines that must all succeed.</strong> <code>errgroup.WithContext</code> runs N goroutines; the first error cancels the context for all others. You do not need manual WaitGroups and channel aggregation. Standard pattern for fan-out with error propagation.',
'<strong>-race flag detects data races at test time.</strong> <code>go test -race ./...</code> adds race detector instrumentation. A data race that causes a bug once per week in production fails consistently in testing with -race. Run it in CI.',
],
senior:[
'<strong>Worker pool bounds resource consumption.</strong> Unbounded goroutine spawning (one goroutine per request) works at 100 req/s; at 100,000 req/s it creates 100,000 goroutines with concurrent DB calls. A worker pool with a bounded channel queue processes work at a controlled rate.',
],
bestPractices:[
{type:'do',   text:'<strong>Use context.Context for cancellation — always.</strong> Pass ctx to every blocking call. Honour ctx.Done() in long-running goroutines. This makes shutdown and timeout propagation automatic.'},
{type:'dont', text:'<strong>Do not close a channel from the receiver side.</strong> Only the sender should close a channel. Closing from the receiver causes a panic if the sender writes after close.'},
{type:'warn', text:'<strong>Goroutine leaks are silent memory leaks.</strong> Use goleak in tests to detect goroutines that are not cleaned up on test completion.'},
],
examples:[
{title:'Fan-out with errgroup — Go',lang:'go',code:`<span class="kw">func</span> GetDashboard(ctx context.Context, userID <span class="kw">string</span>) (*Dashboard, error) {
    g, ctx := errgroup.WithContext(ctx)

    <span class="kw">var</span> profile *Profile
    g.Go(<span class="kw">func</span>() (err error) {
        profile, err = profileSvc.Get(ctx, userID); <span class="kw">return</span>
    })

    <span class="kw">var</span> orders []Order
    g.Go(<span class="kw">func</span>() (err error) {
        orders, err = orderSvc.List(ctx, userID); <span class="kw">return</span>
    })

    <span class="kw">var</span> notifs []Notification
    g.Go(<span class="kw">func</span>() (err error) {
        notifs, err = notifSvc.List(ctx, userID); <span class="kw">return</span>
    })

    <span class="kw">if</span> err := g.Wait(); err != nil { <span class="kw">return</span> nil, err }
    <span class="kw">return</span> &Dashboard{Profile: profile, Orders: orders, Notifs: notifs}, nil
}`,note:'All three calls run concurrently. Total duration = slowest call, not sum of all. If profile takes 100ms, orders takes 200ms, and notifs takes 150ms — total is 200ms, not 450ms. First error cancels the context for the other goroutines.'},
]},

{id:'load-testing',name:'Load & Performance Testing',desc:'Validate behaviour under realistic and peak traffic before your users find the limits.',
insight:'A load test without a defined pass/fail threshold is not a test — it is data collection. The threshold is what makes it a test. Run it before every significant release. Catch regressions in CI before they reach production.',
levels:['junior','middle','senior'],
junior:[
'<strong>Load testing validates that the system behaves correctly under expected and peak traffic.</strong> A service that works for 10 concurrent users may fail for 10,000 — connection pool exhaustion, lock contention, memory leaks, and CPU saturation are invisible at low load. Load testing finds these failure modes before users do.',
'<strong>Define success criteria before running the test.</strong> "p99 latency under 500ms" and "error rate below 0.1 %" are success criteria. A load test without thresholds is data collection. With thresholds, it is a regression test — pass or fail, clear and actionable.',
'<strong>Virtual users simulate concurrent users, not requests per second.</strong> A test with 100 VUs means 100 concurrent simulated users each making requests at their own pace. RPS is an outcome of VU count and request duration — not a direct input. Model realistic user behaviour rather than hammering one endpoint at a fixed rate.',
],
middle:[
'<strong>Model real user behaviour, not random endpoint calls.</strong> A load test that hammers <code>GET /health</code> at 1000 RPS measures nothing useful. Model real workflows: login → browse → add to cart → checkout. Traffic distribution matters.',
'<strong>Define thresholds before running.</strong> p99 < 500ms. Error rate < 0.1 %. Without thresholds, the test is exploratory. With thresholds, it is regression prevention — pass or fail, clear and actionable.',
'<strong>Run from a machine outside your test environment.</strong> A k6 test from localhost measures network loopback. A k6 test from a cloud VM in the same region measures realistic network latency.',
],
senior:[
'<strong>Chaos engineering validates failure assumptions.</strong> You assume your service degrades gracefully when Redis is unavailable. Chaos engineering proves it by killing Redis in a controlled environment. The assumption is often wrong in interesting ways.',
'<strong>Integrate load tests into the deployment pipeline.</strong> Run a 5-minute load test after every deploy to staging. Compare p99 to the previous baseline. If p99 regresses by > 10 %, block the promotion to production. Automatic regression detection beats manual post-deploy testing.',
],
bestPractices:[
{type:'do',   text:'<strong>Always ramp up load gradually.</strong> A sudden spike from 0 to 1000 RPS is not realistic traffic — and it masks the steady-state behaviour you actually care about.'},
{type:'dont', text:'<strong>Do not load test against production.</strong> Use a production-mirrored staging environment. Load tests cause real load — they will degrade production if you are not careful.'},
{type:'warn', text:'<strong>Load tests consume your error budget.</strong> A load test that generates 5xx errors counts against your SLO. Run against staging, not production.'},
],
examples:[
{title:'k6 load test with thresholds — JavaScript',lang:'js',code:`<span class="kw">import</span> http <span class="kw">from</span> <span class="str">'k6/http'</span>;
<span class="kw">import</span> { check, sleep } <span class="kw">from</span> <span class="str">'k6'</span>;

<span class="kw">export const</span> options = {
  stages: [
    { duration: <span class="str">'2m'</span>, target: 100 }, <span class="cmt">// ramp up</span>
    { duration: <span class="str">'5m'</span>, target: 100 }, <span class="cmt">// sustain</span>
    { duration: <span class="str">'1m'</span>, target: 0   }, <span class="cmt">// ramp down</span>
  ],
  thresholds: {
    http_req_duration: [<span class="str">'p(99)<500'</span>],  <span class="cmt">// p99 < 500ms</span>
    http_req_failed:   [<span class="str">'rate<0.001'</span>], <span class="cmt">// error rate < 0.1%</span>
  },
};

<span class="kw">export default function</span>() {
  <span class="kw">const</span> res = http.get(<span class="str">'https://staging.example.com/api/v1/orders'</span>, {
    headers: { <span class="str">'Authorization'</span>: <span class="str">\`Bearer \${__ENV.TOKEN}\`</span> },
  });
  check(res, { <span class="str">'status 200'</span>: (r) => r.status === 200 });
  sleep(1);
}`,note:'thresholds make k6 exit with code 1 if violated — CI treats it as a build failure. stages define the load profile. TOKEN from environment keeps credentials out of the script.'},
]}
]},

// ─────────────────────────────── 11 TESTING ──────────────────────────────────
{id:'testing',icon:'🧪',title:'Testing',skills:[
{id:'unit-integration',name:'Unit & Integration Testing',desc:'Unit tests verify logic in isolation; integration tests verify behaviour with real dependencies.',
insight:'The purpose of tests is not coverage — it is confidence. A test suite with 95 % coverage that never catches bugs is not giving you confidence; it is giving you false confidence. Tests that accurately reflect user behaviour and catch regressions are the goal.',
levels:['junior','middle','senior'],
junior:[
'<strong>Tests must be deterministic — same input, same output, always.</strong> A test that sometimes passes is worse than no test: it teaches you to ignore failures. Eliminate time.Now(), rand, and network calls from unit tests. Inject them as dependencies.',
'<strong>Test the behaviour, not the implementation.</strong> Test that <code>CreateOrder</code> returns a 201 with the correct body — not that it called <code>db.Insert</code> exactly once. Tests coupled to implementation break when you refactor without changing behaviour.',
],
middle:[
'<strong>Testcontainers provides real dependencies in tests.</strong> Spin up a real Postgres, Redis, or Kafka container for the duration of the test — no mocks, no surprises. The test is testing what the application actually does against real infrastructure.',
'<strong>Table-driven tests in Go express multiple cases concisely.</strong> One test function, a slice of <code>{name, input, expected}</code> structs, one for-loop. Adding a new case is adding one struct — no new test function, no duplication.',
'<strong>Test error paths as diligently as the happy path.</strong> The happy path is tested by developers. The error paths are exercised by users. A payment failure that crashes the server instead of returning 402 is a tested-but-untested path.',
],
senior:[
'<strong>Contract tests prevent microservice integration failures.</strong> Pact consumer tests define what the consumer expects. Pact provider tests verify the provider delivers it. Breaking changes are caught in CI — before any service is deployed to staging.',
'<strong>Mutation testing evaluates test suite quality, not coverage.</strong> A mutation testing tool (go-mutesting) introduces artificial bugs (changing <code>></code> to <code>>=</code>, removing a condition). If your tests do not catch the mutation, the test is not testing that behaviour. Coverage misses this entirely.',
],
bestPractices:[
{type:'do',   text:'<strong>Run tests with -race in CI.</strong> Race conditions are silent in most runs. The race detector makes them explicit. One caught race saves hours of production debugging.'},
{type:'dont', text:'<strong>Do not mock the database in integration tests.</strong> A mock DB passes tests that fail against the real DB. Use Testcontainers for real integration confidence.'},
{type:'warn', text:'<strong>Flaky tests are bugs — treat them as such.</strong> A test that fails intermittently is either testing timing, leaking state between tests, or hiding a real concurrency bug. Fix or delete it.'},
],
examples:[
{title:'Table-driven test + Testcontainers — Go',lang:'go',code:`<span class="kw">func</span> TestCreateOrder(t *testing.T) {
    db := testdb.Setup(t) <span class="cmt">// spins up Postgres, runs migrations, cleans up</span>
    repo := NewOrderRepository(db)
    tests := []<span class="kw">struct</span>{
        name    <span class="kw">string</span>
        input   CreateOrderInput
        wantErr <span class="kw">bool</span>
    }{
        {<span class="str">"valid order"</span>,   CreateOrderInput{UserID: <span class="str">"u1"</span>, Total: 1000}, false},
        {<span class="str">"zero total"</span>,    CreateOrderInput{UserID: <span class="str">"u1"</span>, Total: 0},    true},
        {<span class="str">"missing user"</span>,  CreateOrderInput{UserID: <span class="str">""</span>,   Total: 1000}, true},
    }
    <span class="kw">for</span> _, tt := range tests {
        t.Run(tt.name, <span class="kw">func</span>(t *testing.T) {
            _, err := repo.Create(context.Background(), tt.input)
            <span class="kw">if</span> tt.wantErr { require.Error(t, err) } <span class="kw">else</span> { require.NoError(t, err) }
        })
    }
}`,note:'testdb.Setup(t) uses Testcontainers under the hood — a real Postgres instance for the test, cleaned up via t.Cleanup(). Each subtest is isolated. Adding a new case is one struct literal.'},
]},

{id:'contract-testing',name:'Contract Testing',desc:'Verify API consumers and providers agree on the same interface — catch breaking changes before deployment.',
insight:'Contract testing answers the question integration tests cannot: "if I change this endpoint, which consumers break?" Integration tests catch that a specific consumer breaks. Contract tests catch that any consumer might break — without needing to run them all together.',
levels:['junior','middle','senior'],
junior:[
'<strong>A contract defines exactly what a consumer expects from a provider.</strong> The consumer documents: "I call <code>GET /users/42</code> and expect a JSON body with <code>id</code>, <code>name</code>, and <code>email</code> fields." This expectation is the contract. The provider is then verified against it — independently, in CI, without both services running together.',
'<strong>Contract tests catch API breaking changes before deployment.</strong> When a provider renames a field, changes a type, or removes a field, the contract test fails in CI before the breaking change reaches any environment. No shared staging environment needed — each side runs its own tests.',
'<strong>Contract tests complement integration tests — they do not replace them.</strong> Contracts verify the interface shape: "does this endpoint return this field?" Integration tests verify business behaviour: "does placing an order with a zero total return 422?" You need both — a contract can pass while the logic is wrong.',
],
middle:[
'<strong>Consumer-driven contracts: the consumer defines what it needs.</strong> The consumer writes the expected request/response in a Pact file. The provider runs the Pact file against its actual implementation. The consumer\'s expectation is the source of truth.',
'<strong>Pact Broker is the central coordination point.</strong> Consumers publish pacts after their tests. Providers verify pacts before deploying. <code>can-i-deploy</code> checks whether a service can safely deploy given the current pact compatibility matrix.',
'<strong>Contract tests are faster and more reliable than E2E tests for API compatibility.</strong> E2E tests for API compatibility require both services to be running simultaneously. Contract tests run independently and in CI — no shared environment needed.',
],
senior:[
'<strong>Message pacts for event-driven systems.</strong> Pact supports message pacts for Kafka and queue messages — not just HTTP. The producer verifies it emits events matching the consumer\'s schema. Schema Registry provides similar guarantees with Avro/Protobuf.',
'<strong>OpenAPI as a contract.</strong> The OpenAPI spec can be the contract. Schemathesis generates and runs test cases against the provider automatically. oasdiff detects breaking changes between versions. Both approaches are complementary to Pact.',
],
bestPractices:[
{type:'do',   text:'<strong>Publish pacts from consumer CI and verify in provider CI.</strong> The can-i-deploy check makes contract compatibility a deployment gate — not an afterthought.'},
{type:'dont', text:'<strong>Do not maintain contract tests manually.</strong> Contract tests generated from real consumer code are more reliable than hand-written expectations.'},
{type:'warn', text:'<strong>Contract tests do not replace integration tests.</strong> Contracts verify the interface. Integration tests verify the behaviour. You need both.'},
],
examples:[
{title:'Pact provider verification — Go',lang:'go',code:`<span class="kw">func</span> TestOrderAPIProviderPact(t *testing.T) {
    verifier := pact.HTTPVerifier{}
    err := verifier.VerifyProvider(t, pact.VerifyRequest{
        ProviderBaseURL:            <span class="str">"http://localhost:8080"</span>,
        Provider:                   <span class="str">"order-api"</span>,
        BrokerURL:                  <span class="str">"https://pact-broker.internal"</span>,
        PublishVerificationResults: true,
        ProviderVersion:            os.Getenv(<span class="str">"GIT_SHA"</span>),
        StateHandlers: pact.StateHandlers{
            <span class="str">"order 42 exists"</span>: <span class="kw">func</span>(setup <span class="kw">bool</span>, state pact.ProviderState) error {
                <span class="kw">if</span> setup { return testdb.SeedOrder(<span class="str">"42"</span>) }
                <span class="kw">return</span> testdb.CleanOrder(<span class="str">"42"</span>)
            },
        },
    })
    require.NoError(t, err)
}`,note:'StateHandlers set up the data the consumer\'s pact assumes. VerifyProvider replays each consumer interaction against the running server. Publishing results lets the Pact Broker track compatibility over time.'},
]},

{id:'tdd',name:'TDD & BDD',desc:'Test-Driven Development and Behaviour-Driven Development — design through tests, document through examples.',
insight:'TDD is a design technique, not a testing technique. The real benefit is not the tests — it is that writing tests first forces you to design for testability, which produces better-factored, more decoupled code. The tests are a by-product.',
levels:['junior','middle','senior'],
junior:[
'<strong>Write the test before the code — always, even for simple functions.</strong> A test written before implementation forces you to think about the API from the caller\'s perspective before the implementation locks it in. This single habit produces more usable, more testable, more decoupled code than any refactoring discipline applied afterward.',
'<strong>Red-green-refactor: write a failing test, make it pass, then clean it up.</strong> Red: write a test that fails (it compiles but the assertion fails — not a compile error). Green: write the minimum code to make it pass — no more than necessary. Refactor: improve structure without breaking the test. Never skip the refactor step; that is where design quality is built.',
'<strong>If the test is hard to write, the design is giving you feedback.</strong> A test that requires 20 lines of setup with 5 mock objects is testing a unit with too many dependencies. The difficulty is not a testing problem — it is a design problem. Simplify the production code until the test is easy to write.',
],
middle:[
'<strong>Red-green-refactor is a loop, not a phase.</strong> Write a failing test (red). Write the minimum code to pass it (green). Refactor for quality without breaking the test (refactor). Repeat. Do not accumulate technical debt during the green phase — refactor immediately.',
'<strong>If the test is hard to write, the design is probably wrong.</strong> A test that requires 20 lines of setup is testing a unit with too many dependencies. The test is giving you design feedback. Simplify the design, not the test.',
'<strong>BDD scenarios are acceptance criteria in code.</strong> <code>Given an authenticated user / When they place an order / Then they receive an order confirmation</code>. Written before implementation, they align engineering and product on what "done" means.',
],
senior:[
'<strong>Outside-in TDD: start from the acceptance test, work inward.</strong> Write a failing acceptance test (red). Drive unit tests downward. Each unit test is failing when you start writing the unit. Build from the outside in — you build the right thing (acceptance test) and build it right (unit tests).',
],
bestPractices:[
{type:'do',   text:'<strong>Write the test first, even for a simple function.</strong> The act of writing the test first reveals the API design before the implementation locks it in.'},
{type:'dont', text:'<strong>Do not write tests after the fact to hit a coverage number.</strong> Tests written after implementation test implementation details, not behaviour.'},
{type:'warn', text:'<strong>100 % TDD everywhere is not the goal.</strong> Apply TDD to complex business logic. Simple data transformations, CLI utilities, and glue code benefit less. Pick your spots.'},
],
examples:[
{title:'Red-green-refactor — Go',lang:'go',code:`<span class="cmt">// 1. RED: write the failing test first</span>
<span class="kw">func</span> TestApplyVIPDiscount(t *testing.T) {
    order := Order{Total: 10000, UserTier: <span class="str">"vip"</span>}
    require.Equal(t, int64(9000), order.TotalWithDiscount())
}
<span class="cmt">// → compile error: TotalWithDiscount undefined</span>

<span class="cmt">// 2. GREEN: minimum code to pass</span>
<span class="kw">func</span> (o Order) TotalWithDiscount() int64 {
    <span class="kw">if</span> o.UserTier == <span class="str">"vip"</span> { <span class="kw">return</span> o.Total * 9 / 10 }
    <span class="kw">return</span> o.Total
}

<span class="cmt">// 3. REFACTOR: extract discount strategy, handle all tiers</span>
<span class="kw">func</span> (o Order) TotalWithDiscount() int64 {
    discount := discountFor(o.UserTier) <span class="cmt">// extracted, testable</span>
    <span class="kw">return</span> int64(float64(o.Total) * (1 - discount))
}`,note:'The test was written against the public API (TotalWithDiscount), not the implementation (how discount is calculated). The refactor changes the implementation — the test stays green without modification.'},
]}
]},

// ─────────────────────────────── 12 NETWORKING ───────────────────────────────
{id:'networking',icon:'🌐',title:'Networking',skills:[
{id:'http',name:'HTTP/HTTPS & HTTP/2',desc:'The protocol under every API — methods, headers, caching semantics, and the multiplexing model of HTTP/2.',
insight:'HTTP is a text-based request-response protocol with a surprisingly complex caching model. Most backend engineers know the basics but not the nuances: the difference between 301 and 308, what Vary actually does, or why HTTP/2 multiplexing eliminates the need for connection pools. These nuances matter in production.',
levels:['junior','middle','senior'],
junior:[
'<strong>HTTP request = method + URL + headers + optional body.</strong> GET has no body. POST/PUT/PATCH carry a body. The Content-Type header tells the receiver how to parse the body. Accept tells the server what format the client wants back.',
'<strong>HTTPS = HTTP + TLS.</strong> The TLS handshake happens before the first HTTP byte is sent. The server presents a certificate; the client verifies it against trusted CAs. All subsequent HTTP traffic is encrypted and authenticated — eavesdroppers see only ciphertext.',
],
middle:[
'<strong>HTTP/2 multiplexes multiple requests over one TCP connection.</strong> HTTP/1.1 requires one connection per concurrent request (or connection pooling). HTTP/2 sends all requests over one connection as independent streams — no head-of-line blocking at the HTTP layer.',
'<strong>301 is permanent and cacheable; 302 is temporary and not.</strong> 301: the browser caches the redirect forever — the old URL is gone. 302: the browser re-checks every time. 307/308 preserve the HTTP method; 301/302 may change POST to GET. Know which to use for which scenario.',
'<strong>Conditional requests avoid re-transferring unchanged content.</strong> Server sends <code>ETag: "abc123"</code>. Client sends <code>If-None-Match: "abc123"</code> on the next request. Server returns 304 Not Modified with no body — saves bandwidth and latency.',
],
senior:[
'<strong>HTTP/3 uses QUIC (UDP) to eliminate TCP head-of-line blocking.</strong> HTTP/2 over TCP: one lost packet stalls all streams until retransmitted. HTTP/3 over QUIC: a lost packet only stalls the one affected stream — other streams continue. Significant improvement for lossy mobile networks.',
'<strong>Design HTTP clients with a timeout hierarchy.</strong> Connection timeout (1–2s). TLS handshake timeout (2–5s). Request timeout (10–30s). Read/write timeout (per-operation). A missing timeout at any layer can cause goroutine leaks.',
],
bestPractices:[
{type:'do',   text:'<strong>Set request timeouts on every HTTP client call.</strong> A downstream API that hangs will hold your goroutine open indefinitely without a timeout.'},
{type:'dont', text:'<strong>Never retry non-idempotent requests automatically.</strong> Retrying POST /payments on failure may charge twice. Only retry GET, PUT, and DELETE — or verify idempotency keys first.'},
{type:'warn', text:'<strong>HTTP/2 requires TLS in practice.</strong> Most browsers only implement HTTP/2 over TLS. Your load balancer handles TLS termination and speaks HTTP/2 to clients.'},
],
examples:[
{title:'HTTP client with timeouts — Go',lang:'go',code:`client := &http.Client{
    Timeout: 10 * time.Second, <span class="cmt">// total request timeout</span>
    Transport: &http.Transport{
        DialContext: (&net.Dialer{
            Timeout:   2 * time.Second, <span class="cmt">// connection timeout</span>
            KeepAlive: 30 * time.Second,
        }).DialContext,
        TLSHandshakeTimeout:   5 * time.Second,
        ResponseHeaderTimeout: 5 * time.Second,
        MaxIdleConns:          100,
        MaxIdleConnsPerHost:   10,
        IdleConnTimeout:       90 * time.Second,
    },
}`,note:'Without these timeouts, a hanging server holds your goroutine open until the server-side connection times out — which may never happen. Each timeout covers a different phase of the request lifecycle.'},
]},

{id:'tls',name:'TLS & Certificates',desc:'Encrypted transport and certificate lifecycle — the foundation of HTTPS and service-to-service mTLS.',
insight:'TLS is correctly configured when you no longer think about it — auto-renewal, sensible cipher suites, and HSTS are set once and forgotten. The failure mode is expiry: a certificate that expires takes down your service with an alert that reads "SSL_ERROR_EXPIRED_CERT_ALERT". Set up auto-renewal from the start.',
levels:['junior','middle','senior'],
junior:[
'<strong>HTTPS everywhere — no exceptions.</strong> Redirect HTTP to HTTPS at the load balancer. Set HSTS so browsers enforce HTTPS themselves after the first visit. A single HTTP endpoint leaks session cookies on any network without HTTPS.',
'<strong>Certificate expiry is a silent time bomb.</strong> Set a calendar reminder 30 days before expiry, or — better — use cert-manager (Kubernetes) or certbot (standalone) for automated renewal. Expired certificates cause complete outages.',
],
middle:[
'<strong>Disable TLS 1.0 and 1.1 — they have known vulnerabilities.</strong> TLS 1.2 minimum; TLS 1.3 preferred. Configure your Nginx or load balancer with a modern cipher suite list. Test with ssllabs.com — target A+.',
'<strong>HSTS with preload prevents downgrade attacks permanently.</strong> <code>Strict-Transport-Security: max-age=63072000; includeSubDomains; preload</code>. Submit your domain to the HSTS preload list — browsers will enforce HTTPS before the first connection, even on first visit.',
'<strong>cert-manager automates certificate lifecycle in Kubernetes.</strong> ClusterIssuer with Let\'s Encrypt. cert-manager watches certificate resources, renews 30 days before expiry, and rotates the Kubernetes Secret. Zero manual work after initial setup.',
],
senior:[
'<strong>mTLS for service-to-service: both sides present certificates.</strong> The client presents a certificate; the server verifies it against its CA. No tokens, no API keys — the certificate IS the identity. Use cert-manager with a private CA (Vault PKI, cert-manager CA issuer) for internal service certificates.',
'<strong>Short-lived certificates make revocation irrelevant.</strong> A certificate that expires in 24 hours does not need to be revoked — it expires before an attacker can use it. Issue short-lived certs from an automated CA (SPIFFE/SPIRE) for internal services.',
],
bestPractices:[
{type:'do',   text:'<strong>Automate certificate renewal.</strong> Manual renewal fails when the person who last renewed it is on holiday. cert-manager or AWS ACM handle this permanently.'},
{type:'dont', text:'<strong>Do not pin certificates in mobile apps unless you have a reliable update mechanism.</strong> A pinned cert that expires or rotates will break the app for all users who have not updated.'},
{type:'warn', text:'<strong>TLS 1.3 session resumption reduces handshake overhead.</strong> Enable session tickets or session ID caching — especially important for high-connection-rate APIs.'},
],
examples:[
{title:'cert-manager Certificate — Kubernetes',lang:'yaml',code:`apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: order-api-tls
  namespace: production
spec:
  secretName: order-api-tls-secret
  duration: 2160h     <span class="cmt"># 90 days</span>
  renewBefore: 720h   <span class="cmt"># renew 30 days before expiry</span>
  dnsNames:
    - api.example.com
  issuerRef:
    name: letsencrypt-prod
    kind: ClusterIssuer
<span class="cmt">---</span>
<span class="cmt"># Ingress references the secret automatically</span>
<span class="cmt"># tls: [{ secretName: order-api-tls-secret, hosts: [api.example.com] }]</span>`,note:'cert-manager watches the Certificate resource, requests the cert from Let\'s Encrypt, stores it in the named Secret, and renews it automatically 30 days before expiry. Zero manual intervention after this is applied.'},
]},

{id:'dns',name:'DNS & Service Discovery',desc:'Name resolution for both the internet and internal service-to-service communication.',
insight:'DNS is the most critical infrastructure you do not control. Your application depends on DNS for every external API call, database connection, and service-to-service call. When DNS fails, everything fails — often in ways that look like application bugs. Design your services to tolerate DNS failures gracefully.',
levels:['junior','middle','senior'],
junior:[
'<strong>DNS TTL is a cache duration, not a guaranteed propagation time.</strong> A record with TTL=60 is cached by resolvers for up to 60 seconds. Changing a DNS record does not instantly affect clients — plan for the TTL window when cutting over services.',
'<strong>Debug DNS with dig, not ping.</strong> <code>dig A api.example.com @8.8.8.8</code> queries a specific resolver for a specific record type. ping uses the OS resolver and does not show record types, TTLs, or authoritative nameservers.',
],
middle:[
'<strong>Low TTL enables fast DNS-based failover.</strong> TTL=60 means clients refresh the record every 60 seconds. On failure, you update the DNS record and within 60 seconds most clients are routing to the new destination. High TTL (3600+) means 1-hour failover time.',
'<strong>Kubernetes DNS: every Service is a DNS name.</strong> <code>service.namespace.svc.cluster.local</code>. Within a cluster, services discover each other via DNS — no hardcoded IPs, no service registries. Change the Service selector and DNS resolution picks up the new pods.',
'<strong>External-dns automates DNS record management.</strong> Annotate your Kubernetes Ingress or Service; external-dns creates and updates the DNS record in Route53 or Cloudflare automatically. No manual DNS management for new services.',
],
senior:[
'<strong>DNS is not a load balancer.</strong> Multiple A records provide multiple IPs, but DNS does not monitor health. A client resolves an IP, caches it for the TTL, and uses it — even if the server at that IP is down. Use an actual load balancer for health-aware traffic distribution.',
],
bestPractices:[
{type:'do',   text:'<strong>Set low TTLs before planned DNS changes.</strong> 24 hours before cutting over, reduce TTL to 60s. After the cutover, raise it back to 3600s.'},
{type:'dont', text:'<strong>Do not hardcode IP addresses in application config.</strong> IPs change; DNS names do not (or change by design). Always use DNS names.'},
{type:'warn', text:'<strong>DNS resolution failures are not retried by default.</strong> Go\'s net.Dial does not retry on NXDOMAIN. Use a resilient DNS client or implement retry logic for temporary DNS failures.'},
],
examples:[
{title:'DNS health check + Route53 failover — Terraform',lang:'hcl',code:`resource "aws_route53_health_check" "primary" {
  fqdn              = "api-us-east.example.com"
  port              = 443
  type              = "HTTPS"
  resource_path     = "/health"
  failure_threshold = 3
  request_interval  = 10
}

resource "aws_route53_record" "primary" {
  zone_id        = var.zone_id
  name           = "api.example.com"
  type           = "A"
  set_identifier = "primary"
  failover_routing_policy { type = "PRIMARY" }
  health_check_id = aws_route53_health_check.primary.id
  alias { name = aws_lb.primary.dns_name, ... }
}`,note:'Route53 polls /health every 10 seconds. After 3 consecutive failures (30 seconds), it stops routing to the primary and activates the secondary failover record. TTL is ignored for alias records during failover.'},
]},

{id:'load-balancing',name:'Load Balancing',desc:'Distribute traffic across instances for horizontal scale, redundancy, and graceful deployments.',
insight:'A load balancer is not just about distributing traffic — it is the control plane for your deployment strategy. Blue-green, canary, rolling updates, and traffic shifting all happen at the load balancer layer. Understanding how it works unlocks zero-downtime deployments.',
levels:['junior','middle','senior'],
junior:[
'<strong>Round-robin works when all requests have similar cost.</strong> Requests that vary widely in duration (1ms vs 5s) cause hot servers with round-robin. Least-connections routes new requests to the server with fewest active connections — better for variable-duration work.',
'<strong>Health checks remove failed instances from rotation.</strong> Configure your load balancer to check <code>/health</code> every 10 seconds. After 3 consecutive failures, remove the instance from rotation. After 3 consecutive successes, add it back. Never route traffic to an unhealthy instance.',
],
middle:[
'<strong>Connection draining prevents in-flight requests from being dropped.</strong> When scaling in or deploying, the load balancer stops sending new requests to the instance being removed, but waits for in-flight requests to complete (up to a configurable timeout). Without draining, in-flight requests get a TCP reset.',
'<strong>Sticky sessions trade scalability for session affinity.</strong> Route a user to the same backend for every request. Required when session state is in-process and not externalised to Redis. Breaks horizontal scaling — avoid by making services stateless.',
],
senior:[
'<strong>Canary deployment via weighted target groups.</strong> Route 5 % of traffic to the new version. Monitor error rate and latency. Expand to 20 %, 50 %, 100 % if metrics are healthy. Roll back in seconds by setting the new version weight to 0. No redeployment required for rollback.',
'<strong>Global load balancing routes to the nearest healthy region.</strong> AWS Route53 latency routing + health checks. Users in Asia route to the Asia-Pacific region; users in Europe route to the EU region. Failover to another region if the primary is unhealthy.',
],
bestPractices:[
{type:'do',   text:'<strong>Always configure connection draining.</strong> 30 seconds is a sensible default. Long-running WebSocket connections may need more.'},
{type:'dont', text:'<strong>Do not rely on the load balancer for session affinity in a scalable service.</strong> Externalise session state to Redis. Sticky sessions are a ceiling.'},
{type:'warn', text:'<strong>Health check path must reflect actual readiness.</strong> A /health endpoint that always returns 200 — even when the database is disconnected — routes traffic to broken backends. Check all dependencies.'},
],
examples:[
{title:'ALB weighted canary — Terraform',lang:'hcl',code:`resource "aws_lb_listener_rule" "canary" {
  listener_arn = aws_lb_listener.https.arn
  priority     = 100
  action {
    type = "forward"
    forward {
      target_group {
        arn    = aws_lb_target_group.stable.arn
        weight = 95  <span class="cmt"># 95% of traffic</span>
      }
      target_group {
        arn    = aws_lb_target_group.canary.arn
        weight = 5   <span class="cmt"># 5% canary</span>
      }
      stickiness {
        enabled  = true
        duration = 1  <span class="cmt"># 1-second stickiness for consistent canary measurement</span>
      }
    }
  }
  condition { path_pattern { values = ["/*"] } }
}`,note:'weight=5 routes 5 % to canary. Change to weight=0 to roll back instantly — no redeployment. Monitor canary error rate and p99 before increasing weight. stickiness ensures a user stays on the same version for their session.'},
]}
]}
]
