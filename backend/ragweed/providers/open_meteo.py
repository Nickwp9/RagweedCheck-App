from datetime import datetime, timedelta, timezone
import math
import openmeteo_requests
import requests_cache
from retry_requests import retry
from ragweed.models import HourlyPoint

API_URL = "https://air-quality-api.open-meteo.com/v1/air-quality"


class OpenMeteoProvider:
    def __init__(self, tz: str = "Europe/Chisinau", cache_seconds: int = 3600):
        session = requests_cache.CachedSession(".cache", expire_after=cache_seconds)
        self.client = openmeteo_requests.Client(session=retry(session, retries=3, backoff_factor=0.2))
        self.tz = tz

    def fetch(self, lat: float, lon: float, days: int) -> list[HourlyPoint]:
        params = {"latitude": round(lat, 1), "longitude": round(lon, 1), "hourly": "ragweed_pollen",
                  "forecast_days": days, "timezone": self.tz}
        hourly = self.client.weather_api(API_URL, params=params)[0].Hourly()
        values = hourly.Variables(0).ValuesAsNumpy()
        start = datetime.fromtimestamp(hourly.Time(), tz=timezone.utc)
        step = timedelta(seconds=hourly.Interval())
        return [HourlyPoint(start + i * step, None if math.isnan(v) else float(v)) for i, v in enumerate(values)]