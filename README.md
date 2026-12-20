# Smart Tourist Safety System

A modular **TypeScript / pnpm monorepo** organized into separate `artifacts/`, `lib/`, and `scripts/` workspaces for building and managing the Smart Tourist Safety application stack.

---

## Workspace Structure

```text
├── artifacts/
│   ├── api-server/       # Backend API service
│   ├── tourist-safety/   # Main tourist safety application
│   └── mockup-sandbox/   # UI mockup & prototyping sandbox
├── lib/                  # Shared libraries across workspaces
├── scripts/              # Utility and automation scripts
├── package.json          # Root workspace scripts (typecheck & build)
├── pnpm-workspace.yaml   # pnpm monorepo workspace configuration
└── tsconfig.base.json    # Shared TypeScript compiler settings
```

---

## Tech Stack

- **Language:** TypeScript (`~5.9.3`)
- **Package Manager:** pnpm workspaces
- **Formatting:** Prettier

---

## Getting Started

> Note: This repository uses **pnpm** workspaces.

```bash
# Install workspace dependencies
pnpm install

# Run TypeScript checks across shared libs, artifacts, and scripts
pnpm run typecheck

# Typecheck and build all packages
pnpm run build
```

---

## Real-World Applications

- Centralized API and frontend architecture for tourist safety assistance, monitoring, and rapid prototyping.
- Clean monorepo separation enabling shared TypeScript types and utilities across client and server packages.
