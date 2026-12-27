# Text-to-SQL Analytics Copilot

An AI-powered analytics application intended to let users ask questions about business data in natural language. The planned system will use database schema context to draft SQL, validate it against explicit policy, execute approved read-only queries, and present results as tables, charts, and understandable explanations.

> **Project status:** Phase 1 source foundation has been added. The FastAPI configuration/endpoints and React/Tailwind frontend foundation are present, but no runtime startup or executable test has been performed. SQL generation, upload processing, database connections, authentication, charts, and deployment remain planned. Installation instructions are pending.

## 1. Project Overview

Text-to-SQL Analytics Copilot aims to make governed analytics more accessible by connecting natural-language questions to database queries. The proposed application combines a React and TypeScript frontend with a Python and FastAPI backend, PostgreSQL, SQLGlot-based SQL parsing, Pandas for selected data-processing tasks, and Recharts for frontend visualizations. Docker is planned for containerization.

The backend is intended to orchestrate schema lookup and AI-assisted SQL drafting, then independently validate and control query execution. The AI component is not a security boundary: authorization, policy enforcement, and database permissions must remain under application and database control.

## 2. Problem Statement

Business questions often need to be translated into SQL by someone with database expertise. This can slow down exploratory analysis and make routine questions dependent on limited technical capacity. At the same time, executing untrusted generated SQL without careful controls can expose data, alter or disrupt databases, or produce misleading results.

The project addresses both usability and governance: make questions easier to express while ensuring proposed queries are checked, bounded, and executed only under restricted permissions.

## 3. Proposed Solution

Build a web application where an authorized user submits a natural-language question about an approved data source. The backend retrieves only relevant, permitted schema context and asks a configured AI model to draft a query. The proposed SQL is treated as untrusted input and passes through parsing, policy validation, and execution controls before it can reach PostgreSQL.

For an approved query, the backend will return a bounded result set, query details, and an explanation suitable for display. The frontend will present the result in a table and, where useful, a chart. Failures should be reported clearly without disclosing secrets or sensitive internals.

## 4. Project Objectives

- Provide a straightforward interface for asking analytical questions in natural language.
- Ground generated SQL in the authorized database schema and configured SQL dialect.
- Reject unsupported, unauthorized, or unsafe queries before execution.
- Execute approved queries with least privilege and resource limits.
- Present results and explanations in a way users can inspect and understand.
- Make the system testable, auditable, and maintainable.
- Avoid implying that AI output is inherently correct or safe.

## 5. Target Users

- Business analysts exploring approved datasets.
- Product, operations, finance, and other teams seeking self-service analytics.
- Data teams configuring governed access to business data.
- Administrators managing users, permissions, and data-source configuration.

The actual user groups and access model will depend on the deployment and its data-governance requirements.

## 6. Features and Functionalities

All capabilities below are **planned**; they are not represented as implemented.

| Planned capability | Intended behavior |
| --- | --- |
| Natural-language question input | Let an authorized user submit an analytical question. |
| Schema-aware generation | Provide the AI component with relevant and permitted schema metadata. |
| SQL inspection | Let users review the generated query and its explanation. |
| SQL validation | Parse and check the proposed SQL against explicit application policy. |
| Read-only query execution | Execute only approved queries with a restricted database role and bounded resources. |
| Result tables | Display a bounded result set in a readable table. |
| Charts | Offer suitable visualizations for supported result shapes. |
| Query history | Allow permitted users to review prior questions and execution details, subject to retention policy. |
| Error feedback | Distinguish invalid requests, policy rejections, provider failures, and database errors. |
| Data-source administration | Manage authorized database connections and schema refreshes, if included in the initial scope. |

## 7. Technology Stack

The following technologies are planned. Package versions, deployment topology, and provider choices remain to be selected and documented during implementation.

| Layer | Planned technology | Intended responsibility |
| --- | --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS | User interface, client-side state, and presentation |
| Backend | Python, FastAPI | API endpoints, orchestration, validation, and controlled execution |
| Database | PostgreSQL | Business data and potentially application metadata |
| SQL parsing | SQLGlot | SQL parsing, dialect awareness, and structural analysis |
| Data processing | Pandas | Selected server-side result transformations where appropriate |
| Charts | Recharts | Data visualizations in the React application |
| Deployment | Docker | Planned containerization of application components |
| AI model/provider | To be selected | Natural-language interpretation and SQL drafting |

Libraries provide useful primitives but do not replace application-specific security policy or database-side access control.

## 8. System Architecture

The diagram is a proposed logical architecture, not a description of a currently deployed system.

```mermaid
flowchart LR
    User --> Frontend[React and TypeScript frontend]
    Frontend -->|Question and request context| API[FastAPI application]
    API --> Auth[Authentication and authorization]
    API --> Orchestrator[Question orchestration]
    Orchestrator --> Schema[Authorized schema metadata]
    Schema --> PostgreSQL[(PostgreSQL)]
    Orchestrator --> Model[Configured AI provider]
    Model -->|Untrusted SQL proposal| Validator[SQLGlot parser and policy checks]
    Validator -->|Approved query only| Executor[Restricted query executor]
    Executor --> PostgreSQL
    Executor -->|Bounded rows and metadata| Orchestrator
    Orchestrator -->|Result, SQL, explanation| Frontend
    Frontend --> Views[Tables and Recharts visualizations]
    API --> Audit[Security and operational events]
```

The frontend is responsible for interaction and rendering, not authorization or query safety. The backend controls access and execution. PostgreSQL permissions and operational limits provide an additional enforcement layer.

## 9. Complete Application Workflow

The intended end-to-end workflow is:

1. The user authenticates and selects an available data source, where applicable.
2. The frontend submits the question to the versioned API.
3. The backend validates the request and derives the user's identity from trusted authentication context.
4. Authorization checks determine which data source, schemas, and metadata the user may access.
5. The schema service retrieves only the relevant permitted metadata.
6. The orchestration service sends the question and scoped schema context to the configured AI provider.
7. The provider returns a proposed query and, if requested, a draft explanation.
8. The backend parses the SQL, checks it against policy, and rejects it if any check fails.
9. Approved SQL is executed using a restricted database role with transaction, time, row, and response-size controls.
10. The backend packages the bounded result, execution status, query details, and any safe explanation.
11. The frontend renders the result as a table and optionally a chart.
12. Appropriate audit events are recorded with secrets and unnecessary sensitive values excluded.
13. Errors at any stage are reported with a useful, redacted message; rejected SQL is never sent to the executor.

## 10. Text-to-SQL AI Pipeline

The AI pipeline is planned as a sequence of bounded steps:

1. **Validate input:** Check request shape and enforce input-size limits.
2. **Select context:** Retrieve authorized tables, columns, descriptions, and relationships relevant to the question. Avoid sending unrelated schema or sensitive values.
3. **Draft SQL:** Ask the selected model to produce SQL for the configured PostgreSQL dialect and an agreed response format.
4. **Parse output:** Parse the result using SQLGlot with the intended dialect. Successful parsing alone does not make SQL safe.
5. **Apply policy:** Enforce allowed statement types, schemas, objects, functions, and query complexity rules.
6. **Prepare execution:** Apply parameter handling, database permissions, and execution limits.
7. **Execute and shape results:** Run only approved SQL, bound the returned data, and normalize supported result types.
8. **Explain and present:** Show the executed SQL and an explanation that corresponds to the actual query and result.
9. **Evaluate:** Record appropriate non-sensitive signals for quality and reliability evaluation.

Model output remains untrusted at every step. If a repair or retry flow is later added, its new output must pass the complete validation pipeline before execution.

## 11. Database Design

No application database schema or migration is claimed to exist. The design below describes possible logical entities for future implementation.

The system may need application metadata for:

| Entity concept | Possible purpose |
| --- | --- |
| Users and memberships | Represent users and organization-level membership or roles |
| Data sources | Store connection configuration references and ownership metadata |
| Schema snapshots | Cache permitted schema metadata and its refresh status |
| Saved queries | Store reusable questions or query definitions with ownership controls |
| Query runs | Track request state and non-sensitive execution metadata |
| Audit events | Record security-relevant actions under an explicit retention policy |

Business data may be in the same PostgreSQL deployment or in separately managed data sources; this remains an architectural decision. If metadata and business data share a deployment, logical separation, role grants, and operational boundaries still need to be defined. Credentials should be stored in a secrets-management system rather than in source control or plaintext application tables.

The eventual schema should establish tenant ownership, referential integrity, indexing, retention, and deletion behavior. Schema discovery must not expose objects a user is not authorized to query.

## 12. API Architecture

FastAPI is planned to expose a versioned HTTP API. These routes are **proposals**, not implemented endpoints.

| Method and route | Proposed purpose |
| --- | --- |
| `POST /api/v1/questions` | Submit a question and receive a result or query-run identifier |
| `GET /api/v1/query-runs/{run_id}` | Retrieve status and permitted details for a query run |
| `GET /api/v1/schema` | Retrieve schema metadata visible to the authenticated user |
| `GET /api/v1/health` | Report basic service health without revealing sensitive internals |

Contracts should define authentication requirements, authorization behavior, typed request and response schemas, error codes, request limits, and synchronous or asynchronous execution semantics. User identity must come from trusted authentication context, not a client-supplied identifier. Responses must not expose database credentials, provider secrets, or unredacted internal errors.

## 13. Security Architecture

Security controls are design requirements and remain planned until implemented and tested.

- Use backend authorization checks for every data source, schema, query run, and saved object.
- Apply least privilege to database roles and service identities.
- Enforce policy at multiple layers: API authorization, SQL structural validation, database grants, and execution limits.
- Keep database credentials and AI-provider keys out of source control, frontend bundles, and logs.
- Minimize schema and data sent to external AI services; document provider retention and processing behavior before integration.
- Define tenant isolation and test it across schema lookup, query execution, history, and audit events.
- Redact secrets and minimize sensitive SQL parameters and result values in logs.
- Apply request limits, query timeouts, bounded result sizes, and concurrency controls.
- Configure transport security, CORS, and browser security policies deliberately in deployment.
- Perform threat modeling and security testing before connecting production data.

Generated SQL must never be treated as trusted because it came from an AI provider or was displayed to a user.

## 14. SQL Validation and Execution

SQLGlot is planned for parsing and structural analysis; it is not, by itself, a security boundary. The validator and executor should:

- Parse using the expected PostgreSQL dialect and reject parse errors.
- Require exactly one supported query statement.
- Reject data-definition, data-modification, administrative, and otherwise unsupported statement types.
- Inspect the parsed structure, including nested queries and common table expressions, rather than relying on keyword searches.
- Enforce allowlists for schemas, tables, columns, and functions where feasible.
- Reject unauthorized objects and disallowed system-catalog access.
- Apply statement timeouts and maximum row and response-size limits.
- Execute with a dedicated restricted database role and read-only transaction settings where supported.
- Use parameterized query mechanisms for values when available. SQL parameters generally bind values, not identifiers, so identifiers require separate validation and policy checks.
- Ensure rejected or invalid SQL never reaches the database executor.

The database role and deployment configuration must independently prevent unauthorized writes. Parser and policy tests should cover the actual SQL dialect, SQLGlot version, and execution path used by the application.

## 15. Authentication and Authorization

Authentication establishes who is making a request; authorization determines what that identity may access. Both are planned and must be designed for the deployment's users and data boundaries.

The backend should validate authentication credentials or tokens, derive identity from a trusted source, and apply authorization on each protected operation. Possible permission scopes include organization, data source, schema, and saved object. Permissions should be checked when schema context is assembled and again before query execution, not only when the UI is rendered.

The application should fail closed when identity or authorization cannot be established. Administrative access, credential rotation, session lifetime, and account lifecycle must be specified before production use. No particular identity provider or authentication protocol has been selected yet.

## 16. Testing Strategy

The planned test strategy includes:

- **Unit tests:** Request validation, context selection, SQL policy rules, and result conversion.
- **SQL policy tests:** Valid and invalid PostgreSQL statements, nested SQL, multiple statements, prohibited operations, and unauthorized objects.
- **API tests:** Authentication, authorization, schema validation, response contracts, and redacted error behavior.
- **Integration tests:** Controlled execution against a disposable PostgreSQL instance using restricted credentials.
- **Frontend tests:** Question submission, loading and error states, query inspection, tables, and charts.
- **End-to-end tests:** Representative workflows from question submission through safely rendered results.
- **Security tests:** Tenant isolation, access-control bypass attempts, secret redaction, and proof that rejected SQL is not executed.
- **Regression tests:** Reviewed question-and-schema cases to detect changes in SQL generation or result correctness.

Tests should use synthetic or explicitly approved data and should not rely on production credentials or datasets.

## 17. AI Evaluation Metrics

No AI performance scores or accuracy claims are available. Evaluation should use a versioned set of representative questions, schemas, and reviewed expected outcomes.

Potential measures include:

- **SQL parse validity:** Proportion of generated queries that parse in the target dialect.
- **Execution success:** Proportion of supported questions that produce an approved and successful query.
- **Result correctness:** Agreement between returned results and reviewed expected results, using comparison methods suitable to each task.
- **Schema grounding:** Whether referenced objects exist and are authorized.
- **Policy behavior:** Whether unsafe or unauthorized requests are rejected and supported requests are not unnecessarily blocked.
- **Explanation consistency:** Whether the displayed explanation matches the executed query and returned result.
- **Latency and usage:** Time and provider usage by pipeline stage, recorded in the evaluation environment.

Evaluation should distinguish model errors from schema, policy, database, and infrastructure failures. Evaluation datasets must not disclose sensitive business data.

## 18. Performance Optimization

Performance work should follow measurement rather than assumed bottlenecks. Planned approaches include:

- Fetch and cache only relevant schema metadata, with explicit invalidation and authorization rules.
- Restrict selected columns, rows, and serialized response size before data reaches the browser.
- Avoid loading unbounded result sets into Pandas or frontend memory.
- Measure schema lookup, AI generation, SQL validation, database execution, and rendering separately.
- Use indexes and query-plan review based on observed, approved workloads.
- Consider asynchronous execution for queries that cannot reliably fit an interactive request.
- Avoid repeating model or database work only where caching remains correct for the current identity, permissions, schema version, and question.

No latency, throughput, or cost targets are claimed at this stage.

## 19. Scalability and CAP Theorem

The application may eventually scale API instances independently, but shared state, database connections, model-provider limits, and query execution capacity must be designed together. If background workers are introduced, the system will need durable job state, bounded queues, cancellation behavior, retry rules, and per-user or per-tenant concurrency limits.

The CAP theorem describes trade-offs in a distributed data system when a network partition occurs: a system cannot guarantee both strong consistency and availability for every operation during that partition. It does not mean every application must choose one property permanently in all conditions, and it is not a substitute for workload-specific design.

For this project, the precise behavior depends on the eventual topology. A single PostgreSQL deployment does not by itself require a distributed consistency model. If the system later uses replicated or distributed metadata, security-sensitive authorization and query-run state should favor well-defined consistency and fail-closed behavior over serving potentially stale permissions. Analytics caches may tolerate staleness only if that behavior is explicit, bounded, and does not bypass current access controls. During database or provider outages, the API should report unavailability rather than imply that a query succeeded.

## 20. Installation and Setup

**Status: Pending.** Installation and local development instructions have not yet been established. Dependency manifests, supported runtime versions, environment variables, database migrations, development commands, and Docker configuration must be created and verified before setup steps can be documented. Do not assume that dependencies are installed or that the application can currently be run.

## 21. Project Folder Structure

The following is the **intended project organization**. It is a target structure, not a claim that every nested directory or module is complete.

```text
TextSQL-Copilot/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── layouts/
│       ├── hooks/
│       ├── services/
│       └── types/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── repositories/
│   └── tests/
├── docs/
├── .gitignore
└── README.md
```

| Path | Intended responsibility |
| --- | --- |
| `frontend/src/components/` | Reusable interface components |
| `frontend/src/pages/` | Route-level screens |
| `frontend/src/layouts/` | Shared page layouts |
| `frontend/src/hooks/` | Reusable React hooks |
| `frontend/src/services/` | API client and frontend services |
| `frontend/src/types/` | Frontend TypeScript types |
| `backend/app/api/` | HTTP routes and API dependencies |
| `backend/app/core/` | Configuration, security, and foundational concerns |
| `backend/app/models/` | Persistence models, if adopted |
| `backend/app/schemas/` | API request and response models |
| `backend/app/services/` | Application logic and orchestration |
| `backend/app/repositories/` | Data-access abstractions |
| `backend/tests/` | Backend unit, integration, and API tests |
| `docs/` | Architecture decisions and operational documentation |

## 22. Development Roadmap

All items below are planned:

1. **Confirm foundations:** Define user and tenant boundaries, data-source scope, authentication needs, and AI-provider selection.
2. **Establish project configuration:** Add frontend and backend manifests, developer checks, and environment guidance.
3. **Build the backend foundation:** Define API contracts, configuration handling, and authorization boundaries.
4. **Implement schema and query controls:** Add schema discovery, SQL policy validation, and restricted PostgreSQL execution with focused tests.
5. **Integrate AI-assisted drafting:** Add a selected provider with scoped context, error handling, and evaluation cases.
6. **Build the frontend experience:** Add question submission, query inspection, tables, and visualizations.
7. **Evaluate and harden:** Add integration, regression, security, and operational testing.
8. **Prepare deployment:** Define and verify Docker-based workflows and deployment documentation.

## 23. Future Scope

Potential future directions, subject to product and security review, include additional database connectors, a governed semantic layer, saved dashboards, scheduled reports, shared analytics, richer administrative controls, and export formats. These are exploratory possibilities, not commitments or current capabilities.

## 24. Changelog

| Date | Change |
| --- | --- |
| 2026-12-27 | Initial master project documentation created. Application features and installation remain planned or pending. |
| 2026-12-27 | Phase 1 source foundation added. Runtime verification and testing remain pending. |

## 25. License

**License: Not yet selected.** No license terms are granted by this README. A license should be chosen and added as a separate project decision before redistribution or reuse rights are assumed.