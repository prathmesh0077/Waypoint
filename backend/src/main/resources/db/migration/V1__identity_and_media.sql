CREATE TABLE users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL UNIQUE CHECK (email <> '' AND email = lower(btrim(email))),
    display_name text NOT NULL CHECK (btrim(display_name) <> ''),
    password_hash text NOT NULL CHECK (btrim(password_hash) <> ''),
    role text NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE media_assets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    storage_key text NOT NULL UNIQUE CHECK (storage_key ~ '^[a-z0-9-]+\.(jpg|png)$'),
    content_type text NOT NULL CHECK (content_type IN ('image/jpeg', 'image/png')),
    width int NOT NULL CHECK (width BETWEEN 1 AND 6000),
    height int NOT NULL CHECK (height BETWEEN 1 AND 6000),
    byte_size int NOT NULL CHECK (byte_size BETWEEN 1 AND 5242880),
    alt text NOT NULL CHECK (btrim(alt) <> ''),
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (width * height <= 24000000)
);

