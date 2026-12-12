# ADR 0019 — Material Design 3

**Status** Accepted

## Context
Waypoint has a supplied brand and explicit visual constraints.

## Decision
Use the supplied Material 3 system tokens, Material Web controls, self-hosted Roboto Flex and Material Symbols. Use native semantic controls for accessible composition where needed. Use a top app bar for public desktop navigation and tonal selections in the admin navigation. Ban decorative side accents.

## Alternatives and rationale
A generic component kit would change the component anatomy and visual vocabulary. Local assets preserve offline use.

## Consequences
Check the two themes, responsive layouts and keyboard behavior independently. Revisit the Material Web version with a compatibility check when upgrading.
