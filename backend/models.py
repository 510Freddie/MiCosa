import enum
import uuid
from datetime import datetime, timezone
import json
from sqlalchemy import Column, String, Boolean, DateTime, Float, ForeignKey, Enum as SQLEnum, Integer, Text, JSON
from sqlalchemy.orm import relationship
from database import Base
from pydantic import BaseModel, Field, AnyHttpUrl
from typing import Optional, List, Dict, Any

# --- Enum Definitions ---
class PanelType(str, enum.Enum):
    TODO = "Todo"
    LIST = "List"
    WEEKLY_GOAL = "Weekly Goal"
    LONG_TERM_GOAL = "Long Term Goal"
    USER_DEFINED = "User Defined"

class EventStatus(str, enum.Enum):
    TENTATIVE = "TENTATIVE"
    CONFIRMED = "CONFIRMED"
    CANCELLED = "CANCELLED"

class IssueType(str, enum.Enum):
    EPIC = "EPIC"
    STORY = "STORY"
    TASK = "TASK"
    BUG = "BUG"

class Priority(str, enum.Enum):
    HIGHEST = "HIGHEST"
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"
    LOWEST = "LOWEST"

# --- SQLAlchemy Models ---
class PanelDB(Base):
    __tablename__ = "panels"
    id = Column(String, primary_key=True, index=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, index=True)
    panel_type = Column(SQLEnum(PanelType), default=PanelType.USER_DEFINED)
    events = relationship("EventDB", back_populates="panel", cascade="all, delete-orphan", lazy="selectin")

class AttachmentDB(Base):
    __tablename__ = "attachments"
    id = Column(String, primary_key=True, index=True, default=lambda: str(uuid.uuid4()))
    filename = Column(String, nullable=False)
    url = Column(String, nullable=False)
    mime_type = Column(String, nullable=True)
    uploaded_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    
    event_id = Column(String, ForeignKey("events.id"), nullable=False)
    event = relationship("EventDB", back_populates="attachments", lazy="selectin")

class EventDB(Base):
    __tablename__ = "events"
    id = Column(String, primary_key=True, index=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, index=True)
    description = Column(String, nullable=True)
    start_time = Column(DateTime(timezone=True), nullable=True)
    end_time = Column(DateTime(timezone=True), nullable=True)
    is_all_day = Column(Boolean, default=False)
    location = Column(String, nullable=True)
    organizer_id = Column(String, nullable=False)
    
    status = Column(SQLEnum(EventStatus), default=EventStatus.CONFIRMED)
    issue_type = Column(SQLEnum(IssueType), nullable=True)
    priority = Column(SQLEnum(Priority), default=Priority.MEDIUM)
    story_points = Column(Float, nullable=True)

    # Added fields from JSON Schema
    recurrence_rule = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    
    project_id = Column(String, nullable=True)
    assignee_id = Column(String, nullable=True)
    reporter_id = Column(String, nullable=True)

    # Simple JSON arrays for attendees/family
    attendees = Column(JSON, default=list, nullable=True)
    family = Column(JSON, default=list, nullable=True)

    # Hierarchical Relationships
    parent_id = Column(String, ForeignKey("events.id"), nullable=True)
    parent = relationship("EventDB", remote_side=[id], back_populates="children", lazy="selectin")
    children = relationship("EventDB", back_populates="parent", cascade="all", lazy="selectin")

    # Board relationships
    panel_id = Column(String, ForeignKey("panels.id"), nullable=True)
    panel = relationship("PanelDB", back_populates="events", lazy="selectin")
    
    # Attachments
    attachments = relationship("AttachmentDB", back_populates="event", cascade="all, delete-orphan", lazy="selectin")


# --- Pydantic Schemas (for API) ---

class AttachmentBase(BaseModel):
    filename: Optional[str] = None
    url: str
    mimeType: Optional[str] = None

class AttachmentResponse(AttachmentBase):
    id: str
    uploadedAt: Optional[datetime] = None
    class Config:
        orm_mode = True
        populate_by_name = True

class EventBase(BaseModel):
    title: str
    description: Optional[str] = None
    start_time: Optional[datetime] = Field(None, alias="startTime")
    end_time: Optional[datetime] = Field(None, alias="endTime")
    is_all_day: Optional[bool] = Field(False, alias="isAllDay")
    location: Optional[str] = None
    organizer_id: str = Field(..., alias="organizerId")
    status: EventStatus = EventStatus.CONFIRMED
    issue_type: Optional[IssueType] = Field(None, alias="issueType")
    priority: Priority = Priority.MEDIUM
    story_points: Optional[float] = Field(None, alias="storyPoints")
    panel_id: Optional[str] = Field(None, alias="panelId")
    
    # Extended fields
    recurrence_rule: Optional[str] = Field(None, alias="recurrenceRule")
    project_id: Optional[str] = Field(None, alias="projectId")
    assignee_id: Optional[str] = Field(None, alias="assigneeId")
    reporter_id: Optional[str] = Field(None, alias="reporterId")
    attendees: Optional[List[str]] = Field(default_factory=list)
    family: Optional[List[str]] = Field(default_factory=list)
    parent_id: Optional[str] = Field(None, alias="parent")

    class Config:
        populate_by_name = True

class EventCreate(EventBase):
    pass

class EventResponse(EventBase):
    id: str
    created_at: Optional[datetime] = Field(None, alias="createdAt")
    updated_at: Optional[datetime] = Field(None, alias="updatedAt")
    # We omit loading nested relations to avoid async SQLAlchemy errors. 
    
    class Config:
        orm_mode = True
        populate_by_name = True

class PanelBase(BaseModel):
    title: str
    panel_type: PanelType = Field(PanelType.USER_DEFINED, alias="panelType")

    class Config:
        populate_by_name = True

class PanelCreate(PanelBase):
    pass

class PanelResponse(PanelBase):
    id: str
    # Nested events are omitted to avoid MissingGreenlet errors
    class Config:
        orm_mode = True
        populate_by_name = True
