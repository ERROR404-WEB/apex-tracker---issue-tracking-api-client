from fastapi import FastAPI
from app.routes.issues import router as issues_router
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI()
app.include_router(issues_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True
)