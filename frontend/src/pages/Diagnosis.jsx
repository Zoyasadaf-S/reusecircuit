import { useLocation, useNavigate } from 'react-router-dom'
import DiagnosisCard from '../components/DiagnosisCard'

export default function Diagnosis() {
  const { state } = useLocation()
  const navigate = useNavigate()

  if (!state?.report) {
    navigate('/')
    return null
  }

  const { report, device } = state
  const damagedTotal = report.damaged_parts?.reduce((s, p) => s + (p.replacement_cost_inr || 0), 0) || 0
  const healthyTotal = report.total_resale_value_inr || report.healthy_parts?.reduce((s, p) => s + (p.resale_value_inr || 0), 0) || 0

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '48px 24px' }}>

      {/* Header */}
      <div className="fade-up" style={{ marginBottom: 36 }}>
        <button onClick={() => navigate('/')} style={{
          background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer',
          fontFamily: 'DM Sans', fontSize: 14, marginBottom: 16, padding: 0,
          display: 'flex', alignItems: 'center', gap: 6
        }}>← Back to Home</button>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 8 }}>
              AI Diagnosis Report
            </h1>
            <div style={{ color: 'var(--muted)', fontSize: 15 }}>
              📱 {device.device_model} &nbsp;·&nbsp; 🕐 {device.age || 'Duration not specified'}
            </div>
          </div>
          <div style={{
            background: 'rgba(0,229,160,0.08)', border: '1px solid rgba(0,229,160,0.2)',
            borderRadius: 14, padding: '14px 22px', textAlign: 'center'
          }}>
            <div style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 4 }}>Recoverable Value</div>
            <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 28, color: 'var(--accent)' }}>
              ₹{healthyTotal.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Summary banner */}
        <div style={{
          marginTop: 20, padding: '14px 20px',
          background: 'var(--surface2)', borderRadius: 12,
          borderLeft: '4px solid var(--accent)', fontSize: 14, color: 'var(--text)', lineHeight: 1.6
        }}>
          💡 {report.summary}
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 36 }}>
        {[
          { label: 'Damaged Parts', value: report.damaged_parts?.length || 0, color: '#ff6b6b', icon: '🔴' },
          { label: 'Healthy Parts', value: report.healthy_parts?.length || 0, color: 'var(--accent)', icon: '🟢' },
          { label: 'Est. Repair Cost', value: `₹${damagedTotal.toLocaleString()}`, color: '#ffaa00', icon: '🔧' }
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: '20px 24px' }}>
            <div style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 26, color: s.color }}>{s.value}</div>
            <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Damaged Parts */}
      {report.damaged_parts?.length > 0 && (
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 20, marginBottom: 16, color: '#ff6b6b' }}>
            🔴 Damaged Parts
          </h2>
          {report.damaged_parts.map((part, i) => (
            <DiagnosisCard key={i} part={part} type="damaged" />
          ))}
        </div>
      )}

      {/* Healthy Parts */}
      {report.healthy_parts?.length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 20, marginBottom: 16, color: 'var(--accent)' }}>
            🟢 Healthy Parts
          </h2>
          {report.healthy_parts.map((part, i) => (
            <DiagnosisCard key={i} part={part} type="healthy" />
          ))}
        </div>
      )}

      {/* CTA Buttons */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16,
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 20, padding: 28
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>🔧</div>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Replace Parts</h3>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 16, lineHeight: 1.5 }}>
            Browse verified dealers selling replacement parts at competitive prices.
          </p>
          <button
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={() => navigate('/replace', { state: { damaged_parts: report.damaged_parts, device: device.device_model } })}
          >
            Browse Dealers →
          </button>
        </div>

        <div style={{ textAlign: 'center', borderLeft: '1px solid var(--border)', paddingLeft: 16 }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>💰</div>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Sell Good Parts</h3>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 16, lineHeight: 1.5 }}>
            List your healthy parts for dealers to buy. Estimated value: <strong style={{ color: 'var(--accent)' }}>₹{healthyTotal.toLocaleString()}</strong>
          </p>
          <button
            className="btn-secondary"
            style={{ width: '100%' }}
            onClick={() => navigate('/sell', { state: { healthy_parts: report.healthy_parts, device: device.device_model } })}
          >
            Sell Parts →
          </button>
        </div>
      </div>
    </div>
  )
}
