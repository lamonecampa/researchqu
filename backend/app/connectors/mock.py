from .base import SearchRequest, SocialConnector

class MockConnector(SocialConnector):
    """Development placeholder; never represents live provider data."""
    def __init__(self, platform: str):
        self.platform = platform

    async def validate_connection(self) -> bool:
        return False

    async def search_posts(self, request: SearchRequest):
        return [], None
