#!/bin/bash
set -e

docker-compose run --rm api alembic upgrade head

docker-compose up --build