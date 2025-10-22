from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta
import uuid
import json

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

users_db = {}
social_accounts_db = {}
videos_db = {}
schedules_db = {}
ai_templates_db = {}

class User(BaseModel):
    id: Optional[str] = None
    email: str
    name: str
    created_at: Optional[datetime] = None

class SocialAccount(BaseModel):
    id: Optional[str] = None
    user_id: str
    platform: str  # tiktok, facebook, instagram, youtube
    account_name: str
    chrome_profile_id: str
    is_active: bool = True
    created_at: Optional[datetime] = None

class Video(BaseModel):
    id: Optional[str] = None
    user_id: str
    title: str
    description: Optional[str] = None
    file_path: Optional[str] = None
    thumbnail_path: Optional[str] = None
    duration: Optional[int] = None
    status: str = "pending"  # pending, processing, ready, uploaded, failed
    ai_generated: bool = False
    created_at: Optional[datetime] = None

class VideoUploadRequest(BaseModel):
    video_id: str
    account_ids: List[str]
    scheduled_time: Optional[datetime] = None

class AIVideoTemplate(BaseModel):
    id: Optional[str] = None
    user_id: str
    name: str
    prompt: str
    style: str
    duration: int
    music_preference: Optional[str] = None
    created_at: Optional[datetime] = None

class Schedule(BaseModel):
    id: Optional[str] = None
    user_id: str
    account_id: str
    video_id: Optional[str] = None
    scheduled_time: datetime
    status: str = "pending"  # pending, completed, failed
    ai_template_id: Optional[str] = None
    auto_generate: bool = False
    created_at: Optional[datetime] = None

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.post("/api/users")
async def create_user(user: User):
    user.id = str(uuid.uuid4())
    user.created_at = datetime.now()
    users_db[user.id] = user.dict()
    return user

@app.get("/api/users/{user_id}")
async def get_user(user_id: str):
    if user_id not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    return users_db[user_id]

@app.get("/api/users")
async def list_users():
    return list(users_db.values())

@app.post("/api/social-accounts")
async def create_social_account(account: SocialAccount):
    if account.user_id not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    account.id = str(uuid.uuid4())
    account.created_at = datetime.now()
    social_accounts_db[account.id] = account.dict()
    return account

@app.get("/api/social-accounts/user/{user_id}")
async def get_user_social_accounts(user_id: str):
    accounts = [acc for acc in social_accounts_db.values() if acc["user_id"] == user_id]
    return accounts

@app.get("/api/social-accounts/{account_id}")
async def get_social_account(account_id: str):
    if account_id not in social_accounts_db:
        raise HTTPException(status_code=404, detail="Social account not found")
    return social_accounts_db[account_id]

@app.put("/api/social-accounts/{account_id}")
async def update_social_account(account_id: str, account: SocialAccount):
    if account_id not in social_accounts_db:
        raise HTTPException(status_code=404, detail="Social account not found")
    
    account.id = account_id
    social_accounts_db[account_id] = account.dict()
    return account

@app.delete("/api/social-accounts/{account_id}")
async def delete_social_account(account_id: str):
    if account_id not in social_accounts_db:
        raise HTTPException(status_code=404, detail="Social account not found")
    
    del social_accounts_db[account_id]
    return {"message": "Social account deleted"}

@app.post("/api/videos")
async def create_video(video: Video):
    if video.user_id not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    video.id = str(uuid.uuid4())
    video.created_at = datetime.now()
    videos_db[video.id] = video.dict()
    return video

@app.get("/api/videos/user/{user_id}")
async def get_user_videos(user_id: str):
    videos = [vid for vid in videos_db.values() if vid["user_id"] == user_id]
    return videos

@app.get("/api/videos/{video_id}")
async def get_video(video_id: str):
    if video_id not in videos_db:
        raise HTTPException(status_code=404, detail="Video not found")
    return videos_db[video_id]

@app.put("/api/videos/{video_id}")
async def update_video(video_id: str, video: Video):
    if video_id not in videos_db:
        raise HTTPException(status_code=404, detail="Video not found")
    
    video.id = video_id
    videos_db[video_id] = video.dict()
    return video

@app.delete("/api/videos/{video_id}")
async def delete_video(video_id: str):
    if video_id not in videos_db:
        raise HTTPException(status_code=404, detail="Video not found")
    
    del videos_db[video_id]
    return {"message": "Video deleted"}

@app.post("/api/videos/upload")
async def upload_video(request: VideoUploadRequest):
    if request.video_id not in videos_db:
        raise HTTPException(status_code=404, detail="Video not found")
    
    video = videos_db[request.video_id]
    
    for account_id in request.account_ids:
        if account_id not in social_accounts_db:
            raise HTTPException(status_code=404, detail=f"Social account {account_id} not found")
        
        schedule = Schedule(
            user_id=video["user_id"],
            account_id=account_id,
            video_id=request.video_id,
            scheduled_time=request.scheduled_time or datetime.now(),
            status="pending"
        )
        schedule.id = str(uuid.uuid4())
        schedule.created_at = datetime.now()
        schedules_db[schedule.id] = schedule.dict()
    
    return {"message": "Video scheduled for upload", "schedules": len(request.account_ids)}

@app.post("/api/ai-templates")
async def create_ai_template(template: AIVideoTemplate):
    if template.user_id not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    template.id = str(uuid.uuid4())
    template.created_at = datetime.now()
    ai_templates_db[template.id] = template.dict()
    return template

@app.get("/api/ai-templates/user/{user_id}")
async def get_user_ai_templates(user_id: str):
    templates = [tmpl for tmpl in ai_templates_db.values() if tmpl["user_id"] == user_id]
    return templates

@app.get("/api/ai-templates/{template_id}")
async def get_ai_template(template_id: str):
    if template_id not in ai_templates_db:
        raise HTTPException(status_code=404, detail="AI template not found")
    return ai_templates_db[template_id]

@app.post("/api/ai-templates/{template_id}/generate")
async def generate_video_from_template(template_id: str):
    if template_id not in ai_templates_db:
        raise HTTPException(status_code=404, detail="AI template not found")
    
    template = ai_templates_db[template_id]
    
    video = Video(
        user_id=template["user_id"],
        title=f"AI Generated - {template['name']}",
        description=f"Generated from template: {template['prompt']}",
        status="processing",
        ai_generated=True
    )
    video.id = str(uuid.uuid4())
    video.created_at = datetime.now()
    videos_db[video.id] = video.dict()
    
    return {"message": "Video generation started", "video_id": video.id}

@app.post("/api/schedules")
async def create_schedule(schedule: Schedule):
    if schedule.user_id not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    if schedule.account_id not in social_accounts_db:
        raise HTTPException(status_code=404, detail="Social account not found")
    
    schedule.id = str(uuid.uuid4())
    schedule.created_at = datetime.now()
    schedules_db[schedule.id] = schedule.dict()
    return schedule

@app.get("/api/schedules/user/{user_id}")
async def get_user_schedules(user_id: str):
    schedules = [sch for sch in schedules_db.values() if sch["user_id"] == user_id]
    return schedules

@app.get("/api/schedules/account/{account_id}")
async def get_account_schedules(account_id: str):
    schedules = [sch for sch in schedules_db.values() if sch["account_id"] == account_id]
    return schedules

@app.get("/api/schedules/{schedule_id}")
async def get_schedule(schedule_id: str):
    if schedule_id not in schedules_db:
        raise HTTPException(status_code=404, detail="Schedule not found")
    return schedules_db[schedule_id]

@app.put("/api/schedules/{schedule_id}")
async def update_schedule(schedule_id: str, schedule: Schedule):
    if schedule_id not in schedules_db:
        raise HTTPException(status_code=404, detail="Schedule not found")
    
    schedule.id = schedule_id
    schedules_db[schedule_id] = schedule.dict()
    return schedule

@app.delete("/api/schedules/{schedule_id}")
async def delete_schedule(schedule_id: str):
    if schedule_id not in schedules_db:
        raise HTTPException(status_code=404, detail="Schedule not found")
    
    del schedules_db[schedule_id]
    return {"message": "Schedule deleted"}

@app.get("/api/dashboard/stats/{user_id}")
async def get_dashboard_stats(user_id: str):
    if user_id not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_videos = [vid for vid in videos_db.values() if vid["user_id"] == user_id]
    user_accounts = [acc for acc in social_accounts_db.values() if acc["user_id"] == user_id]
    user_schedules = [sch for sch in schedules_db.values() if sch["user_id"] == user_id]
    
    return {
        "total_videos": len(user_videos),
        "total_accounts": len(user_accounts),
        "pending_uploads": len([s for s in user_schedules if s["status"] == "pending"]),
        "completed_uploads": len([s for s in user_schedules if s["status"] == "completed"]),
        "ai_generated_videos": len([v for v in user_videos if v["ai_generated"]]),
        "active_accounts": len([a for a in user_accounts if a["is_active"]])
    }
