import { Link, useLocation } from 'react-router-dom'

export default function Navbar({ role, setRole }) {
  const loc = useLocation()

  return (
    <nav style={{
      background: 'rgba(10,10,15,0.9)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky', top: 0, zIndex: 100
    }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 22, color: 'var(--accent)', letterSpacing: '-0.02em' }}>
            ♻ ReuseCircuit
          </span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Role Toggle */}
          <div style={{ display: 'flex', background: 'var(--surface2)', borderRadius: 10, padding: 4, border: '1px solid var(--border)' }}>
            <button
              onClick={() => setRole('user')}
              style={{
                padding: '6px 16px', borderRadius: 8, border: 'none', cursor: 'pointer',
                fontFamily: 'Syne', fontWeight: 600, fontSize: 13,
                background: role === 'user' ? 'var(--accent)' : 'transparent',
                color: role === 'user' ? '#0a0a0f' : 'var(--muted)',
                transition: 'all 0.2s'
              }}
            >Device Owner</button>
            <button
              onClick={() => setRole('dealer')}
              style={{
                padding: '6px 16px', borderRadius: 8, border: 'none', cursor: 'pointer',
                fontFamily: 'Syne', fontWeight: 600, fontSize: 13,
                background: role === 'dealer' ? 'var(--accent2)' : 'transparent',
                color: role === 'dealer' ? '#0a0a0f' : 'var(--muted)',
                transition: 'all 0.2s'
              }}
            >Dealer</button>
          </div>

          {role === 'dealer' && (
            <Link to="/dealer" style={{ textDecoration: 'none' }}>
              <button className="btn-secondary" style={{ padding: '8px 18px', fontSize: 13 }}>
                Dashboard
              </button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
