# Waypoint

Waypoint lets travellers discover group trips across Maharashtra, review the price, save a booking and follow its payment verification status. The admin portal manages the catalogue and records manual payment reviews.

## Requirements

- Java 21 and PostgreSQL 17. The backend includes the Maven Wrapper.
- Node 22.22 and npm 10.9, or Node 26.15 and npm 11.21. Run `npm ci` before starting the frontend.
- Chromium for Playwright. Install it with `npx playwright install chromium` from `frontend/`.

Create the database role and database in your local PostgreSQL installation. Use the PostgreSQL administrator's terminal or your database client.

```sql
CREATE ROLE waypoint LOGIN;
\password waypoint
CREATE DATABASE waypoint OWNER waypoint;
```

The password command above is for `psql`. Copy `.env.example` to `.env` and fill in the database and admin credentials. Administrator passwords require at least 12 characters and at most 72 UTF-8 bytes. Keep `.env` private.

## Start Waypoint

From the repo root in a Bash shell, load the environment and build the backend.

```bash
set -a
source .env
set +a
cd backend
./mvnw package
java -jar target/waypoint-0.1.0-SNAPSHOT.jar --waypoint.command=bootstrap-admin
unset ADMIN_BOOTSTRAP_EMAIL ADMIN_BOOTSTRAP_PASSWORD
cd ..
scripts/run-local.sh backend
```

On Windows, set the equivalent environment variables in PowerShell and use `mvnw.cmd`. Flyway applies migrations on first start and seeds the four demonstration destinations and packages. Bootstrap only creates the administrator if the email does not already exist. Adjust `UPLOAD_DIRECTORY` if the Java process starts outside `backend/`.

The backend launcher runs a private copy of the JAR so a new Maven build cannot interrupt the running preview. Restart the backend to load a rebuilt JAR.

In a second terminal, from the repo root:

```bash
set -a
source .env
set +a
cd frontend
npm ci
npm run dev
```

- [Traveller site](http://localhost:5173)
- [Sign in as a traveller or administrator](http://localhost:5173/login)
- [Backend health](http://localhost:8080/actuator/health)

Search with two travellers for Ganpatipule and Kolhapur, or four for Amba Ghat and Dajipur. Use Browse packages to see the full catalogue. Configure the external form using [Google Forms setup](GOOGLE_FORM_SETUP.md). The rest of the site works offline once dependencies are installed.

## Tests and reference

Run `./mvnw test` in `backend/`. Run `npm run test:unit`, `npm run test:component`, `npm run lint`, and `npm run build` in `frontend/`. See [testing](docs/TESTING.md) for the isolated PostgreSQL browser tests and recorded results.

[Architecture](docs/ARCHITECTURE.md) · [Database](docs/DATABASE.md) · [API](docs/API.md) · [Asset credits](ASSETS.md) · [Deployment notes](docs/DEPLOYMENT_NOTES.md)

If the frontend shows a connectivity error, check backend health, verify the database connection and review `WAYPOINT_API_ORIGIN`. If an admin cannot sign in, confirm they were provisioned against the database used by the running backend and are using the dedicated admin page.

## This workspace

The local preview was provisioned with PostgreSQL on port 55432. The development database credentials and generated administrator password are stored privately in `.local/development.env`. Source that file before running `scripts/run-local.sh backend` if restarting the preview on this machine. Use the configured Node LTS runtime and `scripts/run-local.sh frontend` in a second terminal.
