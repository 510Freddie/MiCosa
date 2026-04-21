import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import Board from './components/Board';
import EventModal from './components/EventModal';
import { fetchPanels, fetchEvents, createPanel } from './api';

function App() {
  const [panels, setPanels] = useState([]);
  const [events, setEvents] = useState([]);
  const [isPanelModalOpen, setIsPanelModalOpen] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const [newPanel, setNewPanel] = useState({ title: '', panelType: 'User Defined' });

  const loadData = async () => {
    try {
      const p = await fetchPanels();
      const e = await fetchEvents();
      setPanels(p);
      setEvents(e);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreatePanel = async (e) => {
    e.preventDefault();
    await createPanel(newPanel);
    setIsPanelModalOpen(false);
    setNewPanel({ title: '', panelType: 'User Defined' });
    loadData();
  };

  const handleOpenEventModal = (event = null) => {
    setEditingEvent(event);
    setIsEventModalOpen(true);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>MiCosa Kanban</h1>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          <button className="btn" onClick={() => setIsPanelModalOpen(true)}>
            <Plus size={16} /> New Column
          </button>
          <button className="btn btn-primary" onClick={() => handleOpenEventModal(null)}>
            <Plus size={16} /> New Event
          </button>
        </div>
      </header>
      
      <Board panels={panels} events={events} onUpdate={loadData} onEditEvent={handleOpenEventModal} />

      {/* New Panel Modal */}
      {isPanelModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Create New Column</h2>
            <form onSubmit={handleCreatePanel}>
              <div className="form-group">
                <label>Column Title</label>
                <input 
                  autoFocus
                  required
                  className="form-control" 
                  value={newPanel.title} 
                  onChange={e => setNewPanel({...newPanel, title: e.target.value})} 
                />
              </div>
              <div className="form-group">
                <label>Column Type</label>
                <select 
                  className="form-control"
                  value={newPanel.panelType}
                  onChange={e => setNewPanel({...newPanel, panelType: e.target.value})}
                >
                  <option value="Todo">Todo</option>
                  <option value="List">List</option>
                  <option value="Weekly Goal">Weekly Goal</option>
                  <option value="Long Term Goal">Long Term Goal</option>
                  <option value="User Defined">User Defined</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn" onClick={() => setIsPanelModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <EventModal 
        isOpen={isEventModalOpen}
        onClose={() => setIsEventModalOpen(false)}
        panels={panels}
        existingEvent={editingEvent}
        onSave={loadData}
      />

    </div>
  );
}

export default App;
