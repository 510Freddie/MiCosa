import contextlib
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, AsyncIterator

from database import engine, get_db, Base
from models import PanelDB, EventDB, PanelCreate, PanelResponse, EventCreate, EventResponse

@contextlib.asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    # Startup: create tables
    async with engine.begin() as conn:
        # Avoid dropping tables in production, but for testing it's okay, we'll just create them
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Shutdown
    await engine.dispose()


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to Kanban API"}

# --- Panels Endpoints ---
@app.post("/panels", response_model=PanelResponse)
async def create_panel(panel: PanelCreate, db: AsyncSession = Depends(get_db)):
    db_panel = PanelDB(title=panel.title, panel_type=panel.panel_type)
    db.add(db_panel)
    await db.commit()
    await db.refresh(db_panel)
    return db_panel

@app.get("/panels", response_model=List[PanelResponse])
async def read_panels(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(PanelDB))
    panels = result.scalars().all()
    # To include events, we normally need selectinload in async, but let's query events if needed or adjust models
    return panels

# --- Events Endpoints ---
@app.post("/events", response_model=EventResponse)
async def create_event(event: EventCreate, db: AsyncSession = Depends(get_db)):
    event_data = event.dict(exclude_unset=True) if hasattr(event, "dict") else vars(event)
    db_event = EventDB(**event_data)
    db.add(db_event)
    await db.commit()
    await db.refresh(db_event)
    return db_event

@app.put("/events/{event_id}", response_model=EventResponse)
async def update_event(event_id: str, event_update: EventCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(EventDB).where(EventDB.id == event_id))
    db_event = result.scalar_one_or_none()
    if not db_event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    # Update fields
    for var, value in vars(event_update).items():
        if hasattr(db_event, var) and value is not None:
            setattr(db_event, var, value)
            
    await db.commit()
    await db.refresh(db_event)
    return db_event

@app.get("/events", response_model=List[EventResponse])
async def read_events(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(EventDB))
    return result.scalars().all()
