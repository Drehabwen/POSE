from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import analyze, history, health

app = FastAPI(
    title="POSE API",
    description="AI 体态评估助手后端服务",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, tags=["health"])
app.include_router(analyze.router, prefix="/api/v1", tags=["analyze"])
app.include_router(history.router, prefix="/api/v1", tags=["history"])


@app.get("/")
async def root():
    return {"message": "POSE API is running"}
