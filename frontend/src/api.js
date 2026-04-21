export const API_URL = "http://127.0.0.1:8000";

export const fetchPanels = async () => {
  const res = await fetch(`${API_URL}/panels`);
  return res.json();
};

export const createPanel = async (panel) => {
  const res = await fetch(`${API_URL}/panels`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(panel),
  });
  return res.json();
};

export const fetchEvents = async () => {
  const res = await fetch(`${API_URL}/events`);
  return res.json();
};

export const createEvent = async (event) => {
  const res = await fetch(`${API_URL}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  });
  return res.json();
};

export const updateEvent = async (id, event) => {
  const res = await fetch(`${API_URL}/events/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  });
  return res.json();
};
