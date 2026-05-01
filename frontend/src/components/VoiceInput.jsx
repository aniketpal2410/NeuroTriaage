import { useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

export default function VoiceInput({ onTranscript }) {
  const [listening, setListening] = useState(false);

  const toggleListen = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition not supported. Please use Chrome.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      onTranscript(transcript);
    };
    recognition.start();
  };

  return (
    <button type="button" onClick={toggleListen} title="Voice input" style={{
      background: listening ? 'rgba(0,212,255,0.15)' : 'var(--surface2)',
      border: `1px solid ${listening ? '#00d4ff' : 'var(--border)'}`,
      borderRadius: '8px', padding: '10px 16px',
      color: listening ? '#00d4ff' : 'var(--text-dim)',
      cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
      fontSize: '0.85rem', fontFamily: 'var(--font)', transition: 'all 0.2s'
    }}>
      {listening ? <><MicOff size={16} /> Stop</> : <><Mic size={16} /> Voice</>}
    </button>
  );
}