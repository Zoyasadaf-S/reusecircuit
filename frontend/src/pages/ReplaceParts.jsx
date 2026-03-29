import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getParts } from '../services/api'
import PartCard from '../components/PartCard'

export default function ReplaceParts() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const damagedParts = state?.damaged_parts || []
  const device = state?.device || ''

  const [selectedPart, setSelectedPart] = useState(damagedParts[0]?.part || '')
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(false)
  const [sortBy, setSortBy] = useState('price')

  useEffect(() => {
    if (selectedPart) fetchListings(selectedPart)
  }, [selectedPart])

  const fetchListings = async (part) => {
    setLoading(true)
    try {
      const res = await getParts(part)
      setListings(res.data)
    } catch {
      setListings([])
    } finally {
      setLoading(false)
    }
  }

  const sorted = [...listings].sort((a, b) =>
    sortBy === 'price' ? a.price_inr - b.price_inr
    : sortBy === 'rating' ? b.dealer_rating - a.dealer_rating
    : 0
  )

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '48px 24px' }}>
      <button onClick={() => navigate(-1)} style={{
        background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer',
        fontFamily: 'DM Sans', fontSize: 14, marginBottom: 20, padding: 0,
        display: 'flex', alignItems: 'center', gap: 6
      }}>← Back to Diagnosis</button>

      <div className="fade-up" style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 8 }}>
          🔧 Replace Parts
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 15 }}>
          Compare prices from verified dealers for <strong style={{ color: 'var(--text)' }}>{device}</strong>
        </p>
      </div>

      {/* Part Selector Tabs */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
        {damagedParts.map(p => (
          <button
            key={p.part}
            onClick={() => setSelectedPart(p.part)}
            style={{
              padding: '8px 18px', borderRadius: 24, border: 'none', cursor: 'pointer',
              fontFamily: 'Syne', fontWeight: 600, fontSize: 13, transition: 'all 0.2s',
              background: selectedPart === p.part ? 'var(--accent)' : 'var(--surface2)',
              color: selectedPart === p.part ? '#0a0a0f' : 'var(--muted)',
              border: selectedPart === p.part ? 'none' : '1px solid var(--border)'
            }}
          >
            {p.part}
          </button>
        ))}
      </div>

      {/* Sort Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ color: 'var(--muted)', fontSize: 14 }}>
          {loading ? 'Fetching dealers...' : `${sorted.length} dealers found`}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['price', 'rating'].map(s => (
            <button
              key={s}
              onClick={() => setSortBy(s)}
              style={{
                padding: '6px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
                fontFamily: 'Syne', fontWeight: 600, fontSize: 12, textTransform: 'capitalize',
                background: sortBy === s ? 'var(--surface2)' : 'transparent',
                color: sortBy === s ? 'var(--accent)' : 'var(--muted)',
                border: `1px solid ${sortBy === s ? 'var(--accent)' : 'var(--border)'}`
              }}
            >
              Sort: {s === 'price' ? 'Price ↑' : 'Rating ↓'}
            </button>
          ))}
        </div>
      </div>

      {/* Listings */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>⏳</div>
          <div>Finding best dealers...</div>
        </div>
      ) : sorted.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
          <div>No dealers found for this part. Try another part.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {sorted.map((dealer, i) => (
            <PartCard key={i} dealer={dealer} />
          ))}
        </div>
      )}
    </div>
  )
}
