"""Limity prób: zgadywanie haseł i zasypywanie kogoś mailami z resetem."""

import ipaddress
import math
import time
from threading import Lock

from fastapi import HTTPException, Request, status


class RateLimiter:
    """Liczy próby z ostatnich `window` sekund, osobno dla każdego klucza (np. konta).

    Liczniki są w pamięci procesu: restart je zeruje, a przy kilku procesach
    (uvicorn --workers) każdy liczyłby osobno, dlatego backend działa w jednym.
    """

    def __init__(self, window: int):
        self.window = window
        self._attempts: dict[tuple, list[float]] = {}  # klucz -> czasy prób od najstarszej
        self._next_cleanup = 0.0
        self._lock = Lock()  # FastAPI uruchamia endpointy równolegle w wątkach

    def hit(self, limits: dict[tuple, int]) -> None:
        """Zapisuje próbę pod każdym kluczem z `limits` (klucz -> ile prób wolno).

        Gdy któryś limit jest wyczerpany, nie zapisuje niczego i zgłasza 429.
        Wołać przed sprawdzeniem hasła, a nie po błędzie: inaczej wiele zapytań
        wysłanych naraz przeszłoby, zanim pierwsze z nich się zapisze.
        """
        now = time.monotonic()
        with self._lock:
            self._cleanup(now)
            recent = {key: [t for t in self._attempts.get(key, []) if t > now - self.window]
                      for key in limits}
            full = [times[0] for key, times in recent.items() if len(times) >= limits[key]]
            if full:
                raise _too_many_attempts(max(full) + self.window - now)
            for key, times in recent.items():
                self._attempts[key] = [*times, now]

    def undo(self, limits: dict[tuple, int]) -> None:
        """Oddaje ostatnią próbę, np. po udanym logowaniu."""
        with self._lock:
            for key in limits:
                if self._attempts.get(key):
                    self._attempts[key].pop()

    def _cleanup(self, now: float) -> None:
        # raz na okno wyrzucamy klucze bez świeżych prób, żeby pamięć nie rosła
        if now < self._next_cleanup:
            return
        self._attempts = {key: times for key, times in self._attempts.items()
                          if times and times[-1] > now - self.window}
        self._next_cleanup = now + self.window


def _too_many_attempts(wait: float) -> HTTPException:
    return HTTPException(
        status.HTTP_429_TOO_MANY_REQUESTS,
        f"Za dużo prób. Spróbuj ponownie za {math.ceil(wait / 60)} min",
        headers={"Retry-After": str(math.ceil(wait))},
    )


def client_ip(request: Request) -> str:
    """Adres, z którego przyszło zapytanie.

    Za reverse proxy uvicorn bierze go z X-Forwarded-For, ale tylko od proxy, któremu ufa
    (domyślnie 127.0.0.1, inne ustawia FORWARDED_ALLOW_IPS).
    """
    ip = ipaddress.ip_address(request.client.host)
    if ip.version == 6 and not ip.ipv4_mapped:
        # w IPv6 jedna osoba dostaje całą sieć /64, więc liczymy ją jako jeden adres
        return str(ipaddress.ip_network((ip, 64), strict=False))
    return str(ip)
