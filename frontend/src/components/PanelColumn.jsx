import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import EventCard from './EventCard';

const PanelColumn = ({ panel, events, onEditEvent }) => {
  const { setNodeRef } = useDroppable({
    id: panel.id,
  });

  const getPanelColor = (type) => {
    switch(type) {
      case 'Todo': return 'var(--todo-color)';
      case 'List': return 'var(--list-color)';
      case 'Weekly Goal': return 'var(--weekly-goal-color)';
      case 'Long Term Goal': return 'var(--long-term-goal-color)';
      case 'User Defined': return 'var(--user-defined-color)';
      default: return 'var(--text-secondary)';
    }
  };

  const panelColor = getPanelColor(panel.panel_type);

  return (
    <div className="panel-column">
      <div className="panel-header" style={{ borderBottom: `2px solid ${panelColor}` }}>
        <div className="panel-header-left">
          <span 
            className="panel-badge" 
            style={{ 
              backgroundColor: `${panelColor}20`, 
              color: panelColor 
            }}
          >
            {panel.panel_type}
          </span>
          <span style={{ fontSize: '15px' }}>{panel.title}</span>
        </div>
        <span style={{ color: 'var(--text-secondary)' }}>{events.length}</span>
      </div>

      <div 
        ref={setNodeRef} 
        className="panel-cards-container"
        style={{ paddingTop: '16px' }}
      >
        <SortableContext 
          items={events.map(e => e.id)}
          strategy={verticalListSortingStrategy}
        >
          {events.map(event => (
            <EventCard key={event.id} event={event} onEditEvent={onEditEvent} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

export default PanelColumn;
