from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import logging
import uuid
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from typing import List, Optional

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr


# ---------- Config ----------
MONGO_URL = os.environ['MONGO_URL']
DB_NAME = os.environ['DB_NAME']
JWT_SECRET = os.environ.get('JWT_SECRET', 'change-me')
JWT_ALGORITHM = 'HS256'
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'admin@portfolio.com')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'admin123')

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI(title="Portfolio CMS API")
api = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)


# ---------- Helpers ----------
def now_utc() -> str:
    return datetime.now(timezone.utc).isoformat()


def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode('utf-8'), hashed.encode('utf-8'))
    except Exception:
        return False


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


async def get_current_admin(
    request: Request,
    creds: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> dict:
    token = None
    if creds and creds.credentials:
        token = creds.credentials
    if not token:
        token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user.pop("_id", None)
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ---------- Models ----------
class LoginIn(BaseModel):
    email: EmailStr
    password: str


class Project(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str = ""
    category: str = "Branding"  # Branding | UI-UX | Graphic | Web
    tags: List[str] = []
    cover_image: str = ""  # base64 data URL or external URL
    gallery: List[str] = []
    external_link: str = ""
    featured: bool = False
    order: int = 0
    created_at: str = Field(default_factory=now_utc)
    updated_at: str = Field(default_factory=now_utc)


class ProjectIn(BaseModel):
    title: str
    description: str = ""
    category: str = "Branding"
    tags: List[str] = []
    cover_image: str = ""
    gallery: List[str] = []
    external_link: str = ""
    featured: bool = False
    order: int = 0


class Video(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str = ""
    category: str = "UGC Ad"  # UGC Ad | Product Video | Motion | Reel
    video_url: str = ""  # YouTube URL / Vimeo URL / .mp4 URL
    thumbnail: str = ""  # optional override; auto-derived for YouTube
    tags: List[str] = []
    external_link: str = ""
    featured: bool = False
    order: int = 0
    created_at: str = Field(default_factory=now_utc)
    updated_at: str = Field(default_factory=now_utc)


class VideoIn(BaseModel):
    title: str
    description: str = ""
    category: str = "UGC Ad"
    video_url: str = ""
    thumbnail: str = ""
    tags: List[str] = []
    external_link: str = ""
    featured: bool = False
    order: int = 0


class ContactIn(BaseModel):
    name: str
    email: EmailStr
    message: str


class ContactMsg(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    message: str
    read: bool = False
    created_at: str = Field(default_factory=now_utc)


class Settings(BaseModel):
    name: str = "Your Name"
    role: str = "Independent Designer"
    tagline: str = "Graphic & UI/UX Designer"
    hero_intro: str = "I craft distinctive brand identities and product experiences that make freelance clients and recruiters stop scrolling."
    about: str = "I'm an independent designer working at the intersection of visual identity, editorial systems, and product interfaces. Available for freelance briefs and full-time roles."
    email: str = "hello@example.com"
    whatsapp: str = "+911234567890"
    location: str = "Remote / Worldwide"
    social_instagram: str = ""
    social_linkedin: str = ""
    social_dribbble: str = ""
    social_behance: str = ""
    skills: List[dict] = [
        {"name": "Brand Identity", "level": 92},
        {"name": "UI / UX Design", "level": 95},
        {"name": "Web Design", "level": 88},
        {"name": "Typography", "level": 90},
        {"name": "Motion Design", "level": 72},
        {"name": "Illustration", "level": 78},
    ]
    tools: List[str] = [
        "Figma", "Photoshop", "Illustrator", "After Effects",
        "Framer", "Webflow", "Notion", "Blender",
    ]


class SettingsIn(Settings):
    pass


# ---------- Startup ----------
@app.on_event("startup")
async def startup():
    # Indexes
    await db.users.create_index("email", unique=True)
    await db.projects.create_index("id", unique=True)
    await db.projects.create_index("order")
    await db.contacts.create_index("id", unique=True)
    await db.videos.create_index("id", unique=True)

    # Seed / update admin — enforce single admin matching .env
    admin_email = ADMIN_EMAIL.lower().strip()
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password_hash": hash_password(ADMIN_PASSWORD),
            "name": "Admin",
            "role": "admin",
            "created_at": now_utc(),
        })
    elif not verify_password(ADMIN_PASSWORD, existing.get("password_hash", "")):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(ADMIN_PASSWORD)}},
        )
    # Remove any stale admin users (e.g. previous ADMIN_EMAIL values)
    await db.users.delete_many({"role": "admin", "email": {"$ne": admin_email}})

    # Seed settings
    existing_settings = await db.settings.find_one({"_id": "site"})
    if not existing_settings:
        default = Settings().model_dump()
        default["_id"] = "site"
        await db.settings.insert_one(default)

    # Seed sample projects only if none exist
    count = await db.projects.count_documents({})
    if count == 0:
        samples = [
            {
                "title": "Meridian — Brand Identity",
                "description": "A complete visual identity system for a boutique architecture studio, spanning typography, print collateral and digital touchpoints.",
                "category": "Branding",
                "tags": ["Identity", "Print", "Typography"],
                "cover_image": "https://images.unsplash.com/photo-1516131206008-dd041a9764fd?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODF8MHwxfHNlYXJjaHwxfHxncmFwaGljJTIwZGVzaWduJTIwYnJhbmRpbmclMjBtb2NrdXB8ZW58MHx8fHwxNzgzNzk4Nzc2fDA&ixlib=rb-4.1.0&q=85",
                "gallery": [],
                "external_link": "",
                "featured": True,
                "order": 1,
            },
            {
                "title": "Lumen — Mobile App",
                "description": "Product design for a wellness journaling app: end-to-end user flows, motion prototypes, and a soft, tactile visual system.",
                "category": "UI-UX",
                "tags": ["Mobile", "Product", "Design System"],
                "cover_image": "https://images.unsplash.com/photo-1767449356630-c60094b1d1b4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzZ8MHwxfHNlYXJjaHwzfHxtb2JpbGUlMjBhcHAlMjB1aSUyMGRhc2hib2FyZCUyMG1vY2t1cHxlbnwwfHx8fDE3ODM3OTg3NzZ8MA&ixlib=rb-4.1.0&q=85",
                "gallery": [],
                "external_link": "",
                "featured": True,
                "order": 2,
            },
            {
                "title": "Kindred — Editorial",
                "description": "Editorial layout and cover design for an independent zine exploring emerging craft communities.",
                "category": "Graphic",
                "tags": ["Editorial", "Print", "Layout"],
                "cover_image": "https://images.unsplash.com/photo-1534670007418-fbb7f6cf32c3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODF8MHwxfHNlYXJjaHwyfHxncmFwaGljJTIwZGVzaWduJTIwYnJhbmRpbmclMjBtb2NrdXB8ZW58MHx8fHwxNzgzNzk4Nzc2fDA&ixlib=rb-4.1.0&q=85",
                "gallery": [],
                "external_link": "",
                "featured": False,
                "order": 3,
            },
            {
                "title": "Sable Studio — Website",
                "description": "Full website design and interaction system for a modern design studio: bold typography, tactile motion, and a considered content model.",
                "category": "Web",
                "tags": ["Website", "Design", "Interaction"],
                "cover_image": "https://images.unsplash.com/photo-1706700392642-dee59f678a09?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzZ8MHwxfHNlYXJjaHw0fHxtb2JpbGUlMjBhcHAlMjB1aSUyMGRhc2hib2FyZCUyMG1vY2t1cHxlbnwwfHx8fDE3ODM3OTg3NzZ8MA&ixlib=rb-4.1.0&q=85",
                "gallery": [],
                "external_link": "",
                "featured": True,
                "order": 4,
            },
        ]
        for s in samples:
            p = Project(**s).model_dump()
            await db.projects.insert_one(p)

    # Seed sample videos if none
    v_count = await db.videos.count_documents({})
    if v_count == 0:
        v_samples = [
            {
                "title": "Glow Skincare — UGC Ad",
                "description": "A 30-second AI-generated UGC ad for a skincare launch. Scripted, storyboarded and produced end-to-end.",
                "category": "UGC Ad",
                "video_url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
                "thumbnail": "",
                "tags": ["AI UGC", "Beauty", "Short-form"],
                "featured": True,
                "order": 1,
            },
            {
                "title": "Orbital Headphones — Product Video",
                "description": "Cinematic product film — motion, sound design and colour grade for a premium audio brand.",
                "category": "Product Video",
                "video_url": "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
                "thumbnail": "",
                "tags": ["Product", "Cinematic", "Motion"],
                "featured": True,
                "order": 2,
            },
            {
                "title": "Kindred App — Motion Reel",
                "description": "A 60-second motion reel showcasing the UX interactions and micro-animations of a wellness app.",
                "category": "Motion",
                "video_url": "https://www.youtube.com/watch?v=ScMzIvxBSi4",
                "thumbnail": "",
                "tags": ["Motion", "UI", "Reel"],
                "featured": False,
                "order": 3,
            },
        ]
        for s in v_samples:
            v = Video(**s).model_dump()
            await db.videos.insert_one(v)


@app.on_event("shutdown")
async def shutdown():
    client.close()


# ---------- Public routes ----------
@api.get("/")
async def root():
    return {"message": "Portfolio API", "ok": True}


@api.get("/settings")
async def get_settings():
    doc = await db.settings.find_one({"_id": "site"}) or {}
    doc.pop("_id", None)
    return {**Settings().model_dump(), **doc}


@api.get("/projects", response_model=List[Project])
async def list_projects(category: Optional[str] = None):
    q = {}
    if category and category.lower() != "all":
        q["category"] = category
    docs = await db.projects.find(q, {"_id": 0}).sort("order", 1).to_list(500)
    return docs


@api.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str):
    doc = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Project not found")
    return doc


@api.post("/contact")
async def create_contact(payload: ContactIn):
    msg = ContactMsg(**payload.model_dump())
    await db.contacts.insert_one(msg.model_dump())
    return {"ok": True, "id": msg.id}


@api.get("/videos", response_model=List[Video])
async def list_videos(category: Optional[str] = None):
    q = {}
    if category and category.lower() != "all":
        q["category"] = category
    docs = await db.videos.find(q, {"_id": 0}).sort("order", 1).to_list(500)
    return docs


@api.get("/videos/{video_id}", response_model=Video)
async def get_video(video_id: str):
    doc = await db.videos.find_one({"id": video_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Video not found")
    return doc


# ---------- Auth ----------
@api.post("/auth/login")
async def login(payload: LoginIn):
    email = payload.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user["id"], email)
    return {
        "token": token,
        "user": {"id": user["id"], "email": email, "name": user.get("name", "Admin"), "role": user.get("role", "admin")},
    }


@api.get("/auth/me")
async def me(current=Depends(get_current_admin)):
    return current


@api.post("/auth/logout")
async def logout():
    return {"ok": True}


# ---------- Admin routes ----------
@api.get("/admin/projects", response_model=List[Project])
async def admin_list_projects(current=Depends(get_current_admin)):
    docs = await db.projects.find({}, {"_id": 0}).sort("order", 1).to_list(500)
    return docs


@api.post("/admin/projects", response_model=Project)
async def admin_create_project(payload: ProjectIn, current=Depends(get_current_admin)):
    p = Project(**payload.model_dump())
    await db.projects.insert_one(p.model_dump())
    return p


@api.put("/admin/projects/{project_id}", response_model=Project)
async def admin_update_project(project_id: str, payload: ProjectIn, current=Depends(get_current_admin)):
    existing = await db.projects.find_one({"id": project_id})
    if not existing:
        raise HTTPException(404, "Project not found")
    updates = payload.model_dump()
    updates["updated_at"] = now_utc()
    await db.projects.update_one({"id": project_id}, {"$set": updates})
    doc = await db.projects.find_one({"id": project_id}, {"_id": 0})
    return doc


@api.delete("/admin/projects/{project_id}")
async def admin_delete_project(project_id: str, current=Depends(get_current_admin)):
    res = await db.projects.delete_one({"id": project_id})
    if res.deleted_count == 0:
        raise HTTPException(404, "Project not found")
    return {"ok": True}


@api.get("/admin/contacts", response_model=List[ContactMsg])
async def admin_list_contacts(current=Depends(get_current_admin)):
    docs = await db.contacts.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


@api.delete("/admin/contacts/{contact_id}")
async def admin_delete_contact(contact_id: str, current=Depends(get_current_admin)):
    res = await db.contacts.delete_one({"id": contact_id})
    if res.deleted_count == 0:
        raise HTTPException(404, "Contact not found")
    return {"ok": True}


@api.put("/admin/settings")
async def admin_update_settings(payload: SettingsIn, current=Depends(get_current_admin)):
    doc = payload.model_dump()
    doc["_id"] = "site"
    await db.settings.replace_one({"_id": "site"}, doc, upsert=True)
    doc.pop("_id", None)
    return doc


@api.get("/admin/videos", response_model=List[Video])
async def admin_list_videos(current=Depends(get_current_admin)):
    docs = await db.videos.find({}, {"_id": 0}).sort("order", 1).to_list(500)
    return docs


@api.post("/admin/videos", response_model=Video)
async def admin_create_video(payload: VideoIn, current=Depends(get_current_admin)):
    v = Video(**payload.model_dump())
    await db.videos.insert_one(v.model_dump())
    return v


@api.put("/admin/videos/{video_id}", response_model=Video)
async def admin_update_video(video_id: str, payload: VideoIn, current=Depends(get_current_admin)):
    existing = await db.videos.find_one({"id": video_id})
    if not existing:
        raise HTTPException(404, "Video not found")
    updates = payload.model_dump()
    updates["updated_at"] = now_utc()
    await db.videos.update_one({"id": video_id}, {"$set": updates})
    doc = await db.videos.find_one({"id": video_id}, {"_id": 0})
    return doc


@api.delete("/admin/videos/{video_id}")
async def admin_delete_video(video_id: str, current=Depends(get_current_admin)):
    res = await db.videos.delete_one({"id": video_id})
    if res.deleted_count == 0:
        raise HTTPException(404, "Video not found")
    return {"ok": True}


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)
