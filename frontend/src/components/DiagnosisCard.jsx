export default function DiagnosisCard({ part, type }) {
  const isDamaged = type === 'damaged'

  const severityColor = {
    High: '#ff4444',
    Medium: '#ffaa00',
    Low: '#88cc44'
  }

  return (
    <div className="card fade-up" style={{ padding: '18px 22px', marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <span style={{ fontSize: 18 }}>{isDamaged ? '🔴' : '🟢'}</span>
            <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16 }}>{part.part}</span>
            {isDamaged && part.severity && (
              <span style={{
                fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 20,
                background: severityColor[part.severity] + '22',
                color: severityColor[part.severity],
                border: `1px solid ${severityColor[part.severity]}44`
              }}>{part.severity}</span>
            )}
          </div>
          <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.5 }}>
            {isDamaged ? part.reason : `Condition: ${part.condition}`}
          </p>
        </div>
        <div style={{ textAlign: 'right', marginLeft: 16 }}>
          {isDamaged ? (
            <span style={{ color: '#ff6b6b', fontFamily: 'Syne', fontWeight: 700, fontSize: 15 }}>
              ₹{part.replacement_cost_inr?.toLocaleString()}
            </span>
          ) : (
            <span style={{ color: 'var(--accent)', fontFamily: 'Syne', fontWeight: 700, fontSize: 15 }}>
              ₹{part.resale_value_inr?.toLocaleString()}
            </span>
          )}
          <div style={{ color: 'var(--muted)', fontSize: 11, marginTop: 2 }}>
            {isDamaged ? 'est. replacement' : 'resale value'}
          </div>
        </div>
      </div>
    </div>
  )
}
