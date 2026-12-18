#!/usr/bin/env bash

# To restore the database:
# $ cat dumpfilename.sql | mysql -u root typeblind
# or
# $ bzcat dumpfilename.sql.bz2 | mysql -u root typeblind

mysqldump -u root typeblind | bzip2 -c > /var/lib/typeblind/backups/database.sql.bz2
