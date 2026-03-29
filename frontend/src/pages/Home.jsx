import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { diagnoseDevice } from '../services/api'

const COMMON_DEVICES = [
  'iPhone 13', 'iPhone 12', 'Samsung Galaxy S21', 'Samsung Galaxy S22',
  'OnePlus 9', 'Xiaomi Mi 11', 'Dell Laptop', 'HP Laptop', 'Lenovo ThinkPad',
  'iPad Air', 'MacBook Pro', 'Realme 9 Pro'
]

const COMMON_FAULTS = [
  'Screen flickering or broken display',
  'Battery drains very fast',
  'Device not charging',
  'Overheating issues',
  'Camera not working',
  'Speaker / microphone not working',
  'Device won\'t turn on',
  'Touchscreen unresponsive',
  'Water damage',
  'Slow performance'
]

export default function Home() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ device_model: '', age: '', fault: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    if (!form.device_model || !form.fault) {
      setError('Please fill in device model and fault description.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await diagnoseDevice(form)
      navigate('/diagnosis', { state: { report: res.data, device: form } })
    } catch (e) {
      setError('AI diagnosis failed. Please check your backend is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Hero */}
      <div style={{
        maxWidth: 1100, margin: '0 auto', padding: '80px 24px 40px',
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center'
      }}>
        <div className="fade-up">
          <div style={{
            display: 'inline-block', fontSize: 12, fontWeight: 700, letterSpacing: '0.12em',
            color: 'var(--accent)', background: 'rgba(0,229,160,0.1)',
            border: '1px solid rgba(0,229,160,0.25)', borderRadius: 20,
            padding: '5px 14px', marginBottom: 20, textTransform: 'uppercase'
          }}>
            AI-Powered E-Waste Platform
          </div>
          <h1 style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.1, marginBottom: 20, letterSpacing: '-0.03em' }}>
            Don't throw it.<br />
            <span style={{ color: 'var(--accent)' }}>Diagnose it.</span>
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 17, lineHeight: 1.7, marginBottom: 32 }}>
            Enter your faulty device details. Our AI pinpoints damaged parts,
            finds you the best replacement dealers, and calculates what your
            healthy parts are worth — all in seconds.
          </p>
          <div style={{ display: 'flex', gap: 32 }}>
            {[['♻', 'Reduce E-Waste'], ['💡', 'AI Diagnosis'], ['💰', 'Recover Value']].map(([icon, label]) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 24, marginBottom: 4 }}>{icon}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <div className="card fade-up" style={{ padding: 36, animationDelay: '0.1s' }}>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 22, marginBottom: 28 }}>
            Diagnose Your Device
          </h2>

          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 8, fontWeight: 500 }}>
              Device Model *
            </label>
            <input
              list="devices"
              placeholder="e.g. iPhone 13, Samsung S21..."
              value={form.device_model}
              onChange={e => setForm({ ...form, device_model: e.target.value })}
            />
            <datalist id="devices">
              {COMMON_DEVICES.map(d => <option key={d} value={d} />)}
            </datalist>
          </div>

          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 8, fontWeight: 500 }}>
              Duration of Use
            </label>
            <select value={form.age} onChange={e => setForm({ ...form, age: e.target.value })}>
              <option value="">Select duration...</option>
              <option value="Less than 1 year">Less than 1 year</option>
              <option value="1-2 years">1–2 years</option>
              <option value="2-3 years">2–3 years</option>
              <option value="3-5 years">3–5 years</option>
              <option value="More than 5 years">More than 5 years</option>
            </select>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 8, fontWeight: 500 }}>
              Fault Description *
            </label>
            <select
              value={form.fault}
              onChange={e => setForm({ ...form, fault: e.target.value })}
              style={{ marginBottom: 10 }}
            >
              <option value="">Select a common fault...</option>
              {COMMON_FAULTS.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
            <textarea
              rows={3}
              placeholder="Or describe in your own words..."
              value={form.fault}
              onChange={e => setForm({ ...form, fault: e.target.value })}
            />
          </div>

          {error && (
            <div style={{
              background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.3)',
              borderRadius: 10, padding: '10px 16px', marginBottom: 16,
              color: '#ff6b6b', fontSize: 13
            }}>{error}</div>
          )}

          <button
            className="btn-primary"
            style={{ width: '100%', fontSize: 16, padding: '14px' }}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                <span style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid #0a0a0f', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                Analysing with AI...
              </span>
            ) : '🔍 Diagnose My Device'}
          </button>

          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>

      {/* How it works */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px 80px' }}>
        <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 20, marginBottom: 28, color: 'var(--muted)', textAlign: 'center', letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: 13 }}>
          How It Works
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {[
            { step: '01', title: 'Enter Device Details', desc: 'Input your device model, how long you\'ve used it, and what\'s gone wrong.' },
            { step: '02', title: 'AI Diagnoses Parts', desc: 'Gemini AI identifies damaged components and finds healthy parts worth recovering.' },
            { step: '03', title: 'Buy or Sell', desc: 'Buy replacement parts from verified dealers or sell your healthy parts for cash.' }
          ].map(item => (
            <div key={item.step} className="card" style={{ padding: 28 }}>
              <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 36, color: 'var(--border)', marginBottom: 12 }}>{item.step}</div>
              <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{item.title}</div>
              <div style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6 }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
