
CREATE TABLE IF NOT EXISTS public.driver_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    driver_id UUID NOT NULL UNIQUE
        REFERENCES public.driver_profiles(id)
        ON DELETE CASCADE,

    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,

    availability_status TEXT NOT NULL DEFAULT 'offline'
        CHECK (availability_status IN ('online', 'offline', 'busy')),

    location_updated_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_driver_coordinates CHECK (
        (latitude IS NULL AND longitude IS NULL)
        OR (
            latitude BETWEEN -90 AND 90
            AND longitude BETWEEN -180 AND 180
        )
    )
);

CREATE INDEX IF NOT EXISTS idx_driver_locations_availability
ON public.driver_locations (availability_status);

CREATE INDEX IF NOT EXISTS idx_driver_locations_driver
ON public.driver_locations (driver_id);

ALTER TABLE public.driver_locations ENABLE ROW LEVEL SECURITY;
