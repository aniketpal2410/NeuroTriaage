import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzePatient } from '../services/api';
import VoiceInput from '../components/VoiceInput';
import RiskBadge from '../components/RiskBadge';
import { Brain, Activity, User, ChevronRight, Loader } from 'lucide-react';

export default function PatientIntake() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', age: '', gender: 'Male', weight: '',
    previous_history: '', symptoms_text: ''
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await analyzePatient({
        ...form,
        age: parseInt(form.age),
        weight: parseFloat(form.weight)
      });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Is the backend running on port 8000?');
    }
    setLoading(false);
  };

  const proceed = () => navigate('/chat', { state: { patient: result } });

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ marginBottom: 36, textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12 }}>
          <Brain size={28} color="#00d4ff" />
          <h1 style={{ fontSize: '2rem', fontWeight: 700, letterSpacing: '-0.03em' }}>Patient Intake</h1>
        </div>
        <p style={{ color: 'var(--text-dim)', fontSize: '0.95rem' }}>
          Enter patient details and describe symptoms in natural language
        </p>
      </div>

      {!result ? (
        <form onSubmit={handleSubmit}>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-dim)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <User size={14} /> Patient Details
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label>Full Name</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Rahul Sharma" required />
              </div>
              <div>
                <label>Age</label>
                <input type="number" value={form.age} onChange={e => setForm({...form, age: e.target.value})} placeholder="e.g. 35" required min={1} max={120} />
              </div>
              <div>
                <label>Gender</label>
                <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <div>
                <label>Weight (kg)</label>
                <input type="number" value={form.weight} onChange={e => setForm({...form, weight: e.target.value})} placeholder="e.g. 70" required min={1} />
              </div>
            </div>
            <div style={{ marginTop: 16 }}>
              <label>Previous Medical History</label>
              <input value={form.previous_history} onChange={e => setForm({...form, previous_history: e.target.value})} placeholder="e.g. Diabetes, Hypertension, previous surgeries..." />
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-dim)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={14} /> Symptoms Description
            </h3>
            <div style={{ marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={{ margin: 0 }}>Describe symptoms in your own words</label>
              <VoiceInput onTranscript={t => setForm({...form, symptoms_text: form.symptoms_text + ' ' + t})} />
            </div>
            <textarea rows={5} value={form.symptoms_text}
              onChange={e => setForm({...form, symptoms_text: e.target.value})}
              placeholder="e.g. I have had fever for the past 2 days along with severe headache, body ache, and loss of appetite..."
              required style={{ resize: 'vertical' }} />
            <p style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: 8 }}>
              💡 Tip: Describe when symptoms started, their severity, and any patterns
            </p>
          </div>

          {error && (
            <div style={{ background: '#ef444422', border: '1px solid #ef4444', borderRadius: 8, padding: '12px 16px', marginTop: 16, color: '#ef4444', fontSize: '0.875rem' }}>
              ⚠️ {error}
            </div>
          )}

          <button className="btn-primary" type="submit" disabled={loading}
            style={{ marginTop: 24, width: '100%', padding: '14px', fontSize: '1rem' }}>
            {loading
              ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing...
                </span>
              : 'Analyze Symptoms →'}
          </button>
        </form>
      ) : (
        <div>
          <div className="card" style={{ marginBottom: 20, borderColor: '#00d4ff44' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Analysis Complete</h2>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.875rem', marginTop: 4 }}>
                  Patient: {result.name} • Age: {result.age} • {result.gender}
                </p>
              </div>
              <RiskBadge level={result.risk_level} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: 16 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Predicted Condition</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#00d4ff' }}>{result.predicted_disease}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: 4 }}>Confidence: {(result.confidence * 100).toFixed(1)}%</div>
              </div>
              <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: 16 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Referred Department</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#7c3aed' }}>{result.department}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: 4 }}>Priority: #{result.priority}</div>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Extracted Symptoms</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {result.extracted_symptoms.map(s => (
                  <span key={s} style={{ background: '#00d4ff11', border: '1px solid #00d4ff33', color: '#00d4ff', borderRadius: 6, padding: '4px 10px', fontSize: '0.8rem' }}>{s}</span>
                ))}
              </div>
            </div>

            {result.alternative_predictions?.length > 0 && (
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Other Possibilities</div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {result.alternative_predictions.map(p => (
                    <span key={p.disease} style={{ background: 'var(--surface2)', borderRadius: 6, padding: '4px 12px', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                      {p.disease} ({(p.probability * 100).toFixed(0)}%)
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => { setResult(null); setForm({ name:'', age:'', gender:'Male', weight:'', previous_history:'', symptoms_text:'' }); }}
              style={{ flex: 1, padding: '12px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', cursor: 'pointer', fontFamily: 'var(--font)', fontWeight: 600 }}>
              New Patient
            </button>
            <button onClick={proceed} className="btn-primary" style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              Continue to AI Consultation <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}