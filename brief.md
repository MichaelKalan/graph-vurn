## Framing
- The core abstraction is a "path finder with predicates".
- The API should not hardcode filters, but instead map user parameters to predicate functions.
- The FE only needs to visualize the results. Complexity stays on the BE.

## Key Considerations
- **Extensibility**: I want to avoid switch statements or hardcoded filter combinations. A filter registry, where filters can be dynamically composed will help with that. 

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

## Analysis
- **Extensibility**: Implemented a filters registry that pulls filters and their predicates as objects from a designated directory. The middleware is not aware of the available filters allowing for flexibility.

- **Performance**: The queries and the searches are performant, distinguishing between node types at construction and handling adjacency too.

- **Simplicity vs. Scale**: Simplicity was achieved while keeping potential scale in mind.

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