#!/bin/bash

set -e

DOMAINS="misarmy.com,demos.misarmy.com,bans.misarmy.com,discord.misarmy.com"

nginx -g "daemon on;"

# generate the certificate for the first time
# if necessary, and add https support to all sites
certbot \
    --nginx \
    --non-interactive \
    --agree-tos \
    --no-eff-email \
    --email misdocumeno@hotmail.com \
    -d "$DOMAINS"

nginx -s stop

# check certificates expiration every 24 hours
while true; do
    if curl -s https://misarmy.com > /dev/null; then
        certbot renew --quiet --deploy-hook "nginx -s reload"
        sleep 24h
    else
        sleep 1s
    fi
done &

nginx -g "daemon off;"