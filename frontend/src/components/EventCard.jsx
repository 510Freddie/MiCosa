import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, Paperclip, ListTree } from 'lucide-react';

const EventCard = ({ event, onEditEvent }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: event.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getPriorityClass = (priority) => {
    if (priority === 'HIGHEST') return 'priority-highest';
    if (priority === 'HIGH') return 'priority-high';
    return '';
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners} 
      className={`event-card ${isDragging ? 'dragging' : ''}`}
      onDoubleClick={() => onEditEvent && onEditEvent(event)}
    >
      <div className="card-badges">
        {event.issue_type && (
          <span className="badge">{event.issue_type}</span>
        )}
        {event.priority && event.priority !== 'MEDIUM' && (
          <span className={`badge ${getPriorityClass(event.priority)}`}>
            {event.priority}
          </span>
        )}
        {event.status && (
          <span className="badge" style={{ backgroundColor: '#202020' }}>
            {event.status}
          </span>
        )}
      </div>

      <h4 className="card-title">{event.title}</h4>
      
      {event.description && (
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
          {event.description.length > 60 ? event.description.substring(0, 60) + '...' : event.description}
        </p>
      )}

      <div className="card-footer">
        {event.start_time ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Calendar size={12} />
            {new Date(event.start_time).toLocaleDateString()}
          </div>
        ) : (
          <span /> // placeholder
        )}

        <div style={{ display: 'flex', gap: '8px', color: 'var(--text-secondary)' }}>
          {event.attachments && event.attachments.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }} title="Attachments">
              <Paperclip size={12} /> <span style={{ fontSize: '10px' }}>{event.attachments.length}</span>
            </div>
          )}
          {event.children && event.children.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }} title="Subtasks">
              <ListTree size={12} /> <span style={{ fontSize: '10px' }}>{event.children.length}</span>
            </div>
          )}
        </div>
        
        {event.organizer_id && (
          <div style={{ 
            width: '20px', height: '20px', 
            borderRadius: '50%', backgroundColor: 'var(--accent-color)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: '10px'
          }}>
            {event.organizer_id.substring(0, 2).toUpperCase()}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventCard;
