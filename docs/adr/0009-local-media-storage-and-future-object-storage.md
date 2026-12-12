# ADR 0009 — Local media storage

**Status** Accepted

## Context
The catalogue should work on a laptop without external runtime assets.

## Decision
Bundle the licensed seed photographs with the frontend. Store re-encoded admin uploads and responsive variants under a configured directory and metadata in PostgreSQL.

## Alternatives and rationale
Remote image hosts introduce a network dependency. Storing image bytes in PostgreSQL would couple backup and delivery costs to the database.

## Consequences
The deployment host must preserve and back up the media directory. Revisit object storage when deploying to an ephemeral or replicated environment.
