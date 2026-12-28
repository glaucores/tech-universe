# Tech Universe 🌌

**A browser-based interactive playground to explore, learn and experiment with technology.**

Tech Universe is an early-stage personal portfolio project. The long-term vision is a 3D digital environment where people can enter virtual laboratories, understand how software works, experiment with data, and eventually build safe automations for real-world operational scenarios.

## Current MVP

- A navigable 3D hub built with React Three Fiber.
- Three portal concepts: Database, Automation and Incident labs.
- A working Database Lab with a local, read-only SQL playground.
- A small fictional incident dataset. No production systems or external databases are connected.
- Responsive interface designed for desktop and smaller screens.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

To create a production build:

```bash
npm run build
npm run preview
```

## Technology

- React + TypeScript
- Vite
- Three.js + React Three Fiber + Drei
- Lucide icons

## Safety by design

The SQL playground is a **local simulation**, not a database client. It operates only on fictional data bundled with the frontend. It accepts a limited SELECT-style query experience and blocks data-changing statements. Never put production credentials, customer data, or secrets in this repository.

Before introducing public automation execution, server-side code execution, or real integrations, the project must add authentication, explicit authorization, isolation, validation, rate limiting, audit logs, and a threat model.

## Roadmap

1. **Foundation** — 3D hub, navigation and Database Lab. *(in progress)*
2. **Learning experience** — guided SQL challenges and visual explanations.
3. **Automation Lab** — visual workflow builder using simulated events.
4. **Incident Lab** — incident lifecycle simulations and response playbooks.
5. **Accounts and collaboration** — only after defining the security and privacy model.

## Project principles

- Browser-first experience.
- Learn by experimenting.
- Safe simulations before real integrations.
- Small, testable milestones.
- Clear documentation and transparent permissions.

---

Built step by step by Glauco with AI-assisted development.