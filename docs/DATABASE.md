# Database

Configure PostgreSQL with the variables in the environment example. Flyway runs at startup. Hibernate validates its account mapping.

| Table | Purpose |
|---|---|
| users | Normalized unique email, BCrypt hash and role |
| destinations | Unique slug, active flag, descriptions and cover |
| packages | Destination reference, INR price, group minimum, duration, editorial content and publishing state |
| media_assets | File keys and image metadata |
| bookings | Unique reference, per-user idempotency key, foreign keys, customer and package snapshots, and verification fields |
| booking_status_history | Actor, previous and next status, reason and timestamp |

Migration V4 gives packages an ordered list of eligible starting locations, starting with Sangli for existing packages. The first location is the default. New bookings snapshot the selected location. Earlier bookings have no recorded starting location.

Prices are exact PostgreSQL NUMERIC values. Ordered highlights, inclusions, exclusions and day summaries are JSONB arrays, while gallery image order is represented by an array of media IDs. Cover associations use foreign keys. Catalogue rows are archived or deactivated. Flyway seeds demonstration content once and retains administrative edits after restarts.
