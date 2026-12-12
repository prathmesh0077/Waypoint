# ADR 0007 — Google Forms payment handoff

**Status** Accepted

## Context
The operator collects payment details and receipts in a form they administer.

## Decision
Store a pending booking and its amount first. Show the reference and offer a validated Google Forms responder URL. An administrator compares the form receipt with the actual funds received and records a decision in Waypoint.

## Alternatives and rationale
A payment gateway or Google Forms API would require additional integration and change the requested manual process. Waypoint treats its saved booking as the source for amounts and the operator's reconciliation as the source for payment verification.

## Consequences
The traveller may need a Google account for a receipt upload. Staff must verify receipts and handle refunds. Revisit if payment volumes justify reconciliation automation.
