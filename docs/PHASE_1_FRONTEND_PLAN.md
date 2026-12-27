# Phase 1 Frontend Verification Plan

## 1. Objectives and Scope

This document defines the planned verification and stabilization work for the Phase 1 frontend.

The objectives are to:

1. Confirm the current React, TypeScript, Vite, and Tailwind foundation.
2. Confirm Node.js and npm availability only after an approved read-only/runtime check.
3. Review and, when necessary, stabilize package declarations.
4. Install approved frontend dependencies inside `frontend/`.
5. Run frontend type-checking and a production build.
6. Start a development server only if explicitly approved.
7. Verify the welcome screen visually and by browser inspection only if browser tooling is approved.
8. Create a frontend completion document only after actual verification.

This plan does not implement dashboard features, routing, charts, API integration, authentication, file upload, or backend application features.

## 2. Existing Frontend Folder and File Structure

The current frontend structure is:

```text
frontend/
├── index.html
├── package.json
├── postcss.config.cjs
├── src/
│   ├── App.tsx
│   ├── components/
│   ├── hooks/
│   ├── index.css
│   ├── layouts/
│   ├── main.tsx
│   ├── pages/
│   ├── services/
│   └── types/
├── tailwind.config.cjs
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

The existing source directories are currently empty except for:

- `src/App.tsx`
- `src/main.tsx`
- `src/index.css`

No lockfile or `node_modules/` directory is currently part of the inspected workspace.

## 3. Node.js and npm Version Verification

No Node.js or npm command has been run during planning.

Before dependency installation, an approved read-only check should record:

- Node.js executable path.
- Node.js major, minor, and patch version.
- npm executable path.
- npm major, minor, and patch version.
- npm's package registry configuration, if relevant.

Node.js and npm must support the selected Vite and TypeScript versions.

No global package installation or package-manager configuration change is approved.

## 4. Existing Package Dependency Analysis

Runtime dependencies:

| Package | Declared range |
| --- | --- |
| `react` | `^18.3.1` |
| `react-dom` | `^18.3.1` |

Development dependencies:

| Package | Declared range |
| --- | --- |
| `@types/react` | `^18.3.12` |
| `@types/react-dom` | `^18.3.1` |
| `@vitejs/plugin-react` | `^4.3.4` |
| `autoprefixer` | `^10.4.20` |
| `postcss` | `^8.4.49` |
| `tailwindcss` | `^3.4.17` |
| `typescript` | `~5.6.3` |
| `vite` | `^5.4.11` |

The package ranges are currently unverified. The project may create a lockfile during approved installation.

React Router, Recharts, and Lucide React are not declared. They remain excluded from Phase 1.

## 5. React, TypeScript, Vite, and Tailwind Configuration Verification

### React

`src/main.tsx` uses:

- `React.StrictMode`
- `ReactDOM.createRoot`
- `App`
- `src/index.css`

`src/App.tsx` contains a simple responsive Tailwind welcome screen.

The React mounting pattern is compatible with React 18.

### TypeScript

The root `tsconfig.json` references:

- `tsconfig.app.json`
- `tsconfig.node.json`

`tsconfig.app.json` enables strict mode and disables emit for React source.

`tsconfig.node.json` currently:

- Enables `composite`
- Enables `allowImportingTsExtensions`
- Does not explicitly enable `noEmit`

This may produce a project-reference or emit diagnostic when the package build script runs `tsc -b`.

Any TypeScript configuration change requires an exact proposed diff and separate approval after an actual build diagnostic.

### Vite

`vite.config.ts` uses `defineConfig` and the React plugin:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
});
```

The configuration is structurally conventional. Compatibility is unverified until packages are installed.

### Tailwind CSS

Tailwind `3.4.17` is configured through:

- `tailwind.config.cjs`
- `postcss.config.cjs`
- `@tailwind` directives in `src/index.css`

The configured content glob covers the HTML entry and React source files.

Compatibility remains unverified until a build executes.

### PostCSS

PostCSS `8.4.49` and Autoprefixer `10.4.20` are declared. The PostCSS configuration uses CommonJS via `.cjs`, consistent with the package's `"type": "module"` setting.

## 6. Dependency Installation Plan

Dependency installation requires separate approval.

If approved, the installation scope is limited to:

```text
frontend/
```

The proposed action is:

- Use npm.
- Install the dependencies already declared in `frontend/package.json`.
- Do not add React Router, Recharts, Lucide React, or other packages.
- Do not change package versions or scripts unless a separate exact diff is approved.
- Create `package-lock.json` only if npm lockfile creation is explicitly approved.
- Do not install packages globally.
- Stop if npm proposes unexpected package changes or vulnerabilities require unrelated upgrades.

Expected package changes include:

- Creation of `frontend/node_modules/`.
- Creation of `package-lock.json` only if lockfile creation is approved.
- Potential npm metadata changes if install scripts run.

No package installation is authorized by this document.

## 7. Frontend Build Verification Plan

After separate dependency and build approval:

1. Confirm the package installation completed in `frontend/`.
2. Run `npx tsc -b` or `npm run build`, depending on the approved scope.
3. Capture the exact TypeScript/Vite output.
4. Record and review any diagnostics.
5. Do not suppress strict TypeScript errors with `as any`, `@ts-ignore`, or relaxed compiler settings.
6. If a diagnostic identifies a real issue, propose an exact diff and stop for approval.
7. Run `npm run build` if the type-check scope is approved.
8. Confirm that `frontend/dist/` is created.
9. Inspect the generated HTML entry and asset references.
10. Confirm Tailwind directives are compiled into generated CSS.
11. Confirm no `.env` values or secrets appear in generated frontend assets.
12. Record the build exit code and exact output.

No build command is authorized by this document.

## 8. Development Server Verification Plan

Starting a development server requires separate approval.

If later approved:

1. Start `npm run dev` only in the `frontend/` directory.
2. Use a local loopback address.
3. Record the listening URL and startup output.
4. Verify the HTTP page response.
5. Stop the server after verification unless another explicit scope permits it to remain running.
6. Do not use a background process or leave a server running.

No server start or process management is authorized by this document.

## 9. Welcome Screen and Browser Verification Criteria

The intended welcome screen should:

- Render `Text-to-SQL Analytics Copilot`.
- Display an analytics copilot label.
- Show a short project description.
- Display `Phase 1 foundation`.
- Use responsive Tailwind classes.
- Render at desktop and mobile viewport widths.

Browser verification may include:

- HTTP page load.
- Root page content.
- Console errors.
- Desktop viewport layout.
- Mobile viewport layout.
- Confirmation that no credentials or environment values are rendered.

Browser verification requires separate approval of browser tooling or a user-permitted preview workflow.

## 10. Files Expected to Change

No file is authorized to change for this planning step.

If implementation and stabilization are later approved, potential files include:

| File | Possible purpose |
| --- | --- |
| `frontend/package.json` | Package version or build-script correction, only after an exact diff approval |
| `frontend/tsconfig.node.json` | Emit or project-reference correction, only if a real build issue is found |
| `frontend/package-lock.json` | npm lockfile, only if lockfile creation is explicitly approved |
| `frontend/src/App.tsx` | Small welcome-screen correction, only if verification identifies a real issue |
| `frontend/src/index.css` | Styling correction, only if verification identifies a real issue |

Potential generated directories:

- `frontend/node_modules/`
- `frontend/dist/`

These directories must not be treated as source edits and must remain covered by `.gitignore`.

## 11. Security and Environment Considerations

- Do not read or print real secret environment variables.
- Do not add secrets to frontend source or package configuration.
- Do not expose backend credentials or `DATABASE_URL` in the browser.
- Keep frontend dependencies and build output in ignored directories.
- Do not create `.env` files unless separately approved.
- Do not connect the frontend to the backend or PostgreSQL in Phase 1.
- Do not log credentials or package registry authentication tokens.
- Review generated assets for accidental secret values only if build verification is approved.

## 12. Risks and Possible Issues

| Risk | Mitigation |
| --- | --- |
| Node.js or npm is incompatible with Vite | Record versions before installation and stop if requirements are unsupported. |
| TypeScript build-mode fails with project references | Inspect exact diagnostics and propose a minimal approved fix. |
| Tailwind/PostCSS processing fails | Review build output and dependency versions; do not relax CSS or type settings without evidence. |
| React package ranges resolve differently later | Use an approved lockfile to reproduce dependency versions after installation. |
| npm proposes unrelated upgrades | Stop and show resolver changes before proceeding. |
| Build output contains generated or ignored files | Keep `dist/` and `node_modules/` excluded by `.gitignore`. |
| Development server port conflicts | Record startup output and stop after verification if approved. |
| Browser verification is unavailable | Report visual verification as pending rather than claiming it passed. |
| Backend API or database is accidentally contacted | Welcome screen Phase 1 makes no API or database calls. |

## 13. Acceptance Criteria

Frontend Phase 1 verification is complete only if:

- Node.js and npm versions are compatible and recorded.
- Package installation is approved and completes without unexpected changes.
- React and React DOM versions are installed and resolved.
- TypeScript source checks pass without suppressions.
- Vite production build completes.
- Tailwind and PostCSS compile the welcome styles.
- Generated HTML and assets are located in `frontend/dist/`.
- No secrets appear in source or generated assets.
- The welcome screen displays the project name and Phase 1 status.
- Any server verification is separately approved and stopped after use.
- Actual commands and outputs are documented.

No visual verification can be claimed unless browser output is actually observed.

## 14. Explicit Exclusions

This plan explicitly excludes:

- Backend changes.
- PostgreSQL connections.
- SQL generation or execution.
- CSV or Excel upload.
- Authentication or authorization.
- React Router or route implementation.
- Recharts or chart implementation.
- Lucide React or icon integration.
- API client implementation.
- Dashboard or analytics pages.
- Docker configuration.
- Deployment.
- Phase 2 features.
- Package installation or server startup as part of this planning step.

## 15. Expected Deliverables

After later approved implementation and testing:

1. Compatible frontend dependencies installed, if approved.
2. Approved lockfile if lockfile creation is authorized.
3. Exact TypeScript or build diagnostics, if any.
4. Minimal source/configuration fixes only if required and separately approved.
5. Production build evidence.
6. Optional development-server evidence.
7. Browser or visual verification evidence, only if approved.
8. `docs/PHASE_1_FRONTEND_COMPLETION.md`.
9. An accurate README status update only if separately approved.

No frontend completion document is created in this planning step.

## 16. Stop Condition

This planning document is the only authorized deliverable now.

Do not modify source, install packages, start a server, or run frontend executable checks until the plan is explicitly approved.
