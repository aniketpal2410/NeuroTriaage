import { useState, useEffect } from 'react';
import { getAllRecords, deleteRecord } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import { Database, RefreshCw, Trash2, ChevronUp } from 'lucide-react';

export default function Dashboard() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await getAllRecords();
      setRecords(data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!confirm('Remove this patient record?')) return;
    await deleteRecord(id);
    setRecords(r => r.filter(p => p.id !== id));
  };

  const filtered = records.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.predicted_disease.toLowerCase().includes(search.toLowerCase()) ||
    r.department.toLowerCase().includes(search.toLowerCase())
  );

  const PRIORITY_COLORS = { 1: '#ff0040', 2: '#ef4444', 3: '#f59e0b', 4: '#10b981', 5: '#64748b' };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <Database size={24} color="#00d4ff" />
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700 }}>Triage Dashboard</h1>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>Sorted by priority — critical cases on top</p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center' }}>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search patients, disease..." style={{ width: 240 }} />
          <button onClick={load} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', color: 'var(--text)', cursor: 'pointer' }}>
            <RefreshCw size={16} style={{ display: 'block', animation: loading ? 'spin 0.8s linear infinite' : 'none' }} />
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total Patients', val: records.length, color: '#00d4ff' },
          { label: 'Critical / High', val: records.filter(r => ['Critical','High'].includes(r.risk_level)).length, color: '#ef4444' },
          { label: 'Medium Risk', val: records.filter(r => r.risk_level === 'Medium').length, color: '#f59e0b' },
          { label: 'Low Risk', val: records.filter(r => r.risk_level === 'Low').length, color: '#10b981' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center', padding: '16px' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: s.color, fontFamily: 'var(--mono)' }}>{s.val}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--surface2)', borderBottom: '1px solid var(--border)' }}>
                {['Priority','Patient','Age/Gender','Symptoms','Disease','Department','Risk','Date',''].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-dim)', letterSpacing: '0.08em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id} style={{
                  borderBottom: '1px solid var(--border)',
                  background: r.priority === 1 ? 'rgba(255,0,64,0.04)' : i % 2 === 0 ? 'transparent' : 'rgba(26,34,53,0.4)'
                }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      {r.priority === 1 && <ChevronUp size={14} color="#ff0040" />}
                      <span style={{ fontFamily: 'var(--mono)', fontWeight: 700, fontSize: '1rem', color: PRIORITY_COLORS[r.priority] || '#64748b' }}>#{r.priority}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 600 }}>{r.name}</td>
                  <td style={{ padding: '14px 16px', color: 'var(--text-dim)', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>{r.age}y • {r.gender}</td>
                  <td style={{ padding: '14px 16px', maxWidth: 180 }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={r.symptoms}>{r.symptoms}</div>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: '0.875rem', fontWeight: 600, color: '#00d4ff', whiteSpace: 'nowrap' }}>{r.predicted_disease}</td>
                  <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: '#7c3aed', whiteSpace: 'nowrap' }}>{r.department}</td>
                  <td style={{ padding: '14px 16px' }}><RiskBadge level={r.risk_level} /></td>
                  <td style={{ padding: '14px 16px', fontSize: '0.78rem', color: 'var(--text-dim)', fontFamily: 'var(--mono)', whiteSpace: 'nowrap' }}>
                    {new Date(r.created_at).toLocaleDateString('en-IN')}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <button onClick={() => remove(r.id)} style={{ background: 'none', border: '1px solid #ef444433', borderRadius: 6, color: '#ef4444', cursor: 'pointer', padding: '5px 9px', display: 'flex', alignItems: 'center' }}>
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '56px', color: 'var(--text-dim)' }}>
              {loading ? 'Loading records...' : records.length === 0 ? 'No patients yet. Submit intake form to add records.' : 'No results match your search.'}
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}