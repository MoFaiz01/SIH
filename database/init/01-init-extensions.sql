-- Initialize PostGIS and related extensions for Samadhan
-- This script runs when the PostgreSQL container starts

-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;
CREATE EXTENSION IF NOT EXISTS fuzzystrmatch;
CREATE EXTENSION IF NOT EXISTS postgis_tiger_geocoder;

-- Create additional indexes for performance
-- (These will be created by Alembic migrations, but we ensure they exist)

-- Enable uuid extension for generating UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom functions for spatial queries
CREATE OR REPLACE FUNCTION public.calculate_distance_km(
    lat1 double precision,
    lng1 double precision,
    lat2 double precision,
    lng2 double precision
) RETURNS double precision AS $$
BEGIN
    -- Calculate distance between two points using PostGIS
    RETURN ST_Distance(
        ST_GeogFromText('POINT(' || lng1 || ' ' || lat1 || ')'),
        ST_GeogFromText('POINT(' || lng2 || ' ' || lat2 || ')')
    ) / 1000.0; -- Convert meters to kilometers
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to find nearby reports within specified radius
CREATE OR REPLACE FUNCTION public.find_nearby_reports(
    target_lat double precision,
    target_lng double precision,
    radius_km double precision DEFAULT 1.0
) RETURNS TABLE(
    report_id integer,
    distance_km double precision,
    title text,
    category text,
    status text
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        r.id,
        public.calculate_distance_km(target_lat, target_lng, r.latitude, r.longitude) as distance,
        r.title,
        r.category,
        r.status::text
    FROM reports r
    WHERE r.latitude IS NOT NULL 
      AND r.longitude IS NOT NULL
      AND public.calculate_distance_km(target_lat, target_lng, r.latitude, r.longitude) <= radius_km
    ORDER BY distance;
END;
$$ LANGUAGE plpgsql;

-- Function to get reports within a bounding box
CREATE OR REPLACE FUNCTION public.get_reports_in_bbox(
    min_lat double precision,
    min_lng double precision,
    max_lat double precision,
    max_lng double precision
) RETURNS TABLE(
    report_id integer,
    latitude double precision,
    longitude double precision,
    title text,
    category text,
    status text,
    created_at timestamp with time zone
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        r.id,
        r.latitude,
        r.longitude,
        r.title,
        r.category,
        r.status::text,
        r.created_at
    FROM reports r
    WHERE r.latitude IS NOT NULL 
      AND r.longitude IS NOT NULL
      AND r.latitude BETWEEN min_lat AND max_lat
      AND r.longitude BETWEEN min_lng AND max_lng
    ORDER BY r.created_at DESC;
END;
$$ LANGUAGE plpgsql;

-- Create view for report analytics
CREATE OR REPLACE VIEW public.report_analytics AS
SELECT 
    category,
    status::text as status,
    priority::text as priority,
    COUNT(*) as total_count,
    AVG(CASE WHEN acknowledged_at IS NOT NULL THEN 
        EXTRACT(EPOCH FROM (acknowledged_at - created_at)) / 3600.0 
        ELSE NULL 
    END) as avg_acknowledgment_hours,
    AVG(CASE WHEN resolved_at IS NOT NULL THEN 
        EXTRACT(EPOCH FROM (resolved_at - created_at)) / 3600.0 
        ELSE NULL 
    END) as avg_resolution_hours
FROM reports 
GROUP BY category, status, priority
ORDER BY category, status;

-- Create view for geographic report distribution
CREATE OR REPLACE VIEW public.geographic_report_distribution AS
SELECT 
    ROUND(latitude::numeric, 3) as lat_rounded,
    ROUND(longitude::numeric, 3) as lng_rounded,
    category,
    COUNT(*) as report_count,
    array_agg(DISTINCT status::text) as statuses
FROM reports 
WHERE latitude IS NOT NULL AND longitude IS NOT NULL
GROUP BY ROUND(latitude::numeric, 3), ROUND(longitude::numeric, 3), category
HAVING COUNT(*) > 0
ORDER BY report_count DESC;

COMMENT ON EXTENSION postgis IS 'PostGIS geometry, geography, and raster spatial types and functions';
COMMENT ON FUNCTION public.calculate_distance_km IS 'Calculate distance between two coordinates in kilometers';
COMMENT ON FUNCTION public.find_nearby_reports IS 'Find reports within specified radius of a location';
COMMENT ON FUNCTION public.get_reports_in_bbox IS 'Get reports within a bounding box (latitude/longitude rectangle)';
COMMENT ON VIEW public.report_analytics IS 'Analytics view for report statistics by category, status, and priority';
COMMENT ON VIEW public.geographic_report_distribution IS 'Geographic distribution of reports for heatmap visualization';

-- Grant permissions for application user
GRANT USAGE ON SCHEMA public TO samadhan_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO samadhan_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO samadhan_user;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO samadhan_user;