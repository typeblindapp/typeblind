#!/usr/bin/env bash

if [[ "$(id -u)" != "0" ]]; then
    echo "This script must be run as root." 1>&2
    exit 1
fi

function install_service() {
    cp /opt/typeblind/etc/$1 /etc/systemd/system/$1
    systemctl enable $1
}

function report_service() {
    echo $1 $(systemctl is-active $1)
}

function configure_nginx() {
    rm -fr /etc/nginx/*
    mkdir -p /etc/nginx/{conf.d,modules-{available,enabled},sites-{available,enabled}}
    cp -r /opt/typeblind/etc/nginx/* /etc/nginx/
}

function install_binary() {
    ln -s -f /opt/typeblind/typeblind.js /usr/bin/typeblind
}

install_binary

install_service typeblind.service
install_service typeblind-backup-database.service
install_service typeblind-backup-database.timer
install_service typeblind-remove-sessions.service
install_service typeblind-remove-sessions.timer

configure_nginx

systemctl restart mysql.service
systemctl restart nginx.service
systemctl restart typeblind.service

report_service mysql.service
report_service nginx.service
report_service typeblind.service
report_service typeblind-backup-database.service
report_service typeblind-backup-database.timer
report_service typeblind-remove-sessions.service
report_service typeblind-remove-sessions.timer
