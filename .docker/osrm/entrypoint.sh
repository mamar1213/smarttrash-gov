#!/bin/sh
##############################################################################
# SmartTrash Gov — OSRM Graceful Entrypoint
#
# OSRM requires a pre-processed OpenStreetMap dataset to start.  When a
# developer brings up the stack for the first time, this data often does not
# exist yet.  Without this script, the container would crash-loop with a
# confusing "file not found" error, preventing the rest of the stack from
# being usable.
#
# Behaviour:
#   - If /data/jawa-timur.osrm EXISTS   → start osrm-routed normally
#   - If /data/jawa-timur.osrm MISSING  → print setup instructions, exit 0
#
# The `restart: on-failure:3` policy in docker-compose.yml means Docker will
# only restart on non-zero exits, so exiting with 0 here causes the container
# to stop cleanly rather than restart.
##############################################################################

set -e

OSRM_FILE="/data/jawa-timur.osrm"
OSRM_ALGORITHM="mld"
OSRM_PORT=5000

if [ -f "$OSRM_FILE" ]; then
    echo "-----------------------------------------------------------"
    echo " SmartTrash OSRM: data file found — starting route engine"
    echo " Algorithm : ${OSRM_ALGORITHM}"
    echo " Data file : ${OSRM_FILE}"
    echo " Listening : :${OSRM_PORT}"
    echo "-----------------------------------------------------------"
    exec osrm-routed \
        --algorithm "${OSRM_ALGORITHM}" \
        --port "${OSRM_PORT}" \
        --max-table-size 10000 \
        "${OSRM_FILE}"
else
    echo ""
    echo "=================================================================="
    echo "  SmartTrash OSRM: data file NOT found — exiting gracefully"
    echo "=================================================================="
    echo ""
    echo "  Expected: ${OSRM_FILE}"
    echo ""
    echo "  The route optimization engine requires pre-processed OSM data."
    echo "  The rest of the SmartTrash stack will continue to work normally."
    echo "  Route requests will fall back to OpenRouteService or the"
    echo "  nearest-neighbour algorithm until OSRM data is prepared."
    echo ""
    echo "  To set up OSRM data, run the following commands from the"
    echo "  project root (requires ~500 MB disk, ~15 min first time):"
    echo ""
    echo "  mkdir -p osrm-data && cd osrm-data"
    echo ""
    echo "  # 1. Download Jawa Timur OSM data (~200 MB)"
    echo "  curl -O https://download.geofabrik.de/asia/indonesia/java-latest.osm.pbf"
    echo ""
    echo "  # 2. Extract road network"
    echo "  docker run -t -v \$(pwd):/data osrm/osrm-backend \\"
    echo "    osrm-extract -p /opt/car.lua /data/java-latest.osm.pbf"
    echo ""
    echo "  # 3. Partition the graph (required for MLD algorithm)"
    echo "  docker run -t -v \$(pwd):/data osrm/osrm-backend \\"
    echo "    osrm-partition /data/java-latest.osrm"
    echo ""
    echo "  # 4. Customize edge weights"
    echo "  docker run -t -v \$(pwd):/data osrm/osrm-backend \\"
    echo "    osrm-customize /data/java-latest.osrm"
    echo ""
    echo "  # 5. Rename files to match the expected filename"
    echo "  mv java-latest.osrm     jawa-timur.osrm"
    echo "  for f in java-latest.osrm.*; do"
    echo "    mv \"\$f\" \"\${f/java-latest/jawa-timur}\""
    echo "  done"
    echo ""
    echo "  # 6. Return to project root and start OSRM"
    echo "  cd .."
    echo "  docker compose --profile osrm up -d osrm"
    echo ""
    echo "  Or use the Makefile shortcut: make osrm-setup"
    echo ""
    echo "=================================================================="
    echo ""
    # Exit 0 so Docker does NOT restart this container.
    exit 0
fi
