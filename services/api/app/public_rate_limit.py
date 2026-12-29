"""Per-client sliding-window limiter for unauthenticated public POST endpoints.

In-process (per worker): bounds abuse from one client without a DB round-trip.
The client key never trusts raw X-Forwarded-For: it reuses auth._client_ip, which
honours the header only when AUTH_TRUST_PROXY_HEADERS is explicitly enabled.
Disable with PUBLIC_RATE_LIMIT_ENABLED=false (tests only).
"""
import os
import time
from collections import deque

from fastapi import HTTPException, Request

from .auth import _client_ip

ENABLED = os.environ.get("PUBLIC_RATE_LIMIT_ENABLED", "true").lower() not in {"0", "false", "no"}
MAX_KEYS = 20000
_hits: dict[str, deque] = {}


def public_rate_limit(scope: str, limit: int, window_seconds: int):
    async def dependency(request: Request) -> None:
        if not ENABLED:
            return
        now = time.monotonic()
        key = f"{scope}:{_client_ip(request)}"
        bucket = _hits.get(key)
        if bucket is None:
            if len(_hits) >= MAX_KEYS:
                for stale in [k for k, v in _hits.items() if not v or now - v[-1] > window_seconds]:
                    _hits.pop(stale, None)
                if len(_hits) >= MAX_KEYS:
                    raise HTTPException(status_code=429, detail={"code": "RATE_LIMITED"}, headers={"Retry-After": str(window_seconds)})
            bucket = _hits.setdefault(key, deque())
        while bucket and now - bucket[0] > window_seconds:
            bucket.popleft()
        if len(bucket) >= limit:
            retry = max(1, int(window_seconds - (now - bucket[0])))
            raise HTTPException(status_code=429, detail={"code": "RATE_LIMITED"}, headers={"Retry-After": str(retry)})
        bucket.append(now)

    return dependency
