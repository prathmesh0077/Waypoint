ALTER TABLE packages ADD COLUMN starting_locations jsonb NOT NULL DEFAULT '["Sangli"]'::jsonb;
ALTER TABLE packages ADD CONSTRAINT packages_starting_locations_check CHECK (
    CASE WHEN jsonb_typeof(starting_locations) = 'array'
         THEN jsonb_array_length(starting_locations) BETWEEN 1 AND 20
         ELSE false
    END
);

-- Bookings made before this feature have no recorded starting location.
ALTER TABLE bookings ADD COLUMN starting_location varchar(120);
