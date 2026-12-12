# ADR 0002 — Technology stack

**Status** Accepted

## Context
The project requires browser interactivity, transactional persistence and reproducible local builds.

## Decision
Use React and TypeScript in Vite, Java 21 and Spring Boot with Maven Wrapper, and PostgreSQL 17 with Flyway. Use Spring Data JPA for accounts and JdbcClient for catalogue and booking queries.

## Alternatives and rationale
A file-based database would diverge from the target data store and its concurrency semantics. Separate frameworks for the administration and public web experiences would duplicate frontend work.

## Consequences
Development needs a local database and both Java and Node. Revisit supported versions when upgrading.
