## Framing
- The core abstraction is a "path finder with predicates".
- The API should not hardcode filters, but instead map user parameters to predicate functions.
- The FE only needs to visualize the results. Complexity stays on the BE.

## Key Considerations
- **Extensibility**: I want to avoid switch statements or hardcoded filter combinations. A predicate registry, where filters can be dynamically composed will help with that.

- **Performance**: Even though the dataset is small, the algorithm should handle growth gracefully. DFS is simple, but will require guardrails: depth limit, early stop at sinks, and visited set cycle prevention.

- **Simplicity vs. Scale**: I need to balance writing minimal code (since this is an assignment) with demonstrating production engineering standards (types, modular design, testability).

| Option | Pros | Cons |
|--------|------|------|
| **DFS for path finding** | Easy to implement and control | Exponential in worst case, though manageable for small graphs |
| **BFS or Dijkstra** | Could model shortest paths | Doesn't fit the case (not weighted) |
| **Graph DB (e.g., Neo4j)** | Scalable for future | Overkill for exercise |
| **Filtering during traversal** | Efficient (early reject) | Complexity |
| **Filtering post traversal** | Simple | Might lead to redundant exploration |

I will go with **DFS with post filtering** for clarity, plus early-stop optimization for sink nodes.

## Implementation Flow
### Step 1: Schema & Loader
- Parse the JSON once into a typed graph object.
- Normalize `to` into an array (since input varies).
- Build both adjacency and reverse adjacency maps for future flexibility.

### Step 2: Predicate Registry
- Implemented each filter as a reusable predicate function.
- Registered them in a map, e.g. `{ startPublic, endSink, hasVulnerability }`.
- Request parameters are matched dynamically to predicate names.

### Step 3: Traversal & Filtering
- DFS traversal from all nodes or filtered sources.
- Accumulate paths up to `maxDepth`.
- Apply the conjunction of enabled predicates.
- Reduce matching paths into a distinct subgraph (nodes + edges).

### Step 4: API Layer
- `/routes` endpoint with query params.
- Validation via Zod.
- Response structure includes both `paths` and the minimized graph to simplify the FE rendering.

### Step 5: Frontend
- React app with simple checkbox filters and a graph visualization.
- Colored nodes based on kind and vulnerability.
- Display node tooltips (metadata and vulnerability details).


## Scaling Beyond the Assignment
If the system evolved into a real product:
- Introduce a graph database.
- Handle graph source versioning.
- Separate ingestion and traversal.
- Cache subgraphs by filter combination.
- Parallelize traversal by node partitions.
- Add async processing and pagination for large results.
- Auth.
- Schema validation (zod).
- E2E testing.
- Proper error handling.
- UI library + better graph rendering.
- More controlled typing.