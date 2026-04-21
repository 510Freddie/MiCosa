import React, { useState, useEffect } from 'react';
import { createEvent, updateEvent } from '../api';

const EventModal = ({ isOpen, onClose, panels, existingEvent, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    organizerId: 'user1',
    status: 'CONFIRMED',
    priority: 'MEDIUM',
    issueType: 'TASK',
    panelId: panels.length > 0 ? panels[0].id : '',
    startTime: '',
    endTime: '',
    isAllDay: false,
    location: '',
    recurrenceRule: '',
    projectId: '',
    assigneeId: '',
    reporterId: 'user1',
    storyPoints: ''
  });

  useEffect(() => {
    if (existingEvent) {
      setFormData({
        title: existingEvent.title || '',
        description: existingEvent.description || '',
        organizerId: existingEvent.organizer_id || 'user1',
        status: existingEvent.status || 'CONFIRMED',
        priority: existingEvent.priority || 'MEDIUM',
        issueType: existingEvent.issue_type || 'TASK',
        panelId: existingEvent.panel_id || (panels.length > 0 ? panels[0].id : ''),
        startTime: existingEvent.start_time ? existingEvent.start_time.slice(0, 16) : '',
        endTime: existingEvent.end_time ? existingEvent.end_time.slice(0, 16) : '',
        isAllDay: existingEvent.is_all_day || false,
        location: existingEvent.location || '',
        recurrenceRule: existingEvent.recurrence_rule || '',
        projectId: existingEvent.project_id || '',
        assigneeId: existingEvent.assignee_id || '',
        reporterId: existingEvent.reporter_id || 'user1',
        storyPoints: existingEvent.story_points || ''
      });
    } else {
      setFormData({
        title: '',
        description: '',
        organizerId: 'user1',
        status: 'CONFIRMED',
        priority: 'MEDIUM',
        issueType: 'TASK',
        panelId: panels.length > 0 ? panels[0].id : '',
        startTime: '',
        endTime: '',
        isAllDay: false,
        location: '',
        recurrenceRule: '',
        projectId: '',
        assigneeId: '',
        reporterId: 'user1',
        storyPoints: ''
      });
    }
  }, [existingEvent, isOpen, panels]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      startTime: formData.startTime || null,
      endTime: formData.endTime || null,
      storyPoints: formData.storyPoints ? parseFloat(formData.storyPoints) : null,
    };
    
    try {
      if (existingEvent) {
        await updateEvent(existingEvent.id, payload);
      } else {
        await createEvent(payload);
      }
      onSave();
      onClose();
    } catch (err) {
      console.error("Failed to save event", err);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2>{existingEvent ? 'Edit Event' : 'Create New Event'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label>Title *</label>
            <input autoFocus required className="form-control" name="title" value={formData.title} onChange={handleChange} />
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label>Description</label>
            <textarea className="form-control" name="description" value={formData.description} onChange={handleChange} rows={3} />
          </div>

          <div className="form-group">
            <label>Column *</label>
            <select className="form-control" required name="panelId" value={formData.panelId} onChange={handleChange}>
              {panels.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Type</label>
            <select className="form-control" name="issueType" value={formData.issueType} onChange={handleChange}>
              <option value="EPIC">Epic</option>
              <option value="STORY">Story</option>
              <option value="TASK">Task</option>
              <option value="BUG">Bug</option>
            </select>
          </div>

          <div className="form-group">
            <label>Priority</label>
            <select className="form-control" name="priority" value={formData.priority} onChange={handleChange}>
              <option value="HIGHEST">Highest</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
              <option value="LOWEST">Lowest</option>
            </select>
          </div>

          <div className="form-group">
            <label>Status</label>
            <select className="form-control" name="status" value={formData.status} onChange={handleChange}>
              <option value="TENTATIVE">Tentative</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div className="form-group">
            <label>Start Date</label>
            <input type="datetime-local" className="form-control" name="startTime" value={formData.startTime} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label>End Date</label>
            <input type="datetime-local" className="form-control" name="endTime" value={formData.endTime} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label>Assignee</label>
            <input type="text" placeholder="user ID or email" className="form-control" name="assigneeId" value={formData.assigneeId} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label>Story Points</label>
            <input type="number" step="0.5" className="form-control" name="storyPoints" value={formData.storyPoints} onChange={handleChange} />
          </div>
          
          <div className="form-group" style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input type="checkbox" id="isAllDay" name="isAllDay" checked={formData.isAllDay} onChange={handleChange} />
            <label htmlFor="isAllDay" style={{ margin: 0 }}>All Day Event</label>
          </div>

          <div className="modal-actions" style={{ gridColumn: 'span 2', marginTop: '16px' }}>
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{existingEvent ? 'Save Changes' : 'Create'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventModal;
