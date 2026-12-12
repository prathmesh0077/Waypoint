CREATE TABLE destinations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL, slug text UNIQUE NOT NULL, region text NOT NULL,
    summary text NOT NULL, description text,
    cover_id uuid REFERENCES media_assets, seed_image text, seed_alt text,
    active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE packages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), destination_id uuid NOT NULL REFERENCES destinations,
    name text NOT NULL, slug text UNIQUE NOT NULL, category text NOT NULL, summary text NOT NULL, description text NOT NULL,
    cover_id uuid REFERENCES media_assets,
    price numeric(12,2) NOT NULL CHECK (price > 0), minimum integer NOT NULL CHECK (minimum > 0),
    days integer NOT NULL CHECK (days > 0), nights integer NOT NULL CHECK (nights >= 0 AND nights <= days),
    meals text, accommodation text, transportation text, instructions text, cancellation text,
    highlights jsonb NOT NULL DEFAULT '[]', inclusions jsonb NOT NULL DEFAULT '[]',
    exclusions jsonb NOT NULL DEFAULT '[]', itinerary jsonb NOT NULL DEFAULT '[]',
    gallery uuid[] NOT NULL DEFAULT '{}',
    published boolean NOT NULL DEFAULT false, featured boolean NOT NULL DEFAULT false,
    archived boolean NOT NULL DEFAULT false CHECK (NOT archived OR NOT published),
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX packages_destination_idx ON packages(destination_id);
CREATE INDEX packages_public_idx ON packages(updated_at DESC) WHERE published AND NOT archived;

CREATE TABLE bookings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), reference text UNIQUE NOT NULL,
    user_id uuid NOT NULL REFERENCES users, package_id uuid NOT NULL REFERENCES packages,
    destination_id uuid NOT NULL REFERENCES destinations, package_name text NOT NULL, destination_name text NOT NULL,
    image_url text, image_alt text, cover_id uuid REFERENCES media_assets, terms text,
    customer_name text NOT NULL, customer_email text NOT NULL,
    travellers integer NOT NULL CHECK (travellers > 0),
    price numeric(12,2) NOT NULL CHECK (price > 0), total numeric(22,2) NOT NULL CHECK (total = price * travellers),
    status text NOT NULL CHECK (status IN ('PENDING_PAYMENT', 'CONFIRMED', 'REJECTED', 'CANCELLED')),
    idempotency_key uuid NOT NULL, UNIQUE (user_id,idempotency_key),
    transaction_reference text, notes text, reason text,
    verified_by uuid REFERENCES users, verified_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX bookings_user_idx ON bookings(user_id, created_at DESC);
CREATE INDEX bookings_status_idx ON bookings(status, created_at DESC);
CREATE TABLE booking_status_history (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    booking_id uuid NOT NULL REFERENCES bookings,
    previous_status text, new_status text NOT NULL,
    changed_by uuid NOT NULL REFERENCES users, reason text,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX booking_history_idx ON booking_status_history(booking_id,id);
