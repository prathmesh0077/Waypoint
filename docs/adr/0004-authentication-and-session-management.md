# ADR 0004 — Session authentication

**Status** Accepted

## Context
The app has traveller and administrator roles in one same-origin application.

## Decision
Use Spring Security, BCrypt and a server-side session with an HttpOnly cookie. Rotate the session ID on login and require CSRF tokens for writes. Check role and ownership on the API.

## Alternatives and rationale
A browser-stored JWT or token refresh flow adds token management without benefit for these deployment requirements.

## Consequences
Sessions are held in memory and reset on restart. Enable Secure cookies with the production profile. Revisit session storage if deploying replicas.
