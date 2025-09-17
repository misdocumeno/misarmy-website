FROM php:8.4-apache

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update -y && \
    apt-get install -y --no-install-recommends \
    zip unzip libzip-dev libgmp-dev && \
    docker-php-ext-install zip gmp mysqli pdo_mysql && \
    rm -rf /var/lib/apt/lists/*

RUN curl -sS https://getcomposer.org/installer | php && \
    mv composer.phar /usr/local/bin/composer

ARG SBPP_COMMIT

RUN mkdir /var/www/html/bans && \
    curl -L https://github.com/sbpp/sourcebans-pp/archive/${SBPP_COMMIT}.tar.gz \
    | tar xz --strip-components=2 -C /var/www/html/bans "sourcebans-pp-${SBPP_COMMIT}/web"

WORKDIR /var/www/html/bans

RUN composer install --no-dev --optimize-autoloader

COPY fluent-theme /var/www/html/bans/themes/fluent

RUN mkdir cache && \
    chown -R www-data:www-data /var/www/html && \
    mv config.php.template config.php && \
    chmod 644 config.php && \
    chmod -R 744 demos images images/games images/maps && \
    chmod -R 774 cache

RUN mkdir -p /var/lib/php/sessions && \
    chown www-data:www-data /var/lib/php/sessions && \
    chmod 700 /var/lib/php/sessions

RUN echo "session.save_path = \"/var/lib/php/sessions\"" > /usr/local/etc/php/conf.d/session.ini

RUN a2enmod rewrite

RUN { \
    echo "display_errors = Off"; \
    echo "log_errors = On"; \
    echo "error_reporting = E_ALL & ~E_DEPRECATED & ~E_STRICT"; \
    } > /usr/local/etc/php/conf.d/production.ini

EXPOSE 8080