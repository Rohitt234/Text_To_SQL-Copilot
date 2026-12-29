# Phase 2 — PostgreSQL Database Foundation Plan

## Status and approval gate

**Status: Planning only. No implementation or database operation is authorized by this document.**

This plan describes the proposed Phase 2 scope and the changes that could follow. Implementation must wait until the user reviews this document and explicitly approves the decisions identified in Section 15. PostgreSQL installation, package installation, environment changes, database creation, migrations, tests, and source changes are all deferred until then.

## 1. Phase objectives and expected outcome

Phase 2 will establish the backend's PostgreSQL foundation while preserving its existing modular-monolith design. The expected outcome is:

- PostgreSQL connection settings are managed centrally and kept separate from business logic.
- The FastAPI application has a clear database connection and session lifecycle.
- SQLAlchemy models describe application users, datasets, dataset-table metadata, dataset-column metadata, and query history.
- Alembic provides explicit, reviewable schema migrations.
- Database access has useful error handling, secure defaults, and automated tests.
- No production database is contacted or changed.

This phase is a metadata and persistence foundation. It does **not** implement dataset upload, schema ingestion, authentication, Text-to-SQL generation, or execution of generated queries.

## 2. Current project state and constraints

The inspected project currently has:

- Settings in `backend/app/core/config.py`, using Pydantic Settings and an optional `DATABASE_URL`.
- A FastAPI app in `backend/app/main.py` with `/` and `/health` routes. The health route currently checks the application only, not PostgreSQL.
- SQLAlchemy and `psycopg[binary]` already listed in `backend/requirements.txt`.
- `backend/.env.example` with `APP_NAME`, `APP_ENV`, `API_VERSION`, and an empty `DATABASE_URL`.
- Package placeholder files, but no implemented database models, repositories, schemas, or services.
- A `.gitignore` that already excludes `.env` and `.env.*` while allowing `.env.example`.
- README architecture that describes PostgreSQL as planned and does not settle whether business data and application metadata share a deployment.

Alembic is not currently listed as a dependency. No database URL, production connection, database schema, or migration setup is assumed to exist.

## 3. PostgreSQL installation and availability verification

After approval, PostgreSQL should be installed only if it is not already available in the approved development environment. Use the official PostgreSQL distribution for the operating system, or an explicitly approved local container workflow if the project later adopts one. Do not install or configure PostgreSQL against a production system.

Verification should be performed against a local development instance and should establish, in order:

1. A PostgreSQL client is available and reports its version.
2. The local PostgreSQL service/server is running and accepting connections.
3. A connection can be made using the intended non-superuser development role.
4. The intended development database exists and has the expected owner.
5. The application role can connect and perform only the operations required for the application and migrations.
6. Tests can use a separate disposable test database, not a production or personal business database.

Exact installer steps, commands, service names, and database creation commands depend on the user's Windows setup and are deferred until approval. No availability check or installation has been performed for this plan.

## 4. Database name and configuration strategy

**Recommended local database name:** `textsql_copilot`.

The name is a proposal, not a created database. Use separate database instances or databases for development, test, staging, and production. Tests must never point to a production URL.

Keep connection configuration in Pydantic Settings (`config.py`) and database mechanics in a separate module (proposed `backend/app/core/database.py`). Business services and repositories should depend on a session provided by the database layer, not read environment variables or construct connection strings themselves.

The proposed connection setting remains `DATABASE_URL`, preserving the existing setting. It should use SQLAlchemy's PostgreSQL/psycopg URL form and be validated before an engine is constructed. URL credentials must be encoded safely; do not build a URL by concatenating unescaped username/password text. Whether `DATABASE_URL` is mandatory at startup or only when database-backed routes are used is a decision for approval.

## 5. FastAPI and PostgreSQL connection architecture

Use the existing modular monolith:

```text
FastAPI routes
    -> services (application/business operations)
        -> repositories (database reads and writes)
            -> SQLAlchemy Session
                -> PostgreSQL
```

The route layer should handle HTTP concerns and validated request/response schemas. Services should express application operations. Repositories should contain persistence queries. SQLAlchemy model classes describe persisted records. Configuration and engine/session construction belong under `app/core`, not in a route or business service.

FastAPI's lifespan mechanism is the proposed place to start and dispose of application-wide database resources. Request-scoped sessions should be provided through a dependency and closed after each request. The health endpoint's current application-liveness behavior should be preserved unless an approved readiness-check change is selected. If a database readiness endpoint is added, it should return only a safe status and must not expose connection details.

## 6. SQLAlchemy engine and session management

Proposed implementation:

- Create one SQLAlchemy engine per application process and database configuration.
- Use SQLAlchemy 2.x style APIs and a synchronous engine/session initially, unless the project's actual runtime setup or approval requires an asynchronous driver and architecture.
- Create sessions with a configured `sessionmaker`; provide one session per request or explicit unit of work.
- Ensure session closure on every path. Roll back failed transactions before closing or reusing a session.
- Keep transactions explicit around writes. Avoid committing implicitly in generic session cleanup.
- Dispose of the engine during application shutdown.
- Configure connection-pool behavior deliberately. Avoid adding pool tuning without evidence; make pool sizing and timeouts environment-appropriate.
- Do not use `Base.metadata.create_all()` as a production schema-management strategy. Alembic migrations should own schema changes.
- Keep engine creation testable and prevent imports from unexpectedly opening a network connection.

The current app is synchronous. If an async database stack is desired, that is a substantial architecture decision and must be approved rather than mixed into the initial implementation by default.

## 7. Proposed database model design

The following is a first-pass logical schema. Exact column types, indexes, nullability, retention, and deletion policy must be agreed before migrations are authored.

### Users

Purpose: represent an application identity for ownership and audit relationships. Authentication is not part of this phase.

Proposed fields:

- `id`: UUID primary key.
- `email`: normalized unique email address, if the application has a trusted email identity.
- `display_name`: optional display label.
- `created_at`, `updated_at`: timezone-aware timestamps.
- Optional external identity-provider identifier, only if selected and never treated as proof of identity without a later auth design.

Do not add password storage in this phase. If identity is not yet available, approve whether to create the table now with a stable external subject identifier or defer user records until authentication is designed.

### Datasets

Purpose: represent a logical data source known to the application, not uploaded content or connection credentials.

Proposed fields:

- `id`: UUID primary key.
- `owner_user_id`: foreign key to `users.id`, subject to the selected ownership/tenant model.
- `name`: human-readable name.
- `description`: optional description.
- `source_type`: constrained value describing the kind of source, if needed.
- `connection_secret_ref`: optional reference to an external secret store; never a password or raw connection string.
- `created_at`, `updated_at`.

The dataset record is metadata only in this phase. The system will not create or upload business tables or connect to a dataset's external database.

### Dataset tables

Purpose: store a metadata snapshot identifying tables associated with a dataset.

Proposed fields:

- `id`: UUID primary key.
- `dataset_id`: foreign key to `datasets.id`.
- `schema_name`, `table_name`: database object names.
- Optional safe descriptive metadata and snapshot timestamps.

Enforce uniqueness for `(dataset_id, schema_name, table_name)` unless versioned snapshots are selected. Do not store table rows or business data.

### Dataset columns

Purpose: describe columns belonging to a dataset-table metadata record.

Proposed fields:

- `id`: UUID primary key.
- `dataset_table_id`: foreign key to `dataset_tables.id`.
- `column_name`, `ordinal_position`, and a normalized/display database type.
- Optional nullable flag and safe description.

Enforce uniqueness for `(dataset_table_id, column_name)` and, where useful, `(dataset_table_id, ordinal_position)`. Do not populate this metadata through upload or introspection in this phase.

### Query history

Purpose: retain bounded application-level records of query requests and outcomes, not query result data.

Proposed fields:

- `id`: UUID primary key.
- `user_id`: foreign key to `users.id`, nullability dependent on whether anonymous requests are permitted.
- `dataset_id`: optional foreign key to `datasets.id`.
- `question`: user-provided question, if retention is approved.
- `generated_sql`: optional SQL text, only if SQL generation is later approved; it is not generated in this phase.
- `status`: constrained lifecycle value such as pending, succeeded, or failed.
- `created_at`, optional `completed_at`, and optional execution duration/row-count metadata.
- A safe error category or code; do not store secrets, full credentials, or raw result sets.

No query-history endpoint or SQL execution flow is part of this phase. Retention and deletion rules must be decided before storing potentially sensitive questions or SQL.

## 8. Relationships and constraints

Proposed relationships:

- One user may own many datasets.
- One dataset may have many dataset-table metadata records.
- One dataset-table record may have many dataset-column metadata records.
- One user may have many query-history records.
- A query-history record may refer to a dataset.

Proposed integrity rules:

- Use primary keys on all records and foreign keys for every relationship.
- Enforce dataset/table/column uniqueness as described above.
- Use database `NOT NULL` and `CHECK` constraints for required values and finite status/source-type values where appropriate.
- Add indexes to foreign keys and commonly filtered ownership/time fields based on actual access patterns.
- Choose `ON DELETE` behavior intentionally. For initial safety, prefer restrictive behavior or explicit application-managed deletion over silent cascades that could erase history. The exact policy requires approval.
- Store timestamps as timezone-aware UTC values.
- Avoid database-wide uniqueness assumptions for multi-tenant data; if tenants are introduced, include tenant scope in relevant unique constraints and indexes.

## 9. Migration strategy: Alembic

**Recommendation: introduce Alembic in Phase 2.**

Alembic is the standard SQLAlchemy migration tool. A migration is a versioned, reviewable set of database schema changes. It makes development, test, and deployment schemas reproducible and supports controlled upgrades and (where safe) downgrades.

Proposed strategy:

1. Add Alembic as a pinned or bounded dependency according to project dependency conventions.
2. Configure Alembic to load the same validated database settings without printing or persisting secrets.
3. Import model metadata explicitly for migration autogeneration.
4. Generate an initial migration, then review its operations manually; autogenerated migrations are drafts, not automatically trusted.
5. Apply migrations only to local/disposable development or test databases until deployment procedures are approved.
6. Test both a fresh upgrade and a supported downgrade or documented forward-only recovery path.
7. Use `alembic upgrade head` as the explicit schema update operation. Do not run automatic migrations on every application startup.
8. Never use `create_all()` in place of migrations for a deployed database.

Alembic configuration should obtain the URL from environment-based settings, not commit credentials in `alembic.ini`. Migration execution against any existing or production database is explicitly excluded.

## 10. Environment variables and secret management

Proposed environment variables:

| Variable | Purpose | Secret? |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection URL for the active environment | Yes |
| `APP_NAME` | Existing application display name | No |
| `APP_ENV` | Existing environment label | No |
| `API_VERSION` | Existing API version setting | No |
| Optional pool/connect timeout settings | Only if a concrete operational need is approved | Usually no |

Keep placeholders in `backend/.env.example`, never real passwords. Put local values in an ignored `.env` or approved secret manager. Production secrets must be injected through a deployment secret-management facility and rotated. Never log the full URL, passwords, tokens, or exception text that embeds credentials. Verify the current `.gitignore` behavior before adding any secret-related file; do not weaken its existing `.env` exclusions.

## 11. Database security and least privilege

- Use separate roles for application runtime, migration administration, and database ownership where practical.
- The runtime role should have only the required connection and table privileges; it must not be a PostgreSQL superuser or schema owner.
- The migration role may have schema-change rights but should not be used by normal request handling.
- Grant access only to the intended database and schema.
- Require authenticated transport and appropriate TLS for remote environments.
- Store no raw database passwords or connection URLs in application tables, source files, documentation, or logs.
- Use parameterized SQLAlchemy expressions and bound parameters; do not interpolate untrusted values into SQL.
- Keep dataset source credentials out of this phase. If added later, store only secret references in the application database.
- Do not connect this foundation to production data before authorization, threat modeling, and operational review.
- Avoid returning stack traces, SQL credentials, hostnames, or driver internals to API clients.

## 12. Error handling and connection lifecycle

Proposed behavior:

- Validate configuration clearly; report a missing or malformed setting as a startup/configuration error when a database-backed deployment requires it.
- Do not silently substitute SQLite, an in-memory database, or a fake successful connection.
- Translate known connection and integrity failures into safe application/API errors at the appropriate layer while retaining diagnostic details only in protected logs.
- Preserve the original exception as the cause for internal diagnosis; do not broadly catch and suppress database failures.
- Roll back failed transactions and always close request sessions.
- Open database connections lazily through the engine/pool; avoid connecting during module import.
- Dispose pooled connections on application shutdown.
- Use bounded connection and statement timeouts appropriate to the local environment, with values chosen and tested rather than guessed.
- Keep `/health` as application liveness unless a separate readiness contract is approved. A readiness check may verify connectivity without leaking details, but should not perform schema writes.

## 13. Testing strategy and acceptance criteria

Tests should be added to the existing test layout if one exists at implementation time; do not invent a separate test framework without need.

### Testing strategy

- Unit tests for settings validation, session dependency cleanup, transaction rollback, and repository behavior.
- Model/schema tests for foreign keys, uniqueness, nullability, status constraints, and deletion behavior.
- Migration tests against a disposable PostgreSQL database: fresh upgrade to head, expected tables/constraints, and the approved downgrade or forward-only policy.
- Integration tests for session lifecycle and representative repository operations against PostgreSQL.
- FastAPI tests using dependency overrides or a disposable test database; verify the existing root and health endpoint behavior remains intact.
- Negative tests for missing/invalid configuration, connection failure, constraint violations, and safe error responses.
- Ensure test configuration cannot point at production. Fail closed if a production-like host/database is configured for the test run.

### Acceptance criteria

Phase 2 is complete only when all approved items are verified:

- PostgreSQL is available in the approved non-production development/test environment.
- Configuration is environment-based, separated from business logic, and contains no committed secret.
- The application creates and disposes of database resources through a defined lifecycle.
- Sessions are request-scoped or explicitly scoped, closed reliably, and transactions roll back after failure.
- The approved SQLAlchemy models and constraints exist and match the reviewed design.
- Alembic can create the schema from an empty disposable database and reports the expected migration state.
- The approved integration and regression tests pass against PostgreSQL.
- Existing `/` and `/health` behavior is preserved unless a health/readiness change was explicitly approved.
- No upload flow, Text-to-SQL generation, production connection, or production schema change is performed.
- A completion document records actual commands, results, changed files, limitations, and outstanding decisions.

## 14. Exact files proposed for creation or modification

This is a proposal for a later, separately approved implementation. It is not authorization to change these files now.

### This planning-only task

| Path | Proposed action now |
| --- | --- |
| `docs/PHASE_2_DATABASE_PLAN.md` | Create this planning document only |

### Potential implementation files after explicit approval

| Path | Potential action | Reason |
| --- | --- | --- |
| `backend/app/core/config.py` | Modify | Validate database settings and expose configuration without business logic |
| `backend/app/core/database.py` | Create | Engine, session factory, session dependency, and lifecycle helpers |
| `backend/app/main.py` | Modify | Integrate approved FastAPI lifespan and, only if approved, readiness behavior |
| `backend/app/models/__init__.py` | Modify | Export/register model metadata for migrations |
| `backend/app/models/user.py` | Create | User persistence model |
| `backend/app/models/dataset.py` | Create | Dataset persistence model |
| `backend/app/models/dataset_table.py` | Create | Dataset-table metadata model |
| `backend/app/models/dataset_column.py` | Create | Dataset-column metadata model |
| `backend/app/models/query_history.py` | Create | Query-history persistence model |
| `backend/app/models/base.py` | Create, if needed | Shared SQLAlchemy declarative base and common model conventions |
| `backend/requirements.txt` | Modify | Add Alembic; retain existing SQLAlchemy and psycopg dependencies |
| `backend/.env.example` | Modify | Document the approved database URL placeholder and safe local setup |
| `backend/alembic.ini` | Create | Alembic settings without embedded credentials |
| `backend/migrations/env.py` | Create | Connect Alembic to settings and model metadata |
| `backend/migrations/script.py.mako` | Create | Alembic migration template, if required by generated setup |
| `backend/migrations/versions/0001_initial_schema.py` | Create | Reviewed initial schema migration |
| `backend/tests/conftest.py` | Create or modify | Shared disposable PostgreSQL test configuration and fixtures |
| `backend/tests/test_database.py` | Create | Connection/session lifecycle tests |
| `backend/tests/test_models.py` | Create | Model constraints and relationships tests |
| `backend/tests/test_migrations.py` | Create | Migration upgrade/state tests |
| `README.md` | Modify | Add approved local database setup and migration instructions |
| `docs/PHASE_2_DATABASE_COMPLETION.md` | Create after execution | Record actual implementation and test outcomes |

The test paths may be adjusted to match an existing test structure after inspection during the approved implementation. No other project, external project, or production database is in scope. `.gitignore` is not currently proposed for modification because it already excludes `.env` files; revisit only if a concrete generated file requires an ignore rule.

## 15. Dependencies, risks, assumptions, exclusions, and pending decisions

### Dependencies and installation requirements

- Python 3.12, FastAPI, SQLAlchemy, and PostgreSQL are required by the architecture.
- SQLAlchemy and `psycopg[binary]` are already declared in `backend/requirements.txt`; their installed versions and runtime compatibility must be verified when implementation is approved.
- Alembic is not currently declared and would be the only clearly identified new runtime/development dependency for this database foundation.
- PostgreSQL server installation/availability is environment-specific and must be verified before integration tests.
- No package is installed or requirement modified during planning.

### Assumptions

- The application remains a modular monolith.
- PostgreSQL is the persistence target.
- The initial database stores application metadata; dataset business data remains outside this phase.
- UUID identifiers and UTC timestamps are reasonable starting proposals, subject to approval.
- The existing synchronous FastAPI application uses a synchronous SQLAlchemy stack initially.
- User records support ownership/history references; authentication is not introduced in this phase.

### Risks and controls

| Risk | Control |
| --- | --- |
| A local test targets a production or valuable database | Use a separate disposable test database and fail closed on suspicious configuration |
| Credentials leak through source, logs, or exception responses | Use ignored local env/secrets manager, redact URLs, and test error responses |
| Model changes drift from deployed schema | Require reviewed Alembic migrations; do not rely on `create_all()` |
| User/tenant or ownership assumptions are wrong | Resolve identity and tenant decisions before finalizing constraints |
| Query history stores sensitive text or SQL longer than intended | Approve content and retention policy; do not store result sets |
| Dataset connection details accidentally become stored as plaintext | Store only a secret reference, and defer source credentials entirely |
| Sync/async database approach is mismatched | Preserve sync baseline unless an explicit architecture decision changes it |
| Startup checks make health behavior unreliable | Keep liveness distinct from readiness and approve any route behavior change |

### Exclusions

- Dataset upload, file parsing, ingestion, and schema discovery.
- Text-to-SQL prompt construction, model integration, SQL generation, validation, or execution.
- Authentication, password management, authorization policy, and tenant provisioning.
- Production database setup, access, migration, or modification.
- Storing business rows or query result payloads.
- Docker/containerization or deployment automation unless separately approved.
- Frontend changes.

### Decisions requiring user approval

1. **Database boundary:** Confirm the recommended dedicated PostgreSQL application-metadata database, separate from dataset/business databases.
2. **Local database name:** Approve `textsql_copilot` or provide another name.
3. **Database URL policy:** Decide whether missing `DATABASE_URL` should block all app startup, or only database-backed operation; confirm how non-database tests run.
4. **Database driver mode:** Approve the recommended synchronous SQLAlchemy engine/session to match the current app, or request an async design.
5. **User identity model:** Decide whether to create a `users` table now, and what stable identity field is available before authentication is implemented.
6. **Ownership/tenancy:** Decide whether datasets are user-owned only now or require organization/tenant ownership in the initial schema.
7. **Dataset metadata lifecycle:** Confirm whether dataset tables and columns represent one replaceable current snapshot or multiple versioned snapshots.
8. **Query-history contents and retention:** Decide whether to store question text and/or SQL, retention duration, and deletion behavior. This plan recommends no result-row storage.
9. **Foreign-key deletion policy:** Approve restrictive deletion or specify cascade/soft-delete behavior for users, datasets, metadata, and history.
10. **Health semantics:** Preserve the existing liveness-only `/health` route or add a separately defined database readiness check.
11. **Local PostgreSQL provisioning:** Choose an already-installed local service or approve a containerized development setup; no production target is allowed.
12. **Alembic introduction:** Approve adding Alembic and using explicit reviewed migrations as the only schema-change mechanism.

## 16. Expected deliverables and completion-document structure

After approval, implementation and testing are expected to produce:

1. Centralized PostgreSQL settings and database lifecycle/session management.
2. Approved SQLAlchemy models, constraints, and relationships.
3. Alembic configuration and a reviewed initial migration.
4. Safe local/test environment guidance and any approved requirements update.
5. Focused unit and PostgreSQL integration/migration tests.
6. `docs/PHASE_2_DATABASE_COMPLETION.md`.

The completion document should include:

1. Original objectives and approved decisions.
2. PostgreSQL environment used (local/disposable only; no secrets).
3. Dependency changes and verified versions.
4. Implemented architecture and lifecycle behavior.
5. Final model/relationship and constraint summary.
6. Migration revision and actual upgrade/downgrade results.
7. Exact files created or modified.
8. Actual test commands, outcomes, and any failures.
9. Security/scope verification, including confirmation that production was not contacted.
10. Known limitations, deferred decisions, and final acceptance assessment.

## Stop condition

This task ends with this planning document. Review it, provide explicit approval or requested revisions, and only then may implementation be proposed or started. No package installation, source-code edit, PostgreSQL setup, database connection, migration, or test run is performed as part of this planning-only phase.
