#!/usr/bin/env bash

if [[ "$(id -u)" != "0" ]]; then
    echo "This script must be run as root." 1>&2
    exit 1
fi

mkdir -p /etc/typeblind

chown -R root:root /etc/typeblind

mkdir -p /var/lib/typeblind
mkdir -p /var/lib/typeblind/backups
mkdir -p /var/lib/typeblind/sessions
mkdir -p /var/lib/typeblind/user_settings
mkdir -p /var/lib/typeblind/user_stats

chown -R www-data:www-data /var/lib/typeblind
chmod -R u=rwX,g=rX,o=rX /var/lib/typeblind
