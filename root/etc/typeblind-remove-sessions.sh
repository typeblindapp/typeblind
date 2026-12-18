#!/usr/bin/env bash

find /var/lib/typeblind/sessions -type f -mtime +14 -exec rm {} \;
