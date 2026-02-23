#!/bin/sh
set -e

# This script is executed by the official Postgres entrypoint when initializing a fresh data directory.
# It will run after 01_dumpdb.sql because of the lexical order of filenames.

echo "Applying stored functions from /docker-entrypoint-initdb.d/stored_functions to database 'timemanager_db'..."

for file in /docker-entrypoint-initdb.d/stored_functions/*.sql; do
  [ -e "$file" ] || { echo "No stored function files found, skipping."; exit 0; }
  echo "Running $file"
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname timemanager_db -f "$file"
  echo "Applied: $file"
done


echo "All stored functions applied."
