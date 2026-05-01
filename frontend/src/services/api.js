import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8000' });

export const analyzePatient = (data) => API.post('/patient/analyze', data);
export const sendChatMessage = (data) => API.post('/chat/message', data);
export const getAllRecords = () => API.get('/records/all');
export const deleteRecord = (id) => API.delete(`/records/${id}`);