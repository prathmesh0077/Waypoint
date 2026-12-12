# ADR 0001 — Modular monolith

**Status** Accepted

## Context
Waypoint serves a small local catalogue and a booking workflow with a single PostgreSQL data store.

## Decision
Use a React SPA and one Spring Boot application organized by feature. Booking creation and status changes each have one database transaction boundary.

## Alternatives and rationale
A distributed backend would add development and operational overhead. An all-in-one server-rendered application would diverge from the requested stack.

## Consequences
Each feature shares one deployment lifecycle. Revisit if independently operating a feature becomes necessary.
