"""Sliding-window limits for public requests, local to one API worker.

The demo runs one worker. Counters reset on restart and are not shared across
replicas. Use the existing auth proxy policy for the coarse client address.
"""
import math
import os
import time
from collections import deque
from dataclasses import dataclass, field
from threading import Lock

from fastapi import HTTPException, Request

from .auth import _client_ip

ENABLED = os.environ.get("PUBLIC_RATE_LIMIT_ENABLED", "true").lower() not in {"0", "false", "no"}
MAX_KEYS = 20000


@dataclass
class Bucket:
    window_seconds: int
    hits: deque[float] = field(default_factory=deque)


_hits: dict[str, Bucket] = {}
_lock = Lock()


def _limited(seconds: float) -> HTTPException:
    return HTTPException(
        status_code=429,
        detail={"code": "RATE_LIMITED"},
        headers={"Retry-After": str(max(1, math.ceil(seconds)))},
    )


def consume_limits(limits: tuple[tuple[str, int, int], ...]) -> None:
    """Check and charge all given buckets atomically, or charge none."""
    if not ENABLED:
        return
    with _lock:
        now = time.monotonic()
        missing = sum(key not in _hits for key, _, _ in limits)
        if len(_hits) + missing > MAX_KEYS:
            expired = [
                key for key, bucket in _hits.items()
                if not bucket.hits or now - bucket.hits[-1] >= bucket.window_seconds
            ]
            for key in expired:
                del _hits[key]
            missing = sum(key not in _hits for key, _, _ in limits)
            if len(_hits) + missing > MAX_KEYS:
                retry = min(
                    bucket.hits[-1] + bucket.window_seconds - now for bucket in _hits.values()
                )
                raise _limited(retry)
        for key, limit, window_seconds in limits:
            bucket = _hits.get(key)
            if bucket is None:
                continue
            while bucket.hits and now - bucket.hits[0] >= bucket.window_seconds:
                bucket.hits.popleft()
            if len(bucket.hits) >= limit:
                raise _limited(bucket.hits[0] + bucket.window_seconds - now)
        for key, _, window_seconds in limits:
            bucket = _hits.get(key)
            if bucket is None:
                bucket = Bucket(window_seconds)
                _hits[key] = bucket
            bucket.hits.append(now)


def public_rate_limit(scope: str, limit: int, window_seconds: int):
    async def dependency(request: Request) -> None:
        consume_limits(((f"{scope}:{_client_ip(request)}", limit, window_seconds),))

    return dependency


async def guest_request_early_limit(request: Request) -> None:
    # A shared proxy peer can carry a burst of four rooms' complete 30-request
    # budgets. Allow two such peer bursts before the endpoint-wide budget trips.
    consume_limits((
        (f"guest_request:peer:{_client_ip(request)}", 120, 60),
        ("guest_request:process", 240, 60),
    ))


def consume_guest_room_limit(property_id, stay_id, room_id) -> None:
    consume_limits(((f"guest_request:room:{property_id}:{stay_id}:{room_id}", 30, 600),))
