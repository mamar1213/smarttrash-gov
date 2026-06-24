-- SmartTrash Gov — PostgreSQL Initialization Script
-- Runs once on first container creation (docker-entrypoint-initdb.d).
-- Enables the spatial extensions required by PostGIS queries throughout the app.

-- PostGIS: core spatial types (geometry, geography), functions (ST_*), indexes
CREATE EXTENSION IF NOT EXISTS postgis;

-- PostGIS topology: used for network analysis if needed in future
CREATE EXTENSION IF NOT EXISTS postgis_topology;

-- pg_trgm: trigram similarity for fuzzy-matching TPS names in search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Verify installation
SELECT PostGIS_Version() AS postgis_version;
