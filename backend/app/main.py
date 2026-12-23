from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Social Research Hub API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "social-research-hub-api"}

@app.get("/api/v1/connectors")
async def connectors() -> dict:
    return {"connectors": [
        {"platform": "threads", "status": "not_configured"},
        {"platform": "instagram", "status": "not_configured"},
        {"platform": "x", "status": "not_configured"},
    ]}
