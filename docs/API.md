# REST API

JSON endpoints are under `/api`. Fetch `GET /api/auth/csrf` and send the returned token as `X-CSRF-TOKEN` on state-changing requests. The browser keeps the HttpOnly session cookie. Errors return problem JSON with `status`, `detail`, `code` and `traceId`.

| Access | Endpoints |
|---|---|
| Public | `GET /destinations`, `GET /destinations/{slug}`, `GET /packages`, `GET /packages/{slug}`, `GET /package-categories` |
| Auth | `POST /auth/register`, shared `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, legacy admin-only `POST /admin/login` |
| Traveller | `GET /bookings/review`, `POST /bookings`, `GET /bookings`, `GET /bookings/{reference}`, `GET /bookings/{reference}/payment-link` |
| Admin | Destination and package `GET` and `POST` collections, `PUT` by ID and `PATCH .../{id}/status`. Also supports `GET /admin/packages/{id}` and `PATCH /admin/packages/{id}/archive`. |
| Admin | `GET /admin/bookings`, `GET /admin/bookings/{reference}`, `PATCH /admin/bookings/{reference}/status`, `GET /admin/dashboard/summary`, `POST /admin/media/upload` |

`GET /starting-locations` lists starting locations from the published catalogue. `GET /packages` accepts an optional `startingLocation` filter. Package responses include the ordered `startingLocations` array. Admin create and update accept this array with at least one unique location. Creation defaults to Sangli when the field is omitted. Updates that omit the field keep the existing locations.

Booking reviews include the currently eligible locations. Send `startingLocation` in the booking request to choose one. If omitted, the backend uses the first eligible location. New bookings record the selected location as a snapshot.

The shared login accepts both traveller and administrator credentials and returns the account role assigned by the server. The original admin login API remains available for existing callers and only accepts administrator accounts.

Travellers can send `PATCH /auth/me/contact` with `contactNumber` to update their own profile. An empty string clears it. The payment-link endpoint uses the current profile number when Google Forms contact prefilling is configured.

Search parameters include `q`, `destination` (slug), `travellers`, `minPrice`, `maxPrice`, `days`, `category`, `meals`, `accommodation`, `transportation`, `featured`, `sort` and a zero-based `page`. The response has `total`, `page` and up to 12 `items`.

A review takes `slug` and `travellers`. A create request also includes the last reviewed per-person `expectedPrice` and a UUID `idempotencyKey`. The API uses the current database price and returns a conflict on a price change. Retry the same submission with its original key. Payment links may omit `url` if Forms has not been configured. Status updates accept `status`, `verified`, `transactionReference`, `notes` and `reason`. A confirmed booking can be cancelled only with a reason.

Upload files as multipart fields `file` and `alt`. Media paths can be requested with supported width variants 480, 960 and 1600.
