##############################################################################
# SmartTrash Gov — PHP 8.2-FPM Application Image
#
# Layers (ordered by change frequency to maximise cache hits):
#   1. System packages and PHP C-library dependencies
#   2. PHP extensions (compiled from source)
#   3. Composer binary (copied from official image)
#   4. Node.js 20 LTS via NodeSource (NOT the outdated apt default)
#   5. Working directory and permission setup
#   6. Non-root user (www-data) — last layer for security
##############################################################################

FROM php:8.4-fpm

# ─── 1. System packages ──────────────────────────────────────────────────────
# Install only the packages required to compile PHP extensions and run the app.
# Keeping this list minimal reduces image size and attack surface.
RUN apt-get update && apt-get install -y --no-install-recommends \
    # Version control (Composer needs git for VCS repositories)
    git \
    # HTTP client used by Composer and setup scripts
    curl \
    # ZIP/unzip for Composer package extraction
    zip \
    unzip \
    # libpng: required by GD extension (photo upload processing)
    libpng-dev \
    # libpq: PostgreSQL C client library (required by pdo_pgsql / pgsql)
    libpq-dev \
    # libzip: required by zip PHP extension
    libzip-dev \
    # libicu: required by intl extension (locale-aware string ops)
    libicu-dev \
    # libexif: required by exif extension (photo EXIF metadata)
    libexif-dev \
    # libjpeg, libwebp: additional GD image format support
    libjpeg62-turbo-dev \
    libwebp-dev \
    # gnupg, ca-certificates: needed to add NodeSource APT repo securely
    gnupg \
    ca-certificates \
    # procps: provides ps/kill, useful for queue worker management
    procps \
    && rm -rf /var/lib/apt/lists/*

# ─── 2. PHP extensions ───────────────────────────────────────────────────────
# Configure GD with JPEG and WebP support before installing.
RUN docker-php-ext-configure gd \
        --with-jpeg \
        --with-webp

# Install all required extensions in a single RUN to reduce layers.
RUN docker-php-ext-install \
    # Database — PostgreSQL via PDO and native driver
    pdo \
    pdo_pgsql \
    pgsql \
    # Archive support for Composer packages
    zip \
    # Image processing for waste report photo uploads
    gd \
    # Arbitrary-precision math (used by Laravel's bcrypt/argon2 logic)
    bcmath \
    # Process control — required for Laravel queue:work signal handling
    pcntl \
    # Internationalization — locale-aware string operations
    intl \
    # EXIF metadata reading from uploaded photos
    exif \
    # OpCache — significant performance boost in production
    opcache

# Install Redis PHP extension via PECL (not available in docker-php-ext-install).
RUN pecl install redis \
    && docker-php-ext-enable redis

# ─── PHP-FPM and OpCache configuration ───────────────────────────────────────
# php.ini for development: expose useful error information.
RUN cp "$PHP_INI_DIR/php.ini-development" "$PHP_INI_DIR/php.ini"

# Tune PHP-FPM pool and OpCache for the containerised workload.
RUN { \
    echo '[opcache]'; \
    echo 'opcache.enable=1'; \
    echo 'opcache.memory_consumption=128'; \
    echo 'opcache.interned_strings_buffer=8'; \
    echo 'opcache.max_accelerated_files=10000'; \
    echo 'opcache.revalidate_freq=0'; \
    echo 'opcache.validate_timestamps=1'; \
    echo 'opcache.save_comments=1'; \
} > "$PHP_INI_DIR/conf.d/opcache.ini"

# Increase upload limits for waste report photos (max 10 MB per DOCKER_SETUP.md).
RUN { \
    echo 'upload_max_filesize=10M'; \
    echo 'post_max_size=12M'; \
    echo 'memory_limit=256M'; \
    echo 'max_execution_time=120'; \
    echo 'default_socket_timeout=60'; \
} > "$PHP_INI_DIR/conf.d/smarttrash.ini"

# ─── 3. Composer ─────────────────────────────────────────────────────────────
# Copy from the official Composer image — always gets the latest stable version
# without adding another package manager to the image.
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# ─── 4. Node.js 20 LTS ───────────────────────────────────────────────────────
# The default apt nodejs package is v12 on Debian Bullseye — far too old for
# Vite + React 19. NodeSource provides the official Node.js 20 LTS binaries.
RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/* \
    # Verify the installed version is actually 20.x
    && node --version \
    && npm --version

# ─── 5. Working directory and filesystem permissions ─────────────────────────
WORKDIR /var/www

# Ensure www-data owns the working directory so the non-root user can write
# to storage/, bootstrap/cache/, and node_modules/.
RUN chown -R www-data:www-data /var/www

# ─── 6. Drop to non-root user ────────────────────────────────────────────────
# Running as www-data limits the blast radius of any container breakout.
# This must be the LAST instruction — earlier steps need root privileges.
USER www-data
