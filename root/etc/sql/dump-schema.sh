#!/usr/bin/env bash

mysqldump -u typeblind \
    --verbose \
    --no-data \
    typeblind | sed 's/ AUTO_INCREMENT=[0-9]*//g' > "$(dirname $0)/create-schema.sql"
