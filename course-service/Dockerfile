FROM php:8.2-fpm-alpine

RUN apk add --no-cache \
    libpq-dev \
    && docker-php-ext-install pdo pdo_pgsql

WORKDIR /var/www/html

COPY . .

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer
RUN composer install --no-dev --optimize-autoloader

RUN chmod -R 777 storage

EXPOSE 8000

CMD php -S 0.0.0.0:8000 -t public