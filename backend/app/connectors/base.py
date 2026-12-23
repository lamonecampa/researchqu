from abc import ABC, abstractmethod
from dataclasses import dataclass
from datetime import datetime
from typing import Literal

Platform = Literal["threads", "instagram", "x"]

@dataclass
class SearchRequest:
    query: str
    since: datetime | None = None
    until: datetime | None = None
    language: str | None = None
    cursor: str | None = None
    limit: int = 50

@dataclass
class NormalizedPost:
    platform: Platform
    platform_post_id: str
    text: str | None
    published_at: datetime | None
    url: str | None
    metadata: dict

class SocialConnector(ABC):
    platform: Platform

    @abstractmethod
    async def validate_connection(self) -> bool:
        raise NotImplementedError

    @abstractmethod
    async def search_posts(self, request: SearchRequest):
        raise NotImplementedError
