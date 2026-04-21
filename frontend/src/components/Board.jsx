import React from 'react';
import { DndContext, closestCorners, TouchSensor, MouseSensor, useSensor, useSensors } from '@dnd-kit/core';
import PanelColumn from './PanelColumn';
import { updateEvent } from '../api';

const Board = ({ panels, events, onUpdate, onEditEvent }) => {
  const mouseSensor = useSensor(MouseSensor, {
    activationConstraint: {
      distance: 5, // minimum drag distance
    },
  });
  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: {
        delay: 250,
        tolerance: 5,
    },
  });
  const sensors = useSensors(mouseSensor, touchSensor);

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    
    if (!over) return;
    
    const eventId = active.id;
    const overId = over.id;
    
    // Find panel we dropped onto
    const destinationPanelId = panels.find(p => p.id === overId)?.id 
                                || events.find(e => e.id === overId)?.panelId;

    if (!destinationPanelId) return;

    const sourceEvent = events.find(e => e.id === eventId);
    
    if (sourceEvent && sourceEvent.panelId !== destinationPanelId) {
      // Optimistic update could go here, but we'll fetch exact state
      try {
        await updateEvent(eventId, { ...sourceEvent, panelId: destinationPanelId });
        onUpdate();
      } catch(err) {
        console.error("Failed to update event", err);
      }
    }
  };

  return (
    <DndContext 
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragEnd={handleDragEnd}
    >
      <div className="board-container">
        {panels.map(panel => {
          const panelEvents = events.filter(e => e.panelId === panel.id);
          return (
            <PanelColumn 
              key={panel.id} 
              panel={panel} 
              events={panelEvents} 
              onEditEvent={onEditEvent}
            />
          );
        })}
      </div>
    </DndContext>
  );
};

export default Board;
