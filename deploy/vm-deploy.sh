#!/usr/bin/env bash
# Deploy a new API image on the VM, health-check it, and roll back to the
# previously running image if the new one is unhealthy. SSM runs this (no SSH).
#
# Env:
#   API_IMAGE  full ECR image ref incl. tag   (required)
#   REGISTRY   ECR registry host              (required, for docker login)
#   AWS_REGION defaults to ap-southeast-2
set -euo pipefail
cd /opt/castle-valves

: "${API_IMAGE:?API_IMAGE required}"
: "${REGISTRY:?REGISTRY required}"
: "${AWS_REGION:=ap-southeast-2}"

echo "==> Target image: $API_IMAGE"
aws ecr get-login-password --region "$AWS_REGION" \
  | docker login --username AWS --password-stdin "$REGISTRY"

# Remember what api is running now, so we can roll back to it.
PREV="$(docker inspect --format '{{.Config.Image}}' castle-valves-api-1 2>/dev/null || true)"
echo "==> Currently running: ${PREV:-<none>}"

export API_IMAGE
docker compose pull api
docker compose up -d api

# Poll every second so a container that comes up in 1s costs 1s, not 2s+.
health() {
  local tries="$1"
  for _ in $(seq 1 "$tries"); do
    if curl -fsS --max-time 3 http://localhost/health >/dev/null 2>&1; then return 0; fi
    sleep 1
  done
  return 1
}

if health 30; then
  echo "==> HEALTHY on $API_IMAGE"
  docker image prune -f >/dev/null 2>&1 || true
  exit 0
fi

echo "==> UNHEALTHY after deploying $API_IMAGE"
if [ -n "$PREV" ] && [ "$PREV" != "$API_IMAGE" ]; then
  echo "==> Rolling back to $PREV"
  export API_IMAGE="$PREV"
  docker compose up -d api
  if health 20; then
    echo "==> Rolled back and healthy on $PREV"
  else
    echo "==> WARNING: rollback to $PREV still unhealthy"
  fi
else
  echo "==> No previous image to roll back to"
fi
exit 1
