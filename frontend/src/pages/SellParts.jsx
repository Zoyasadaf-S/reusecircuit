import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { listPartsForSale } from '../services/api'

export default function SellParts() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const healthyParts = state?.healthy_parts || []
  const device = state?.device || ''

  const [sellerName, setSellerName] = useState('')
  const [selectedParts, setSelectedParts] = useState(healthyParts.map(p => ({ ...p, selected: true })))
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const togglePart = (index) => {
    setSelectedParts(prev => prev.map((p, i) => i === index ? { ...p, selected: !p.selected } : p))
  }

  const totalValue = selectedParts.filter(p => p.selected).reduce((s, p) => s + (p.resale_value_inr || 0), 0)

  const handleSubmit = async () => {
    const parts = selectedParts.filter(p => p.selected)
    if (!parts.length) return
    setLoading(true)
    try {
      await listPartsForSale({ seller_name: sellerName || 'Anonymous', device_model: device, parts })
      setSubmitted(true)
    } catch {
      alert('Failed to list parts. Check backend.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div style={{ maxWidth: 600, margin: '0 auto', padding: '80px 24px', textAlign: 'center' }}>
        <div className="fade-up">
          <div style={{ fontSize: 64, marginBottom: 20 }}>🎉</div>
          <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 12 }}>Parts Listed!</h1>
          <p style={{ color: 'var(--muted)', fontSize: 16, marginBottom: 8 }}>
            Your <strong style={{ color: 'var(--accent)' }}>{selectedParts.filter(p => p.selected).length} parts</strong> from <strong>{device}</strong> are now visible to dealers.
          </p>
          <p style={{ color: 'var(--accent)', fontFamily: 'Syne', fontWeight: 700, fontSize: 24, marginBottom: 32 }}>
            Total Value: ₹{totalValue.toLocaleString()}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn-primary" onClick={() => navigate('/')}>Diagnose Another Device</button>
            <button className="btn-secondary" onClick={() => navigate('/dealer')}>View Dealer Dashboard</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '48px 24px' }}>
      <button onClick={() => navigate(-1)} style={{
        background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer',
        fontFamily: 'DM Sans', fontSize: 14, marginBottom: 20, padding: 0,
        display: 'flex', alignItems: 'center', gap: 6
      }}>← Back to Diagnosis</button>

      <div className="fade-up" style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 8 }}>
          💰 Sell Your Good Parts
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 15 }}>
          Select the parts you want to sell from your <strong style={{ color: 'var(--text)' }}>{device}</strong>
        </p>
      </div>

      {/* Seller Name */}
      <div style={{ marginBottom: 28 }}>
        <label style={{ display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 8, fontWeight: 500 }}>
          Your Name (optional)
        </label>
        <input
          placeholder="e.g. Rahul, Priya..."
          value={sellerName}
          onChange={e => setSellerName(e.target.value)}
          style={{ maxWidth: 320 }}
        />
      </div>

      {/* Parts Checklist */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14, fontWeight: 500 }}>
          SELECT PARTS TO LIST
        </div>
        {selectedParts.map((part, i) => (
          <div
            key={i}
            className="card"
            onClick={() => togglePart(i)}
            style={{
              padding: '18px 22px', marginBottom: 12, cursor: 'pointer',
              borderColor: part.selected ? 'var(--accent)' : 'var(--border)',
              background: part.selected ? 'rgba(0,229,160,0.05)' : 'var(--surface)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 22, height: 22, borderRadius: 6,
                  background: part.selected ? 'var(--accent)' : 'var(--surface2)',
                  border: `2px solid ${part.selected ? 'var(--accent)' : 'var(--border)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s', flexShrink: 0
                }}>
                  {part.selected && <span style={{ color: '#0a0a0f', fontSize: 13, fontWeight: 800 }}>✓</span>}
                </div>
                <div>
                  <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16 }}>{part.part}</div>
                  <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>Condition: {part.condition}</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, color: 'var(--accent)' }}>
                  ₹{part.resale_value_inr?.toLocaleString()}
                </div>
                <div style={{ color: 'var(--muted)', fontSize: 11 }}>estimated value</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Total & Submit */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 16, padding: '24px 28px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div>
          <div style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 4 }}>
            {selectedParts.filter(p => p.selected).length} parts selected
          </div>
          <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 28, color: 'var(--accent)' }}>
            ₹{totalValue.toLocaleString()}
          </div>
          <div style={{ color: 'var(--muted)', fontSize: 12 }}>total estimated value</div>
        </div>
        <button
          className="btn-primary"
          style={{ fontSize: 15, padding: '14px 32px' }}
          onClick={handleSubmit}
          disabled={loading || selectedParts.filter(p => p.selected).length === 0}
        >
          {loading ? 'Listing...' : '📋 List Parts for Dealers'}
        </button>
      </div>
    </div>
  )
}
