# Phase 1 Backend Execution Plan

## 1. Objectives

This plan executes only the authorized Phase 1 backend verification and stabilization scope.

The objectives are:

1. Use the existing `backend/venv/` Python environment.
2. Confirm the package identity and compatibility of `httpx2>=2.0.0`.
3. Install only the approved `httpx2` dependency if installation is performed.
4. Verify FastAPI settings and route definitions.
5. Run in-process API endpoint tests with FastAPI TestClient.
6. Record actual results in a completion document.
7. Stop after backend verification and wait for further approval.

No frontend verification, Phase 2 implementation, server startup, PostgreSQL connection, SQL execution, or source feature work is included.

## 2. Scope and Boundaries

The authorized workspace is:

```text
C:\TextSQL-Copilot
```

The execution is limited to:

- Backend dependency declaration and installation.
- Backend configuration and route verification.
- In-process FastAPI TestClient endpoint testing.
- Phase 1 documentation.

The following are excluded:

- Frontend files and frontend dependencies.
- Uvicorn server startup.
- PostgreSQL connections and SQL operations.
- Database tables and migrations.
- Dependency upgrades beyond those required by the approved `httpx2` package.
- Changes to application source unless a real issue is found.
- Phase 2 features.
- Global Python environment use.

## 3. Existing State

The backend virtual environment exists at:

```text
backend/venv/
```

The current backend requirements already include:

```text
fastapi
uvicorn[standard]
sqlalchemy
psycopg[binary]
pandas
openpyxl
python-multipart
python-dotenv
pydantic-settings
sqlglot
httpx2>=2.0.0
```

The current source files are:

- `backend/app/main.py`
- `backend/app/core/config.py`
- `backend/.env.example`
- `backend/requirements.txt`

No source-code change is currently proposed.

## 4. Dependency Identity and Package Source

Before installation, verification must confirm:

- Distribution name: `httpx2`
- Requested constraint: `httpx2>=2.0.0`
- Package source: the configured Python Package Index or an explicit trusted index.
- Package metadata version, Python requirement, and dependencies.
- Compatibility with the installed FastAPI and Starlette versions.

The currently installed versions are to be confirmed again before installation:

| Package | Previously observed version |
| --- | --- |
| FastAPI | `0.168.5` |
| Starlette | `1.11.2` |
| Pydantic | `2.14.4` |
| Pydantic Settings | `2.16.4` |

The package metadata previously showed `httpx2>=2.0.0` in:

- FastAPI `0.168.5` standard-related extras.
- Starlette `1.11.2` full-extra requirements.

Starlette's TestClient imports `httpx2` first and falls back to legacy `httpx`. Because this environment does not currently have `httpx2`, installing the approved package is the smallest compatibility fix.

No package source or package index will be changed as part of this plan.

## 5. Exact Implementation Tasks

### Task 1: Inspect dependency declaration

Read `backend/requirements.txt` and confirm:

- `httpx2>=2.0.0` is present exactly once.
- Every existing dependency remains unchanged.
- No unrelated dependency is added.

### Task 2: Verify package identity

Before installation, use package metadata or the package manager's read-only package-index/metadata operation to confirm:

- Distribution name is `httpx2`.
- The selected version satisfies `>=2.0.0`.
- The package supports Python `3.12`.
- No unexpected dependency conflict is declared.

No installation occurs until the package identity and source are reviewed.

### Task 3: Inspect backend files

Read:

- `backend/app/main.py`
- `backend/app/core/config.py`
- `backend/.env.example`
- `backend/requirements.txt`

Verify only configuration and route behavior. Do not edit source files unless actual evidence shows a defect.

### Task 4: Install the approved dependency

When installation begins:

- Use `backend/venv/` exclusively.
- Add only `httpx2>=2.0.0`.
- Do not upgrade existing packages unless the installer reports that it is required by `httpx2`.
- Do not remove or uninstall packages.
- Stop immediately if the installation proposes unexpected upgrades or removals.

If a package resolver reports unexpected dependency changes, record the proposed changes and stop for approval. The installer is not authorized to proceed automatically with unexpected changes.

### Task 5: Verify package installation

After installation:

- Confirm `httpx2` is importable.
- Record its installed version.
- Confirm FastAPI and Starlette versions did not change.
- Confirm no unrelated package changed unexpectedly.
- If available, inspect pip or package-manager state using read-only metadata.

### Task 6: Verify Python syntax and imports

Use AST syntax parsing and Python imports from the existing virtual environment.

Verify:

- `backend/app/main.py` parses.
- `backend/app/core/config.py` parses.
- `app.main.app` imports.
- `app.core.config.get_settings()` works.

No database import or SQLAlchemy engine initialization is expected.

### Task 7: Verify application configuration

Verify:

- FastAPI title equals `Text-to-SQL Analytics Copilot`.
- FastAPI version equals `0.1.0`.
- `APP_NAME` uses `Text-to-SQL Analytics Copilot` or a valid environment override.
- `APP_ENV` uses `development` by default.
- `API_VERSION` uses `0.1.0` by default.
- `DATABASE_URL` is optional and defaults to `None`.
- Startup succeeds without a real PostgreSQL URL.
- No credentials are included in API responses.

Environment variables in the user's process may affect actual values. Tests must record whether defaults or overrides were used.

### Task 8: Verify route registration

Before HTTP calls:

- Confirm `GET /` is registered.
- Confirm `GET /health` is registered.
- Confirm no database route or SQL endpoint was introduced.

### Task 9: Run in-process endpoint tests

Use FastAPI `TestClient` and do not start Uvicorn.

Expected `GET /`:

```text
HTTP status: 200
name: Text-to-SQL Analytics Copilot
version: 0.1.0
status: ready
```

Expected `GET /health`:

```text
HTTP status: 200
status: ok
environment: development
```

Actual output must be recorded exactly. Test failure means the endpoint test did not pass, and no success claim is permitted.

## 6. Files Affected

### Potentially modified

| File | Planned change |
| --- | --- |
| `backend/requirements.txt` | Add `httpx2>=2.0.0` if absent; currently it is already present |

No source modification is currently planned.

### Read-only verification

- `backend/app/main.py`
- `backend/app/core/config.py`
- `backend/.env.example`
- `backend/venv/` package metadata
- `docs/PHASE_1_VERIFICATION_PLAN.md`

### Completion documentation

- `docs/PHASE_1_BACKEND_COMPLETION.md`

### Explicitly excluded from modification

- `frontend/`
- `README.md`
- Existing `.gitignore`
- `backend/venv/` source or interpreter files
- All database and migration files
- Phase 2 files

## 7. Dependency Installation Approach

Installation is limited to the existing virtual environment:

```text
C:\TextSQL-Copilot\backend\venv\Scripts\python.exe
```

The package constraint is:

```text
httpx2>=2.0.0
```

Installation behavior:

- Do not use the global Python environment.
- Do not add another environment or recreate `backend/venv/`.
- Do not install packages beyond `httpx2` and strictly required dependencies.
- Do not run `--upgrade`, `-U`, or a global requirements reinstall.
- Do not uninstall existing packages.
- Stop on unexpected resolver changes.

The selected package manager operation should install the package into the existing venv only.

## 8. Testing Strategy

### Syntax test

- Parse the main application and settings modules with Python AST.
- Import modules using `C:\TextSQL-Copilot\backend` on the import path.

### Configuration test

- Read settings through Pydantic Settings.
- Confirm defaults and optional `DATABASE_URL`.
- Confirm no database connection attempt occurs.

### Route test

- Inspect the FastAPI route table.
- Confirm only the expected root and health routes are available.

### HTTP test

- Use an in-process `fastapi.testclient.TestClient`.
- Make requests without opening a Uvicorn port.
- Record status codes and JSON bodies.

### Package test

- Import `httpx2`.
- Import `fastapi.testclient`.
- Confirm TestClient can be constructed.

## 9. Security Precautions

- Never print secret environment values.
- Never expose `DATABASE_URL` in API responses.
- Never connect to PostgreSQL.
- Never execute SQL or create database objects.
- Never use the global Python environment.
- Never disable or bypass antivirus/security controls.
- Never access another project or workspace.
- Never modify source files if the actual behavior is correct.
- Never continue after an unexpected dependency resolver change.
- Never start Uvicorn or a background process.

The `.env.example` file will remain a template. No real credentials will be inserted.

## 10. Acceptance Criteria

Backend verification is complete only if:

- `httpx2>=2.0.0` is present in `backend/requirements.txt`.
- The installed package identity and source are confirmed.
- FastAPI and Starlette versions remain compatible and unchanged unless a separately approved change is required.
- `httpx2` imports successfully in the existing venv.
- `app.main.app` imports successfully.
- FastAPI title and version are correct.
- Settings defaults and optional `DATABASE_URL` work.
- `GET /` returns HTTP `200` with the expected JSON.
- `GET /health` returns HTTP `200` with the expected JSON.
- No PostgreSQL connection, SQL, migration, or server startup occurs.
- No frontend file is modified.
- Any source change is based on a real observed issue and gets a separate approval.
- Actual test output is recorded in `docs/PHASE_1_BACKEND_COMPLETION.md`.

## 11. Risks

| Risk | Control |
| --- | --- |
| `httpx2` package identity or source is unexpected | Stop if identity or package source cannot be confirmed. |
| Installation changes existing packages | Stop and show the proposed resolver changes. |
| TestClient API differs by installed version | Record actual output and do not assume compatibility. |
| Environment variables override safe defaults | Record effective values without printing secrets. |
| An old HTTP client remains installed | Use `httpx2` as preferred; verify Starlette imports it. |
| Package installation adds cache or metadata files | Package installation changes only the existing venv and is covered by `.gitignore`. |
| Source changes are proposed unnecessarily | Require an actual observed issue and exact diff first. |

## 12. Expected Deliverables

After execution and testing:

1. `httpx2` installed in `backend/venv/`, if installation succeeds.
2. No unexpected package changes.
3. Actual backend package-version output.
4. FastAPI import and syntax results.
5. Configuration verification results.
6. Actual `GET /` status and JSON.
7. Actual `GET /health` status and JSON.
8. `docs/PHASE_1_BACKEND_COMPLETION.md`.
9. A changed-file report.
10. Final backend readiness assessment.

No frontend deliverable is part of this plan.

## 13. Stop Condition

The plan stops after backend verification and completion documentation.

It does not proceed to frontend verification or Phase 2.

Any of the following requires a stop and user review:

- Dependency source or identity cannot be confirmed.
- Installation proposes upgrades or removals.
- A backend source issue requires modification.
- A test fails unexpectedly.
- A database connection or SQL operation appears to occur.
- Any scope outside backend verification is reached.
