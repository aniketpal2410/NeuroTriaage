import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { sendChatMessage } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import VoiceInput from '../components/VoiceInput';
import { Send, Bot, User, ArrowLeft } from 'lucide-react';

export default function Chatbot() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const patient = state?.patient;
  const sessionId = useRef(`session_${Date.now()}`);
  const bottomRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (patient && !started) {
      setStarted(true);
      startConversation();
    }
  }, [patient]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startConversation = async () => {
    setLoading(true);
    try {
      const { data } = await sendChatMessage({
        session_id: sessionId.current,
        message: patient.extracted_symptoms.join(', '),
        patient_context: {
          name: patient.name, age: patient.age, gender: patient.gender,
          weight: patient.weight, previous_history: patient.previous_history,
          predicted_disease: patient.predicted_disease, department: patient.department
        }
      });
      setMessages([{ role: 'assistant', text: data.response }]);
    } catch {
      setMessages([{ role: 'assistant', text: 'Connection error. Make sure backend is running on port 8000.' }]);
    }
    setLoading(false);
  };

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);
    try {
      const { data } = await sendChatMessage({
        session_id: sessionId.current, message: userMsg, patient_context: {}
      });
      setMessages(prev => [...prev, { role: 'assistant', text: data.response }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Error getting response. Please try again.' }]);
    }
    setLoading(false);
  };

  if (!patient) return (
    <div style={{ textAlign: 'center', padding: '60px 24px' }}>
      <p style={{ color: 'var(--text-dim)', marginBottom: 16 }}>No patient data found. Please complete intake first.</p>
      <button onClick={() => navigate('/')} className="btn-primary">← Go to Patient Intake</button>
    </div>
  );

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px', height: 'calc(100vh - 60px)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div className="card" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px' }}>
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}>
          <ArrowLeft size={18} />
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700 }}>{patient.name}</span>
            <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>• {patient.age}y • {patient.gender}</span>
            <RiskBadge level={patient.risk_level} />
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: 3 }}>
            {patient.predicted_disease} → <span style={{ color: '#7c3aed' }}>{patient.department}</span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginBottom: 2 }}>PRIORITY</div>
          <div style={{ fontFamily: 'var(--mono)', fontWeight: 700, fontSize: '1.1rem', color: '#00d4ff' }}>#{patient.priority}</div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 12, paddingRight: 4 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {msg.role === 'assistant' && (
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, #00d4ff, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bot size={16} color="white" />
              </div>
            )}
            <div style={{
              maxWidth: '80%', background: msg.role === 'user' ? 'linear-gradient(135deg, #00d4ff22, #7c3aed22)' : 'var(--surface)',
              border: `1px solid ${msg.role === 'user' ? '#00d4ff44' : 'var(--border)'}`,
              borderRadius: msg.role === 'user' ? '12px 4px 12px 12px' : '4px 12px 12px 12px',
              padding: '12px 16px', fontSize: '0.9rem', lineHeight: 1.6, whiteSpace: 'pre-wrap'
            }}>{msg.text}</div>
            {msg.role === 'user' && (
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--surface2)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <User size={16} color="var(--text-dim)" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, #00d4ff, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={16} color="white" />
            </div>
            <div className="card" style={{ padding: '14px 18px', display: 'flex', gap: 6, alignItems: 'center' }}>
              {[0,1,2].map(n => (
                <div key={n} style={{ width: 7, height: 7, borderRadius: '50%', background: '#00d4ff', animation: `pulse 1.2s ease-in-out ${n * 0.2}s infinite` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 10 }}>
        <VoiceInput onTranscript={t => setInput(prev => prev + ' ' + t)} />
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Describe your symptoms or answer the AI's question..." style={{ flex: 1 }} />
        <button onClick={send} disabled={loading || !input.trim()} className="btn-primary" style={{ padding: '12px 18px' }}>
          <Send size={16} />
        </button>
      </div>

      <style>{`
        @keyframes pulse { 0%,80%,100%{opacity:0.3;transform:scale(0.8)} 40%{opacity:1;transform:scale(1)} }
      `}</style>
    </div>
  );
}