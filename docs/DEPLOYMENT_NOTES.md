# Future deployment

Build the frontend with `npm run build` and package the backend with the Maven Wrapper. Serve the frontend with SPA fallback and proxy `/api` and `/media` to Spring under the same HTTPS origin. Set Spring's production profile for Secure cookies. Point the backend at hosted PostgreSQL using secrets and give Flyway appropriate migration access. Allow the host to set `PORT`.

Persist and back up the uploads directory alongside the database. Test restore and migration on a separate instance before each production rollout. During first rollout, replace the demonstration content through the admin portal or a migration. Provision the admin once, remove bootstrap secrets from the runtime and configure and test the real Google Form. Monitor `/actuator/health` and application errors.
