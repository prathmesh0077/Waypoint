# Architecture

Waypoint consists of a Vite-built React SPA and a Spring Boot modular monolith. In development Vite proxies API and media requests to the backend. Spring Security authenticates and authorizes requests with HTTP sessions and CSRF tokens. Spring Data JPA handles the account repository. JdbcClient handles catalogue queries and multi-table booking operations against PostgreSQL. Flyway owns the schema.

The booking review obtains a current quote. Creation locks the account to serialize idempotent retries and uses share locks on the selected package and destination. It checks the price again, writes immutable snapshot fields and creates the initial status history row in the same transaction. The payment URL is generated from the saved snapshot. Admin status changes lock the booking row and store audit history in the same transaction.

Media uploads are size-checked and decoded before JPEG or PNG is written through generated paths. The server generates responsive widths and serves public catalogue images, authorized booking snapshots and admin previews.
