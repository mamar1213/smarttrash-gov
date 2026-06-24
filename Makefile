##############################################################################
# SmartTrash Gov — Makefile
#
# Developer shortcuts for common Docker + Laravel + database tasks.
# Run `make help` to see all available targets.
#
# Prerequisites: Docker Desktop running, project cloned, .env configured.
##############################################################################

# Use bash for reliable shell behaviour (set -e, pipefail, etc.)
SHELL := /bin/bash

# Composer flags — disable interactive prompts in CI-like environments
COMPOSER_FLAGS := --no-interaction --prefer-dist

# Docker Compose base command — picks up .env automatically
DC := docker compose

.DEFAULT_GOAL := help

# ─── Colours for terminal output ─────────────────────────────────────────────
BOLD  := \033[1m
GREEN := \033[0;32m
CYAN  := \033[0;36m
RESET := \033[0m

# ─── Phony targets ───────────────────────────────────────────────────────────
.PHONY: help up down build restart logs shell \
        migrate seed fresh rollback \
        install npm-install npm-dev npm-build \
        queue tinker test \
        psql postgis \
        osrm-up osrm-setup \
        setup permissions cache-clear

# ─── Help ─────────────────────────────────────────────────────────────────────
help: ## Show this help message
	@echo ""
	@echo "$(BOLD)SmartTrash Gov — Available Make targets$(RESET)"
	@echo ""
	@awk 'BEGIN {FS = ":.*##"} /^[a-zA-Z_-]+:.*?##/ { \
		printf "  $(CYAN)%-20s$(RESET) %s\n", $$1, $$2 \
	}' $(MAKEFILE_LIST)
	@echo ""

# ─── Docker lifecycle ─────────────────────────────────────────────────────────
up: ## Start all services in the background (detached)
	$(DC) up -d

down: ## Stop and remove all containers (data volumes are preserved)
	$(DC) down

build: ## Rebuild images and start all services
	$(DC) up -d --build

restart: ## Restart all running containers
	$(DC) restart

logs: ## Tail real-time logs from the app container
	$(DC) logs -f app

logs-nginx: ## Tail real-time logs from the nginx container
	$(DC) logs -f nginx

logs-all: ## Tail real-time logs from all containers
	$(DC) logs -f

# ─── Application shell access ─────────────────────────────────────────────────
shell: ## Open a bash shell in the app container (as www-data)
	$(DC) exec app bash

shell-root: ## Open a bash shell in the app container as root (for package installs)
	$(DC) exec --user root app bash

# ─── Database migrations ──────────────────────────────────────────────────────
migrate: ## Run pending database migrations
	$(DC) exec app php artisan migrate

seed: ## Run database seeders
	$(DC) exec app php artisan db:seed

fresh: ## Drop all tables, re-run migrations, and re-seed (DESTROYS DATA)
	@echo "$(BOLD)WARNING: This will destroy all data in the database.$(RESET)"
	@read -p "Are you sure? [y/N] " confirm && [ "$$confirm" = "y" ] || exit 0
	$(DC) exec app php artisan migrate:fresh --seed

rollback: ## Roll back the last batch of migrations
	$(DC) exec app php artisan migrate:rollback

# ─── PHP dependencies ─────────────────────────────────────────────────────────
install: ## Install Composer dependencies
	$(DC) exec app composer install $(COMPOSER_FLAGS)

install-prod: ## Install Composer dependencies (production, no dev)
	$(DC) exec app composer install $(COMPOSER_FLAGS) --no-dev --optimize-autoloader

# ─── Node.js / Frontend ───────────────────────────────────────────────────────
npm-install: ## Install npm dependencies
	$(DC) exec app npm install

npm-dev: ## Start Vite dev server with HMR (runs in foreground — use a separate terminal)
	$(DC) exec app npm run dev

npm-build: ## Build frontend assets for production
	$(DC) exec app npm run build

# ─── Artisan utilities ────────────────────────────────────────────────────────
queue: ## Start the Laravel queue worker (runs in foreground)
	$(DC) exec app php artisan queue:work --sleep=3 --tries=3 --max-time=3600

tinker: ## Open Laravel Tinker REPL
	$(DC) exec app php artisan tinker

test: ## Run PHPUnit / Pest tests
	$(DC) exec app php artisan test

cache-clear: ## Clear all Laravel caches
	$(DC) exec app php artisan cache:clear
	$(DC) exec app php artisan config:clear
	$(DC) exec app php artisan route:clear
	$(DC) exec app php artisan view:clear

# ─── PostgreSQL / PostGIS ─────────────────────────────────────────────────────
psql: ## Open a psql shell connected to the smarttrash database
	$(DC) exec postgres psql -U smarttrash_user -d smarttrash

postgis: ## Enable the PostGIS extension in the smarttrash database
	@echo "Enabling PostGIS extension..."
	$(DC) exec postgres psql -U smarttrash_user -d smarttrash \
		-c "CREATE EXTENSION IF NOT EXISTS postgis;" \
		-c "CREATE EXTENSION IF NOT EXISTS postgis_topology;" \
		-c "SELECT PostGIS_Version();"
	@echo "PostGIS enabled."

# ─── OSRM Route Engine ────────────────────────────────────────────────────────
osrm-up: ## Start the OSRM container (requires data to be prepared first)
	$(DC) --profile osrm up -d osrm

osrm-down: ## Stop and remove the OSRM container
	$(DC) --profile osrm stop osrm
	$(DC) --profile osrm rm -f osrm

osrm-logs: ## Tail OSRM container logs
	$(DC) --profile osrm logs -f osrm

osrm-setup: ## Download and pre-process OSM data for Jawa Timur (run ONCE, ~15 min)
	@echo ""
	@echo "$(BOLD)SmartTrash OSRM Setup$(RESET)"
	@echo "This will download ~200 MB of OSM data and pre-process it."
	@echo "Estimated time: 5–15 minutes depending on hardware."
	@echo ""
	@read -p "Continue? [y/N] " confirm && [ "$$confirm" = "y" ] || exit 0
	mkdir -p osrm-data
	cd osrm-data && \
	echo "Downloading Jawa Timur OSM data..." && \
	curl -L -o java-latest.osm.pbf \
		https://download.geofabrik.de/asia/indonesia/java-latest.osm.pbf && \
	echo "Extracting road network..." && \
	docker run -t -v "$$(pwd):/data" osrm/osrm-backend:latest \
		osrm-extract -p /opt/car.lua /data/java-latest.osm.pbf && \
	echo "Partitioning graph (MLD algorithm)..." && \
	docker run -t -v "$$(pwd):/data" osrm/osrm-backend:latest \
		osrm-partition /data/java-latest.osrm && \
	echo "Customizing edge weights..." && \
	docker run -t -v "$$(pwd):/data" osrm/osrm-backend:latest \
		osrm-customize /data/java-latest.osrm && \
	echo "Renaming files to match expected filename pattern..." && \
	mv java-latest.osrm jawa-timur.osrm && \
	for f in java-latest.osrm.*; do \
		mv "$$f" "$${f/java-latest/jawa-timur}"; \
	done
	@echo ""
	@echo "$(GREEN)OSRM data prepared. Starting OSRM container...$(RESET)"
	$(MAKE) osrm-up
	@echo "$(GREEN)OSRM is running at http://localhost:5000$(RESET)"

# ─── Permissions fix ──────────────────────────────────────────────────────────
permissions: ## Fix storage and cache directory permissions (run if you see permission errors)
	$(DC) exec --user root app chmod -R 775 storage bootstrap/cache
	$(DC) exec --user root app chown -R www-data:www-data storage bootstrap/cache

# ─── One-shot developer setup ─────────────────────────────────────────────────
setup: ## Full first-time setup: start containers, install deps, migrate, build frontend
	@echo ""
	@echo "$(BOLD)SmartTrash Gov — First-time setup$(RESET)"
	@echo ""
	@echo "Step 1/7: Starting Docker containers..."
	$(MAKE) up
	@echo ""
	@echo "Step 2/7: Waiting for PostgreSQL to be ready..."
	@$(DC) exec postgres sh -c \
		'until pg_isready -U smarttrash_user -d smarttrash; do sleep 1; done'
	@echo ""
	@echo "Step 3/7: Installing Composer dependencies..."
	$(MAKE) install
	@echo ""
	@echo "Step 4/7: Generating application key..."
	$(DC) exec app php artisan key:generate --ansi
	@echo ""
	@echo "Step 5/7: Enabling PostGIS extension..."
	$(MAKE) postgis
	@echo ""
	@echo "Step 6/7: Running database migrations and seeders..."
	$(DC) exec app php artisan migrate --seed --ansi
	@echo ""
	@echo "Step 7/7: Installing npm dependencies and building frontend..."
	$(MAKE) npm-install
	$(MAKE) npm-build
	@echo ""
	@echo "$(GREEN)$(BOLD)Setup complete!$(RESET)"
	@echo ""
	@echo "  Application URL : http://localhost:8080"
	@echo "  PostgreSQL      : localhost:5433"
	@echo "  Redis           : localhost:6380"
	@echo "  Soketi WS       : localhost:6001"
	@echo ""
	@echo "  To start Vite HMR: make npm-dev"
	@echo "  To set up OSRM:    make osrm-setup"
	@echo ""
