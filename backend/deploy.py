from pathlib import Path
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from main import app as api

app = FastAPI()

DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"

app.mount("/api", api)

app.mount(
    "/assets",
    StaticFiles(directory=DIST / "assets"),
    name="assets"
)

@app.get("/")
@app.get("/history")
async def frontend():
    return FileResponse(DIST / "index.html")
