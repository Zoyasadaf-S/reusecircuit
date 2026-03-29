export default function PartCard({ dealer }) {
  return (
    <div className="card fade-up" style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16, marginBottom: 4 }}>
            {dealer.dealer_name}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: '#ffaa00', fontSize: 13 }}>★ {dealer.dealer_rating}</span>
            <span style={{ color: 'var(--muted)', fontSize: 13 }}>📍 {dealer.location}</span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 22, color: 'var(--accent)' }}>
            ₹{dealer.price_inr?.toLocaleString()}
          </div>
          <div style={{ color: 'var(--muted)', fontSize: 12 }}>Stock: {dealer.stock} units</div>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{
          fontSize: 12, padding: '4px 12px', borderRadius: 20,
          background: 'rgba(0,229,160,0.1)', color: 'var(--accent)',
          border: '1px solid rgba(0,229,160,0.2)'
        }}>
          Compatible: {dealer.device}
        </span>
        <button className="btn-primary" style={{ padding: '8px 20px', fontSize: 13 }}>
          Buy Now
        </button>
      </div>
    </div>
  )
}
