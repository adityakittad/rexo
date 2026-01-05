from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form, Depends, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'adityakittad23@gmail.com')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'Sneha@1054')
JWT_SECRET = os.environ.get('JWT_SECRET', 'rexora_media_secret_key_2025')
JWT_ALGORITHM = "HS256"

ADMIN_PASSWORD_HASH = bcrypt.hashpw(ADMIN_PASSWORD.encode('utf-8'), bcrypt.gensalt())

class AdminLogin(BaseModel):
    email: str
    password: str

class Project(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str = ""
    video_data: str
    thumbnail: str = ""
    category: str = "Project"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProjectCreate(BaseModel):
    title: str
    description: str = ""
    category: str = "Project"

class ProjectResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str
    thumbnail: str
    category: str
    created_at: str

def create_token(email: str) -> str:
    payload = {
        'email': email,
        'exp': datetime.now(timezone.utc) + timedelta(hours=24)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_token(authorization: str = Header(None)):
    if not authorization or not authorization.startswith('Bearer '):
        raise HTTPException(status_code=401, detail="Invalid authorization header")
    
    token = authorization.split(' ')[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

@api_router.post("/admin/login")
async def admin_login(login_data: AdminLogin):
    if login_data.email != ADMIN_EMAIL:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not bcrypt.checkpw(login_data.password.encode('utf-8'), ADMIN_PASSWORD_HASH):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(login_data.email)
    return {"token": token, "message": "Login successful"}

@api_router.get("/admin/verify")
async def verify_admin(payload: dict = Depends(verify_token)):
    return {"valid": True, "email": payload['email']}

@api_router.post("/projects", response_model=ProjectResponse)
async def create_project(
    title: str = Form(...),
    description: str = Form(""),
    category: str = Form("Project"),
    video: UploadFile = File(...),
    payload: dict = Depends(verify_token)
):
    video_content = await video.read()
    video_base64 = base64.b64encode(video_content).decode('utf-8')
    
    project_data = {
        "id": str(uuid.uuid4()),
        "title": title,
        "description": description,
        "video_data": video_base64,
        "thumbnail": "",
        "category": category,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.projects.insert_one(project_data)
    
    return ProjectResponse(
        id=project_data["id"],
        title=project_data["title"],
        description=project_data["description"],
        thumbnail=project_data["thumbnail"],
        category=project_data["category"],
        created_at=project_data["created_at"]
    )

@api_router.get("/projects", response_model=List[ProjectResponse])
async def get_projects():
    projects = await db.projects.find({}, {"_id": 0, "video_data": 0}).to_list(1000)
    return [ProjectResponse(**project) for project in projects]

@api_router.get("/projects/{project_id}")
async def get_project_video(project_id: str):
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"video_data": project.get("video_data", "")}

@api_router.put("/projects/{project_id}")
async def update_project(
    project_id: str,
    project_data: ProjectCreate,
    payload: dict = Depends(verify_token)
):
    update_data = {
        "title": project_data.title,
        "description": project_data.description,
        "category": project_data.category
    }
    
    result = await db.projects.update_one(
        {"id": project_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return {"message": "Project updated successfully"}

@api_router.delete("/projects/{project_id}")
async def delete_project(project_id: str, payload: dict = Depends(verify_token)):
    result = await db.projects.delete_one({"id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project deleted successfully"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()