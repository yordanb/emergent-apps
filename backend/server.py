from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="DailySync API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ==================== Models ====================

class Activity(BaseModel):
    """Activity model for daily journal entries"""
    id: str
    title: str
    description: str
    timestamp: str
    imageBase64: Optional[str] = None
    isSynced: bool = True
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None

class ActivityCreate(BaseModel):
    """Model for creating a new activity"""
    id: str
    title: str
    description: str
    timestamp: str
    imageBase64: Optional[str] = None
    isSynced: Optional[bool] = True

class ActivityUpdate(BaseModel):
    """Model for updating an activity"""
    title: Optional[str] = None
    description: Optional[str] = None
    timestamp: Optional[str] = None
    imageBase64: Optional[str] = None
    isSynced: Optional[bool] = None

class SyncRequest(BaseModel):
    """Model for syncing multiple activities"""
    activities: List[ActivityCreate]

class SyncResponse(BaseModel):
    """Response for sync operation"""
    synced: int
    failed: int
    message: str

# ==================== Helper Functions ====================

def activity_helper(activity) -> dict:
    """Convert MongoDB document to Activity dict"""
    return {
        "id": activity["id"],
        "title": activity["title"],
        "description": activity["description"],
        "timestamp": activity["timestamp"],
        "imageBase64": activity.get("imageBase64"),
        "isSynced": activity.get("isSynced", True),
        "createdAt": activity.get("createdAt"),
        "updatedAt": activity.get("updatedAt")
    }

# ==================== API Routes ====================

@api_router.get("/")
async def root():
    """Health check endpoint"""
    return {"message": "DailySync API is running", "version": "1.0.0"}

@api_router.post("/activities", response_model=Activity)
async def create_activity(activity: ActivityCreate):
    """Create a new activity"""
    try:
        activity_dict = activity.dict()
        activity_dict["createdAt"] = datetime.utcnow().isoformat()
        activity_dict["updatedAt"] = datetime.utcnow().isoformat()
        
        # Check if activity with this ID already exists
        existing = await db.activities.find_one({"id": activity_dict["id"]})
        if existing:
            # Update existing activity
            await db.activities.update_one(
                {"id": activity_dict["id"]},
                {"$set": activity_dict}
            )
        else:
            # Insert new activity
            await db.activities.insert_one(activity_dict)
        
        return activity_dict
    except Exception as e:
        logging.error(f"Error creating activity: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/activities", response_model=List[Activity])
async def get_all_activities():
    """Get all activities, sorted by timestamp descending"""
    try:
        activities = await db.activities.find().sort("timestamp", -1).to_list(1000)
        return [activity_helper(activity) for activity in activities]
    except Exception as e:
        logging.error(f"Error fetching activities: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/activities/{activity_id}", response_model=Activity)
async def get_activity(activity_id: str):
    """Get a single activity by ID"""
    try:
        activity = await db.activities.find_one({"id": activity_id})
        if activity:
            return activity_helper(activity)
        raise HTTPException(status_code=404, detail="Activity not found")
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error fetching activity: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.put("/activities/{activity_id}", response_model=Activity)
async def update_activity(activity_id: str, activity: ActivityUpdate):
    """Update an existing activity"""
    try:
        update_data = {k: v for k, v in activity.dict().items() if v is not None}
        update_data["updatedAt"] = datetime.utcnow().isoformat()
        
        result = await db.activities.update_one(
            {"id": activity_id},
            {"$set": update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Activity not found")
        
        updated_activity = await db.activities.find_one({"id": activity_id})
        return activity_helper(updated_activity)
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error updating activity: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.delete("/activities/{activity_id}")
async def delete_activity(activity_id: str):
    """Delete an activity"""
    try:
        result = await db.activities.delete_one({"id": activity_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Activity not found")
        return {"message": "Activity deleted successfully", "id": activity_id}
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error deleting activity: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/sync", response_model=SyncResponse)
async def sync_activities(sync_request: SyncRequest):
    """Sync multiple activities from local storage to cloud"""
    try:
        synced = 0
        failed = 0
        
        for activity_data in sync_request.activities:
            try:
                activity_dict = activity_data.dict()
                activity_dict["isSynced"] = True
                activity_dict["updatedAt"] = datetime.utcnow().isoformat()
                
                # Check if activity exists
                existing = await db.activities.find_one({"id": activity_dict["id"]})
                if existing:
                    # Update existing
                    await db.activities.update_one(
                        {"id": activity_dict["id"]},
                        {"$set": activity_dict}
                    )
                else:
                    # Insert new
                    activity_dict["createdAt"] = activity_dict.get("createdAt", datetime.utcnow().isoformat())
                    await db.activities.insert_one(activity_dict)
                
                synced += 1
            except Exception as e:
                logging.error(f"Error syncing activity {activity_data.id}: {str(e)}")
                failed += 1
        
        return SyncResponse(
            synced=synced,
            failed=failed,
            message=f"Successfully synced {synced} activities, {failed} failed"
        )
    except Exception as e:
        logging.error(f"Error in sync operation: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
