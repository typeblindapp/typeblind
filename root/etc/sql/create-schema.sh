#!/usr/bin/env bash

mysql -v -u root -D typeblind < "$(dirname $0)/create-schema.sql"
