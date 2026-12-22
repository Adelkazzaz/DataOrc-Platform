# DataOrc Platform

DataOrc is a work in progress. The current frontend is a React and Vite climate dashboard that uses local demo data. It does not fetch live climate or energy sources. The Rust backend is a separate small Ntex example with a greeting endpoint; the dashboard does not call it.

## Run the frontend

Requires Node.js and pnpm 11, as declared in `frontend/package.json`.

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:3000`. To check the frontend locally, run `pnpm lint` and `pnpm build` from `frontend/`.

## Run the backend example

```sh
cargo run --manifest-path backend/Cargo.toml
```

The server binds to `127.0.0.1:8080`. It serves a JSON greeting at `/` and a plain-text greeting at `/greet?name=...`.

`MVP.md` and `arch.md` describe the proposed future data platform, not services that are currently implemented in this repository.
