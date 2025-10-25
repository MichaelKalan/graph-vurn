# Service Graph Visualizer

A tool to visualize and filter service dependency graphs with vulnerability detection.

## Setup

```bash
# Install dependencies
pnpm install

# Run both backend and frontend in development mode
pnpm dev

# Or run separately
pnpm dev:backend  # Runs on http://localhost:3000
pnpm dev:frontend # Runs on http://localhost:5173
```

## Project Structure

```
├── packages/
│   ├── backend/          # Express API server
│   └── frontend/         # React visualization UI
```

## API

- `GET /api/routes` - Get filtered paths through the service graph
  - Query params: `startPublic`, `hasVulnerability`, `endSink` (boolean)

## Development

Built with:
- pnpm workspaces
- TypeScript
- Express (backend)
- React + React Flow (frontend)

