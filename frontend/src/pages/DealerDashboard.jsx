import { useState, useEffect } from 'react'
import { getDealerListings } from '../services/api'

const MOCK_MY_LISTINGS = [
  { part: 'Display Panel', device: 'iPhone 13', price_inr: 2800, stock: 5, listed_date: '2024-08-01' },
  { part: 'Battery Cell', device: 'Samsung S21', price_inr: 700, stock: 11, listed_date: '2024-07-15' },
  { part: 'Camera Module', device: 'OnePlus 9', price_inr: 1200, stock: 7, listed_date: '2025-01-10' },
]

const PART_CATEGORIES = ['Display Panel', 'Battery Cell', 'Motherboard', 'Camera Module', 'Charging Port', 'Speaker', 'RAM Module', 'Back Panel']
const DEVICE_CATEGORIES = ['iPhone 13', 'Samsung S21', 'OnePlus 9', 'Xiaomi Mi 11', 'Dell Laptop', 'MacBook Pro']

const SCRAP_CATEGORIES = ['Metal', 'Plastic', 'E-Waste', 'Paper / Cardboard', 'Glass', 'Rubber', 'Other']
const SCRAP_UNITS = ['kg', 'ton', 'pcs', 'litre']
const SOURCE_TYPES = ['Household', 'Industrial', 'Commercial', 'Construction', 'Automotive', 'Other']
const CONDITIONS = ['Clean / Sorted', 'Mixed', 'Contaminated', 'Damaged']

const MOCK_SCRAP_PARTS = [
  { part: 'Display Panel', device: 'Nokia 3310', seller: 'Ramesh K', listed_date: '2024-06-01', device_age_years: 3, price_inr: 120, condition: 'Fair' },
  { part: 'Motherboard', device: 'Samsung Galaxy S3', seller: 'Priya M', listed_date: '2024-05-10', device_age_years: 5, price_inr: 300, condition: 'Fair' },
  { part: 'Battery Cell', device: 'HTC One M8', seller: 'Arjun R', listed_date: '2024-04-22', device_age_years: 4, price_inr: 80, condition: 'Fair' },
  { part: 'Charging Port', device: 'iPad 2', seller: 'Sneha V', listed_date: '2024-03-15', device_age_years: 6, price_inr: 60, condition: 'Good' },
  { part: 'Camera Module', device: 'BlackBerry Bold', seller: 'Kiran T', listed_date: '2024-02-01', device_age_years: 8, price_inr: 90, condition: 'Fair' },
]

const MOCK_FULL_SCRAP_DEVICES = [
  { device: 'Nokia 1100', seller: 'Suresh B', device_age_years: 22, listed_date: '2024-08-10', scrap_value_inr: 450 },
  { device: 'Sony Ericsson W800i', seller: 'Meena L', device_age_years: 18, listed_date: '2024-06-05', scrap_value_inr: 380 },
  { device: 'Motorola Razr V3', seller: 'Deepak P', device_age_years: 19, listed_date: '2024-05-20', scrap_value_inr: 520 },
  { device: 'Nokia 3310', seller: 'Anita S', device_age_years: 23, listed_date: '2024-04-01', scrap_value_inr: 410 },
  { device: 'Samsung CRT TV', seller: 'Vijay N', device_age_years: 15, listed_date: '2024-03-12', scrap_value_inr: 900 },
  { device: 'BPL VCR Player', seller: 'Radha K', device_age_years: 25, listed_date: '2024-02-28', scrap_value_inr: 650 },
]

const EMPTY_SCRAP_FORM = {
  sellerName: '', sellerPhone: '', sourceType: '', locality: '',
  collectionDate: new Date().toISOString().split('T')[0], tripId: '',
  materialName: '', category: '', subtype: '', condition: '',
  quantity: '', unit: 'kg', rate: '', paymentStatus: 'pending',
  processingStatus: 'pending', assignedTo: '', remarks: '',
}

function monthsOld(dateStr) {
  const listed = new Date(dateStr)
  const now = new Date()
  return (now.getFullYear() - listed.getFullYear()) * 12 + (now.getMonth() - listed.getMonth())
}

function nextScrapId(entries) {
  const nums = entries.map(e => parseInt(e.id?.split('-')[1])).filter(Boolean)
  const max = nums.length ? Math.max(...nums) : 0
  return 'RC-' + String(max + 1).padStart(3, '0')
}

export default function DealerDashboard() {
  const [activeTab, setActiveTab] = useState('buy')
  const [userListings, setUserListings] = useState([])
  const [myListings] = useState(MOCK_MY_LISTINGS)
  const [newPart, setNewPart] = useState({ part: '', device: '', price_inr: '', stock: '' })
  const [addedListings, setAddedListings] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [hoveredCard, setHoveredCard] = useState(null)
  const [selectedParts, setSelectedParts] = useState([])
  const [selectedDevices, setSelectedDevices] = useState([])
  const [conditionFilter, setConditionFilter] = useState('All')
  const [priceRange, setPriceRange] = useState({ min: '', max: '' })
  const [scrapTab, setScrapTab] = useState('parts')

  // ── Scrap Entry State ──
  const [scrapForm, setScrapForm] = useState(EMPTY_SCRAP_FORM)
  const [scrapEntries, setScrapEntries] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rc_scrap_entries') || '[]') }
    catch { return [] }
  })
  const [scrapFormError, setScrapFormError] = useState('')
  const [scrapToast, setScrapToast] = useState('')
  const [editingScrapIdx, setEditingScrapIdx] = useState(null)
  const [editScrapData, setEditScrapData] = useState(null)
  const [scrapSearch, setScrapSearch] = useState('')
  const [scrapCatFilter, setScrapCatFilter] = useState('all')

  useEffect(() => {
    getDealerListings().then(res => setUserListings(res.data)).catch(() => {})
  }, [])

  useEffect(() => {
    localStorage.setItem('rc_scrap_entries', JSON.stringify(scrapEntries))
  }, [scrapEntries])

  const computedTotal =
    scrapForm.quantity && scrapForm.rate
      ? (parseFloat(scrapForm.quantity) * parseFloat(scrapForm.rate)).toFixed(2)
      : ''

  const handleAddListing = () => {
    if (!newPart.part || !newPart.price_inr) return
    setAddedListings(prev => [...prev, {
      ...newPart,
      price_inr: parseInt(newPart.price_inr),
      stock: parseInt(newPart.stock) || 1,
      listed_date: new Date().toISOString().split('T')[0],
    }])
    setNewPart({ part: '', device: '', price_inr: '', stock: '' })
  }

  const toggleItem = (list, setList, item) => {
    setList(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item])
  }

  const clearAllFilters = () => {
    setSelectedParts([])
    setSelectedDevices([])
    setConditionFilter('All')
    setPriceRange({ min: '', max: '' })
    setSearchQuery('')
  }

  const showToast = (msg) => {
    setScrapToast(msg)
    setTimeout(() => setScrapToast(''), 2800)
  }

  const handleScrapSubmit = () => {
    const { sellerName, materialName, category, quantity, rate, collectionDate } = scrapForm
    if (!sellerName || !materialName || !category || !quantity || !rate || !collectionDate) {
      setScrapFormError('Please fill all required (*) fields.')
      return
    }
    setScrapFormError('')
    const entry = {
      id: nextScrapId(scrapEntries),
      ...scrapForm,
      quantity: parseFloat(quantity),
      rate: parseFloat(rate),
      total: parseFloat((parseFloat(quantity) * parseFloat(rate)).toFixed(2)),
    }
    setScrapEntries(prev => [entry, ...prev])
    setScrapForm(EMPTY_SCRAP_FORM)
    showToast('✓ Scrap entry saved!')
    setScrapTab('manual-list')
  }

  const handleScrapClear = () => {
    setScrapForm(EMPTY_SCRAP_FORM)
    setScrapFormError('')
  }

  const handleDeleteScrap = (idx) => {
    if (!window.confirm(`Delete entry ${scrapEntries[idx].id}?`)) return
    setScrapEntries(prev => prev.filter((_, i) => i !== idx))
    showToast('Entry deleted.')
  }

  const handleEditScrap = (idx) => {
    setEditingScrapIdx(idx)
    setEditScrapData({ ...scrapEntries[idx] })
  }

  const handleSaveEdit = () => {
    setScrapEntries(prev => prev.map((e, i) => {
      if (i !== editingScrapIdx) return e
      const qty = parseFloat(editScrapData.quantity) || e.quantity
      const rt = parseFloat(editScrapData.rate) || e.rate
      return { ...editScrapData, quantity: qty, rate: rt, total: parseFloat((qty * rt).toFixed(2)) }
    }))
    setEditingScrapIdx(null)
    setEditScrapData(null)
    showToast('✓ Entry updated!')
  }

  const filteredScrapEntries = scrapEntries.filter(e => {
    const matchCat = scrapCatFilter === 'all' || e.category === scrapCatFilter
    const q = scrapSearch.toLowerCase()
    const matchQ = !q || e.materialName?.toLowerCase().includes(q) ||
      e.sellerName?.toLowerCase().includes(q) || e.id?.toLowerCase().includes(q)
    return matchCat && matchQ
  })

  const scrapStats = {
    total: scrapEntries.length,
    value: scrapEntries.reduce((s, e) => s + (e.total || 0), 0),
    qty: scrapEntries.reduce((s, e) => s + (e.quantity || 0), 0),
    pending: scrapEntries.filter(e => e.processingStatus === 'pending').length,
  }

  const activeFilterCount = selectedParts.length + selectedDevices.length +
    (conditionFilter !== 'All' ? 1 : 0) +
    (priceRange.min || priceRange.max ? 1 : 0)

  const allMyListings = [...myListings, ...addedListings]
  const totalStock = allMyListings.reduce((s, p) => s + (p.stock || 0), 0)

  const scrapParts = [...MOCK_SCRAP_PARTS]
    .filter(p => monthsOld(p.listed_date) >= 6)
    .sort((a, b) => new Date(a.listed_date) - new Date(b.listed_date))

  const scrapDevices = [...MOCK_FULL_SCRAP_DEVICES]
    .filter(d => d.device_age_years >= 10)
    .sort((a, b) => b.device_age_years - a.device_age_years)

  const filteredListings = userListings.filter(l => {
    const matchesSearch =
      l.part?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.device?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.seller?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPart = selectedParts.length === 0 || selectedParts.includes(l.part)
    const matchesDevice = selectedDevices.length === 0 || selectedDevices.includes(l.device)
    const matchesCondition = conditionFilter === 'All' || l.condition === conditionFilter
    const matchesMin = !priceRange.min || (l.price_inr >= parseInt(priceRange.min))
    const matchesMax = !priceRange.max || (l.price_inr <= parseInt(priceRange.max))
    return matchesSearch && matchesPart && matchesDevice && matchesCondition && matchesMin && matchesMax
  })

  const statCards = [
    { label: 'Parts Available to Buy', value: userListings.length, color: 'var(--accent)', icon: '📦', tab: 'buy', hint: 'Click to browse' },
    { label: 'My Active Listings', value: allMyListings.length, color: 'var(--accent2)', icon: '🏷️', tab: 'sell', hint: 'Click to manage' },
    { label: 'Total Stock Listed', value: totalStock, color: '#aa88ff', icon: '📊', tab: 'sell', hint: 'Click to view' },
    { label: 'Scrap Eligible', value: scrapParts.length + scrapDevices.length, color: '#ff4444', icon: '🗑️', tab: 'scrap', hint: 'Click to view scrap' },
  ]

  const inp = { fontSize: 14, padding: '10px 14px' }
  const label = (txt, required) => (
    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 7 }}>
      {txt}{required && <span style={{ color: '#ff4444', marginLeft: 3 }}>*</span>}
    </label>
  )
  const fGroup = (children, full = false) => (
    <div style={{ gridColumn: full ? '1 / -1' : undefined }}>{children}</div>
  )

  const FilterSidebar = () => (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 16, padding: '20px', position: 'sticky', top: 80
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15 }}>🎛 Filters</span>
        {activeFilterCount > 0 && (
          <button onClick={clearAllFilters} style={{
            background: 'rgba(255,107,53,0.12)', border: '1px solid rgba(255,107,53,0.3)',
            borderRadius: 8, padding: '3px 10px', cursor: 'pointer',
            color: 'var(--accent2)', fontSize: 11, fontWeight: 700, fontFamily: 'Syne'
          }}>Clear {activeFilterCount}</button>
        )}
      </div>
      <div style={{ height: 1, background: 'var(--border)', marginBottom: 18 }} />
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>🔩 Part Name</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {PART_CATEGORIES.map(part => {
            const isChecked = selectedParts.includes(part)
            return (
              <label key={part} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
                onClick={() => toggleItem(selectedParts, setSelectedParts, part)}>
                <div style={{
                  width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                  background: isChecked ? 'var(--accent)' : 'var(--surface2)',
                  border: `2px solid ${isChecked ? 'var(--accent)' : 'var(--border)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s'
                }}>
                  {isChecked && <span style={{ color: '#0a0a0f', fontSize: 10, fontWeight: 800 }}>✓</span>}
                </div>
                <span style={{ fontSize: 13, color: isChecked ? 'var(--text)' : 'var(--muted)', transition: 'color 0.15s' }}>{part}</span>
              </label>
            )
          })}
        </div>
      </div>
      <div style={{ height: 1, background: 'var(--border)', marginBottom: 18 }} />
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>📱 Device</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {DEVICE_CATEGORIES.map(device => {
            const isChecked = selectedDevices.includes(device)
            return (
              <label key={device} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
                onClick={() => toggleItem(selectedDevices, setSelectedDevices, device)}>
                <div style={{
                  width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                  background: isChecked ? 'var(--accent)' : 'var(--surface2)',
                  border: `2px solid ${isChecked ? 'var(--accent)' : 'var(--border)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s'
                }}>
                  {isChecked && <span style={{ color: '#0a0a0f', fontSize: 10, fontWeight: 800 }}>✓</span>}
                </div>
                <span style={{ fontSize: 13, color: isChecked ? 'var(--text)' : 'var(--muted)', transition: 'color 0.15s' }}>{device}</span>
              </label>
            )
          })}
        </div>
      </div>
      <div style={{ height: 1, background: 'var(--border)', marginBottom: 18 }} />
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>✅ Condition</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {['All', 'Good', 'Fair'].map(cond => (
            <label key={cond} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
              onClick={() => setConditionFilter(cond)}>
              <div style={{
                width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
                background: conditionFilter === cond ? 'var(--accent)' : 'var(--surface2)',
                border: `2px solid ${conditionFilter === cond ? 'var(--accent)' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s'
              }}>
                {conditionFilter === cond && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#0a0a0f' }} />}
              </div>
              <span style={{ fontSize: 13, color: conditionFilter === cond ? 'var(--text)' : 'var(--muted)', transition: 'color 0.15s' }}>
                {cond === 'All' ? 'All Conditions' : cond}
              </span>
            </label>
          ))}
        </div>
      </div>
      <div style={{ height: 1, background: 'var(--border)', marginBottom: 18 }} />
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>💰 Price Range (₹)</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input type="number" placeholder="Min" value={priceRange.min}
            onChange={e => setPriceRange(p => ({ ...p, min: e.target.value }))}
            style={{ fontSize: 13, padding: '8px 10px' }} />
          <input type="number" placeholder="Max" value={priceRange.max}
            onChange={e => setPriceRange(p => ({ ...p, max: e.target.value }))}
            style={{ fontSize: 13, padding: '8px 10px' }} />
        </div>
      </div>
    </div>
  )

  const FormSection = ({ title, children }) => (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 16, padding: '24px 28px', marginBottom: 24,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 13, color: '#ff4444', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{title}</span>
        <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '16px' }}>
        {children}
      </div>
    </div>
  )

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 24px' }}>

      {/* Header */}
      <div className="fade-up" style={{ marginBottom: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
          <div style={{
            background: 'rgba(255,107,53,0.15)', border: '1px solid rgba(255,107,53,0.3)',
            borderRadius: 10, padding: '4px 14px', fontSize: 12, fontWeight: 700,
            color: 'var(--accent2)', fontFamily: 'Syne', letterSpacing: '0.08em'
          }}>DEALER MODE</div>
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.02em' }}>Dealer Dashboard</h1>
        <p style={{ color: 'var(--muted)', fontSize: 15, marginTop: 6 }}>
          Buy healthy parts, manage listings, or browse scrap-eligible items.
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 32 }}>
        {statCards.map(s => (
          <div key={s.label} onClick={() => setActiveTab(s.tab)}
            onMouseEnter={() => setHoveredCard(s.label)} onMouseLeave={() => setHoveredCard(null)}
            style={{
              padding: '20px 24px', borderRadius: 16, cursor: 'pointer',
              background: activeTab === s.tab ? `${s.color}12` : 'var(--surface)',
              border: `1px solid ${activeTab === s.tab ? s.color : hoveredCard === s.label ? s.color + '66' : 'var(--border)'}`,
              transform: hoveredCard === s.label ? 'translateY(-4px)' : 'translateY(0)',
              boxShadow: hoveredCard === s.label ? `0 8px 24px ${s.color}22` : 'none',
              transition: 'all 0.2s ease', position: 'relative', overflow: 'hidden'
            }}>
            {activeTab === s.tab && (
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: s.color, borderRadius: '16px 16px 0 0' }} />
            )}
            <div style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 28, color: s.color }}>{s.value}</div>
            <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{s.label}</div>
            <div style={{ fontSize: 11, color: s.color, marginTop: 8, fontWeight: 600, opacity: hoveredCard === s.label || activeTab === s.tab ? 1 : 0, transition: 'opacity 0.2s' }}>{s.hint} →</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', marginBottom: 28 }}>
        {[
          { id: 'buy', label: '📦 Buy From Users' },
          { id: 'sell', label: '🏷️ My Listings' },
          { id: 'add', label: '➕ Add New Listing' },
          { id: 'scrap', label: '🗑️ Scrap Dealer Zone' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            padding: '12px 24px', border: 'none', cursor: 'pointer',
            fontFamily: 'Syne', fontWeight: 600, fontSize: 14, background: 'transparent',
            color: activeTab === tab.id ? tab.id === 'scrap' ? '#ff4444' : 'var(--accent)' : 'var(--muted)',
            borderBottom: activeTab === tab.id ? `2px solid ${tab.id === 'scrap' ? '#ff4444' : 'var(--accent)'}` : '2px solid transparent',
            transition: 'all 0.2s', marginBottom: -1
          }}>{tab.label}</button>
        ))}
      </div>

      {/* ── Tab: Buy From Users ── */}
      {activeTab === 'buy' && (
        <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 24, alignItems: 'start' }}>
          <FilterSidebar />
          <div>
            <div style={{ position: 'relative', marginBottom: 14 }}>
              <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', fontSize: 16, pointerEvents: 'none' }}>🔍</span>
              <input placeholder="Search by part, device or seller..." value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ paddingLeft: 44, paddingRight: searchQuery ? 44 : 16 }} />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} style={{
                  position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                  background: 'var(--border)', border: 'none', borderRadius: '50%',
                  width: 22, height: 22, cursor: 'pointer', color: 'var(--muted)',
                  fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>✕</button>
              )}
            </div>
            {activeFilterCount > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                {selectedParts.map(p => (
                  <span key={p} onClick={() => toggleItem(selectedParts, setSelectedParts, p)} style={{
                    fontSize: 11, padding: '3px 10px', borderRadius: 20, cursor: 'pointer',
                    background: 'rgba(0,229,160,0.1)', color: 'var(--accent)', border: '1px solid rgba(0,229,160,0.25)', fontWeight: 600
                  }}>🔩 {p} ✕</span>
                ))}
                {selectedDevices.map(d => (
                  <span key={d} onClick={() => toggleItem(selectedDevices, setSelectedDevices, d)} style={{
                    fontSize: 11, padding: '3px 10px', borderRadius: 20, cursor: 'pointer',
                    background: 'rgba(170,136,255,0.1)', color: '#aa88ff', border: '1px solid rgba(170,136,255,0.25)', fontWeight: 600
                  }}>📱 {d} ✕</span>
                ))}
                {conditionFilter !== 'All' && (
                  <span onClick={() => setConditionFilter('All')} style={{
                    fontSize: 11, padding: '3px 10px', borderRadius: 20, cursor: 'pointer',
                    background: 'rgba(255,170,0,0.1)', color: '#ffaa00', border: '1px solid rgba(255,170,0,0.25)', fontWeight: 600
                  }}>✅ {conditionFilter} ✕</span>
                )}
                {(priceRange.min || priceRange.max) && (
                  <span onClick={() => setPriceRange({ min: '', max: '' })} style={{
                    fontSize: 11, padding: '3px 10px', borderRadius: 20, cursor: 'pointer',
                    background: 'rgba(255,107,53,0.1)', color: 'var(--accent2)', border: '1px solid rgba(255,107,53,0.25)', fontWeight: 600
                  }}>💰 ₹{priceRange.min || '0'} – ₹{priceRange.max || '∞'} ✕</span>
                )}
              </div>
            )}
            <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
              Showing <strong style={{ color: 'var(--text)' }}>{filteredListings.length}</strong> of {userListings.length} listings
            </div>
            {filteredListings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
                <div style={{ fontSize: 16, marginBottom: 8 }}>No listings match your filters.</div>
                <button className="btn-secondary" style={{ padding: '8px 20px', fontSize: 13, marginTop: 8 }} onClick={clearAllFilters}>Clear All Filters</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {filteredListings.map((listing, i) => (
                  <div key={i} className="card" style={{ padding: '20px 24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 17, marginBottom: 4 }}>
                          {searchQuery && listing.part?.toLowerCase().includes(searchQuery.toLowerCase())
                            ? <span dangerouslySetInnerHTML={{ __html: listing.part.replace(new RegExp(`(${searchQuery})`, 'gi'), '<mark style="background:rgba(0,229,160,0.25);color:var(--accent);border-radius:3px;padding:0 2px">$1</mark>') }} />
                            : listing.part}
                        </div>
                        <div style={{ color: 'var(--muted)', fontSize: 13 }}>
                          📱 {listing.device} &nbsp;·&nbsp; 👤 {listing.seller} &nbsp;·&nbsp;
                          <span style={{ color: listing.condition === 'Good' ? 'var(--accent)' : '#ffaa00', fontWeight: 600 }}>● {listing.condition}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 22, color: 'var(--accent)' }}>₹{listing.price_inr?.toLocaleString()}</div>
                          <div style={{ color: 'var(--muted)', fontSize: 11 }}>seller's ask</div>
                        </div>
                        <button className="btn-primary" style={{ padding: '8px 20px', fontSize: 13 }}>📩 Contact Seller</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Tab: My Listings ── */}
      {activeTab === 'sell' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {allMyListings.map((item, i) => (
            <div key={i} className="card" style={{ padding: '18px 24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{item.part}</div>
                  <div style={{ color: 'var(--muted)', fontSize: 13 }}>📱 {item.device} &nbsp;·&nbsp; Stock: {item.stock} units</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 22, color: 'var(--accent2)' }}>₹{item.price_inr?.toLocaleString()}</div>
                  <span style={{ fontSize: 11, padding: '3px 12px', borderRadius: 20, background: 'rgba(0,229,160,0.1)', color: 'var(--accent)', border: '1px solid rgba(0,229,160,0.2)', fontWeight: 600 }}>Active</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Tab: Add Listing ── */}
      {activeTab === 'add' && (
        <div className="card" style={{ padding: 32, maxWidth: 540 }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 20, marginBottom: 24 }}>List a New Part for Sale</h3>
          {[
            { label: 'Part Name *', key: 'part', placeholder: 'e.g. Display Panel' },
            { label: 'Compatible Device', key: 'device', placeholder: 'e.g. iPhone 13' },
            { label: 'Price (₹) *', key: 'price_inr', placeholder: 'e.g. 2800', type: 'number' },
            { label: 'Stock Quantity', key: 'stock', placeholder: 'e.g. 5', type: 'number' },
          ].map(field => (
            <div key={field.key} style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--muted)', marginBottom: 8, fontWeight: 500 }}>{field.label}</label>
              <input type={field.type || 'text'} placeholder={field.placeholder}
                value={newPart[field.key]} onChange={e => setNewPart({ ...newPart, [field.key]: e.target.value })} />
            </div>
          ))}
          <button className="btn-primary" style={{ width: '100%', marginTop: 8 }}
            onClick={handleAddListing} disabled={!newPart.part || !newPart.price_inr}>
            ➕ Add to My Listings
          </button>
        </div>
      )}

      {/* ── Tab: Scrap Dealer Zone ── */}
      {activeTab === 'scrap' && (
        <div>
          {/* Banner */}
          <div style={{
            background: 'rgba(255,68,68,0.07)', border: '1px solid rgba(255,68,68,0.25)',
            borderRadius: 14, padding: '18px 24px', marginBottom: 28,
            display: 'flex', alignItems: 'flex-start', gap: 16
          }}>
            <div style={{ fontSize: 32 }}>🗑️</div>
            <div>
              <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, color: '#ff4444', marginBottom: 4 }}>Scrap Dealer Zone</div>
              <div style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6 }}>
                Browse auto-flagged scrap listings, or <strong style={{ color: 'var(--text)' }}>manually log collected scrap</strong> with full seller and material details.
              </div>
            </div>
          </div>

          {/* Sub Tabs */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 28, flexWrap: 'wrap' }}>
            {[
              { id: 'parts',       label: `🔩 Old Spare Parts (${scrapParts.length})` },
              { id: 'devices',     label: `📟 Full Device Scrap (${scrapDevices.length})` },
              { id: 'manual-add',  label: '✏️ Add Scrap Entry' },
              { id: 'manual-list', label: `📋 My Scrap Entries (${scrapEntries.length})` },
            ].map(t => (
              <button key={t.id} onClick={() => setScrapTab(t.id)} style={{
                padding: '10px 18px', borderRadius: 10, border: 'none', cursor: 'pointer',
                fontFamily: 'Syne', fontWeight: 600, fontSize: 13,
                background: scrapTab === t.id ? 'rgba(255,68,68,0.15)' : 'var(--surface2)',
                color: scrapTab === t.id ? '#ff4444' : 'var(--muted)',
                border: `1px solid ${scrapTab === t.id ? '#ff444466' : 'var(--border)'}`,
                transition: 'all 0.2s',
              }}>{t.label}</button>
            ))}
          </div>

          {/* Old Spare Parts */}
          {scrapTab === 'parts' && (
            <div>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
                Sorted by <strong style={{ color: '#ff4444' }}>longest listed first</strong>.
              </div>
              {scrapParts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>✅</div>
                  <div>No spare parts older than 6 months right now.</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {scrapParts.map((item, i) => {
                    const age = monthsOld(item.listed_date)
                    return (
                      <div key={i} className="card" style={{ padding: '20px 24px', borderColor: age >= 12 ? '#ff444466' : '#ff990066' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                              <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16 }}>{item.part}</span>
                              <span style={{ fontSize: 11, padding: '2px 10px', borderRadius: 20, fontWeight: 700, background: age >= 12 ? 'rgba(255,68,68,0.15)' : 'rgba(255,153,0,0.15)', color: age >= 12 ? '#ff4444' : '#ff9900', border: `1px solid ${age >= 12 ? '#ff444444' : '#ff990044'}` }}>⏱ {age} months old</span>
                            </div>
                            <div style={{ color: 'var(--muted)', fontSize: 13 }}>
                              📱 {item.device} &nbsp;·&nbsp; 👤 {item.seller} &nbsp;·&nbsp;
                              <span style={{ color: item.condition === 'Good' ? 'var(--accent)' : '#ffaa00', fontWeight: 600 }}>● {item.condition}</span>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 20, color: '#ff4444' }}>₹{item.price_inr?.toLocaleString()}</div>
                              <div style={{ color: 'var(--muted)', fontSize: 11 }}>scrap price</div>
                            </div>
                            <button style={{ background: '#ff444422', border: '1px solid #ff444466', color: '#ff4444', borderRadius: 10, padding: '8px 18px', cursor: 'pointer', fontFamily: 'Syne', fontWeight: 700, fontSize: 13 }}>🗑️ Buy Scrap</button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Full Device Scrap */}
          {scrapTab === 'devices' && (
            <div>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
                Devices <strong style={{ color: '#ff4444' }}>older than 10 years</strong> — sorted oldest first.
              </div>
              {scrapDevices.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>✅</div>
                  <div>No devices older than 10 years listed.</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {scrapDevices.map((item, i) => (
                    <div key={i} className="card" style={{ padding: '20px 24px', borderColor: '#ff444455' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                            <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16 }}>{item.device}</span>
                            <span style={{ fontSize: 11, padding: '2px 10px', borderRadius: 20, fontWeight: 700, background: 'rgba(255,68,68,0.15)', color: '#ff4444', border: '1px solid #ff444444' }}>📅 {item.device_age_years} years old</span>
                            {item.device_age_years >= 20 && (
                              <span style={{ fontSize: 11, padding: '2px 10px', borderRadius: 20, fontWeight: 700, background: 'rgba(170,136,255,0.15)', color: '#aa88ff', border: '1px solid #aa88ff44' }}>Vintage</span>
                            )}
                          </div>
                          <div style={{ color: 'var(--muted)', fontSize: 13 }}>
                            👤 {item.seller} &nbsp;·&nbsp; Listed: {new Date(item.listed_date).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 20, color: '#ff4444' }}>₹{item.scrap_value_inr?.toLocaleString()}</div>
                            <div style={{ color: 'var(--muted)', fontSize: 11 }}>scrap value</div>
                          </div>
                          <button style={{ background: '#ff444422', border: '1px solid #ff444466', color: '#ff4444', borderRadius: 10, padding: '8px 18px', cursor: 'pointer', fontFamily: 'Syne', fontWeight: 700, fontSize: 13 }}>🗑️ Claim Device</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── NEW: Add Scrap Entry ── */}
          {scrapTab === 'manual-add' && (
            <div>
              {scrapFormError && (
                <div style={{ background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.35)', borderRadius: 10, padding: '12px 18px', marginBottom: 20, color: '#ff4444', fontSize: 13, fontWeight: 600 }}>⚠️ {scrapFormError}</div>
              )}
              <FormSection title="Seller / Source Information">
                {fGroup(<>{label('Seller Name', true)}<input style={inp} placeholder="Full name or company" value={scrapForm.sellerName} onChange={e => setScrapForm(f => ({ ...f, sellerName: e.target.value }))} /></>)}
                {fGroup(<>{label('Contact Number')}<input style={inp} placeholder="+91 XXXXX XXXXX" type="tel" value={scrapForm.sellerPhone} onChange={e => setScrapForm(f => ({ ...f, sellerPhone: e.target.value }))} /></>)}
                {fGroup(<>{label('Source Type')}<select style={inp} value={scrapForm.sourceType} onChange={e => setScrapForm(f => ({ ...f, sourceType: e.target.value }))}><option value="">Select source</option>{SOURCE_TYPES.map(s => <option key={s}>{s}</option>)}</select></>)}
                {fGroup(<>{label('Locality / Area')}<input style={inp} placeholder="Area, city" value={scrapForm.locality} onChange={e => setScrapForm(f => ({ ...f, locality: e.target.value }))} /></>)}
                {fGroup(<>{label('Collection Date', true)}<input style={inp} type="date" value={scrapForm.collectionDate} onChange={e => setScrapForm(f => ({ ...f, collectionDate: e.target.value }))} /></>)}
                {fGroup(<>{label('Vehicle / Trip ID')}<input style={inp} placeholder="e.g. TRP-2024-042" value={scrapForm.tripId} onChange={e => setScrapForm(f => ({ ...f, tripId: e.target.value }))} /></>)}
              </FormSection>
              <FormSection title="Scrap Material Details">
                {fGroup(<>{label('Material Name', true)}<input style={inp} placeholder="e.g. Copper Wire, Old Newspaper" value={scrapForm.materialName} onChange={e => setScrapForm(f => ({ ...f, materialName: e.target.value }))} /></>)}
                {fGroup(<>{label('Category', true)}<select style={inp} value={scrapForm.category} onChange={e => setScrapForm(f => ({ ...f, category: e.target.value }))}><option value="">Select category</option>{SCRAP_CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></>)}
                {fGroup(<>{label('Sub-type / Grade')}<input style={inp} placeholder="e.g. Copper Grade A, HDPE" value={scrapForm.subtype} onChange={e => setScrapForm(f => ({ ...f, subtype: e.target.value }))} /></>)}
                {fGroup(<>{label('Condition')}<select style={inp} value={scrapForm.condition} onChange={e => setScrapForm(f => ({ ...f, condition: e.target.value }))}><option value="">Select condition</option>{CONDITIONS.map(c => <option key={c}>{c}</option>)}</select></>)}
                {fGroup(<>{label('Quantity', true)}<div style={{ display: 'flex', gap: 8 }}><input style={{ ...inp, flex: 1 }} type="number" placeholder="0.00" min="0" step="0.01" value={scrapForm.quantity} onChange={e => setScrapForm(f => ({ ...f, quantity: e.target.value }))} /><select style={{ ...inp, width: 80, flexShrink: 0 }} value={scrapForm.unit} onChange={e => setScrapForm(f => ({ ...f, unit: e.target.value }))}>{SCRAP_UNITS.map(u => <option key={u}>{u}</option>)}</select></div></>)}
                {fGroup(<>{label('Rate per kg (₹)', true)}<div style={{ display: 'flex' }}><div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRight: 'none', borderRadius: '10px 0 0 10px', padding: '0 14px', display: 'flex', alignItems: 'center', color: 'var(--muted)', fontSize: 14 }}>₹</div><input style={{ ...inp, borderRadius: '0 10px 10px 0' }} type="number" placeholder="0.00" min="0" step="0.01" value={scrapForm.rate} onChange={e => setScrapForm(f => ({ ...f, rate: e.target.value }))} /></div></>)}
                {fGroup(<>{label('Total Amount (₹)')}<input style={{ ...inp, color: 'var(--accent)', fontWeight: 700 }} readOnly value={computedTotal ? `₹ ${computedTotal}` : ''} placeholder="Auto-calculated" /></>)}
                {fGroup(<>{label('Payment Status')}<select style={inp} value={scrapForm.paymentStatus} onChange={e => setScrapForm(f => ({ ...f, paymentStatus: e.target.value }))}><option value="pending">Pending</option><option value="paid">Paid</option><option value="partial">Partial</option></select></>)}
                {fGroup(<>{label('Processing Status')}<select style={inp} value={scrapForm.processingStatus} onChange={e => setScrapForm(f => ({ ...f, processingStatus: e.target.value }))}><option value="pending">Pending</option><option value="collected">Collected</option><option value="processed">Processed</option></select></>)}
                {fGroup(<>{label('Assigned To')}<input style={inp} placeholder="Staff / team name" value={scrapForm.assignedTo} onChange={e => setScrapForm(f => ({ ...f, assignedTo: e.target.value }))} /></>)}
                {fGroup(<>{label('Remarks / Notes')}<textarea style={{ ...inp, minHeight: 80, resize: 'vertical' }} placeholder="Any additional details..." value={scrapForm.remarks} onChange={e => setScrapForm(f => ({ ...f, remarks: e.target.value }))} /></>, true)}
              </FormSection>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn-primary" onClick={handleScrapSubmit}>✓ Save Scrap Entry</button>
                <button className="btn-secondary" onClick={handleScrapClear}>✕ Clear Form</button>
              </div>
            </div>
          )}

          {/* ── NEW: My Scrap Entries ── */}
          {scrapTab === 'manual-list' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
                {[
                  { label: 'Total Entries', value: scrapStats.total, color: '#ff4444' },
                  { label: 'Total Value', value: `₹${scrapStats.value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, color: 'var(--accent)' },
                  { label: 'Total Qty (kg)', value: scrapStats.qty.toFixed(1) + ' kg', color: 'var(--accent2)' },
                  { label: 'Pending', value: scrapStats.pending, color: '#ffaa00' },
                ].map(s => (
                  <div key={s.label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '14px 18px' }}>
                    <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>{s.label}</div>
                    <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 22, color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
                  <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 15, pointerEvents: 'none' }}>🔍</span>
                  <input placeholder="Search by material, seller, ID..." style={{ paddingLeft: 40, fontSize: 14 }} value={scrapSearch} onChange={e => setScrapSearch(e.target.value)} />
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {['all', ...SCRAP_CATEGORIES].map(cat => (
                    <button key={cat} onClick={() => setScrapCatFilter(cat)} style={{ padding: '7px 14px', borderRadius: 20, border: 'none', cursor: 'pointer', fontFamily: 'Syne', fontWeight: 600, fontSize: 12, background: scrapCatFilter === cat ? 'rgba(255,68,68,0.15)' : 'var(--surface2)', color: scrapCatFilter === cat ? '#ff4444' : 'var(--muted)', border: `1px solid ${scrapCatFilter === cat ? '#ff444455' : 'var(--border)'}` }}>{cat === 'all' ? 'All' : cat}</button>
                  ))}
                </div>
              </div>
              {filteredScrapEntries.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>♻️</div>
                  <div style={{ fontSize: 15, marginBottom: 12 }}>No scrap entries yet.</div>
                  <button style={{ background: '#ff444422', border: '1px solid #ff444466', color: '#ff4444', borderRadius: 10, padding: '9px 22px', cursor: 'pointer', fontFamily: 'Syne', fontWeight: 700, fontSize: 13 }} onClick={() => setScrapTab('manual-add')}>✏️ Add First Entry</button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {filteredScrapEntries.map((entry) => {
                    const realIdx = scrapEntries.indexOf(entry)
                    const statusColor = { pending: '#ffaa00', collected: 'var(--accent)', processed: '#aa88ff' }[entry.processingStatus] || 'var(--muted)'
                    return (
                      <div key={entry.id} className="card" style={{ padding: '18px 24px', borderColor: 'rgba(255,68,68,0.2)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 5, flexWrap: 'wrap' }}>
                              <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 15 }}>{entry.materialName}</span>
                              <span style={{ fontSize: 10, padding: '2px 9px', borderRadius: 20, fontWeight: 700, background: 'rgba(255,68,68,0.1)', color: '#ff4444', border: '1px solid #ff444433' }}>{entry.id}</span>
                              <span style={{ fontSize: 10, padding: '2px 9px', borderRadius: 20, fontWeight: 700, background: `${statusColor}18`, color: statusColor, border: `1px solid ${statusColor}44` }}>{entry.processingStatus}</span>
                            </div>
                            <div style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.7 }}>
                              👤 {entry.sellerName}
                              {entry.locality && <> &nbsp;·&nbsp; 📍 {entry.locality}</>}
                              &nbsp;·&nbsp; 🗂 {entry.category}
                              &nbsp;·&nbsp; ⚖️ {entry.quantity} {entry.unit}
                              &nbsp;·&nbsp; 📅 {entry.collectionDate}
                            </div>
                            {entry.remarks && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4, fontStyle: 'italic' }}>"{entry.remarks}"</div>}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 19, color: '#ff4444' }}>₹{entry.total?.toLocaleString('en-IN')}</div>
                              <div style={{ fontSize: 11, color: 'var(--muted)' }}>₹{entry.rate}/kg</div>
                            </div>
                            <button onClick={() => handleEditScrap(realIdx)} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--muted)', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontFamily: 'Syne', fontWeight: 600, fontSize: 12 }}>Edit</button>
                            <button onClick={() => handleDeleteScrap(realIdx)} style={{ background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.25)', color: '#ff4444', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontFamily: 'Syne', fontWeight: 600, fontSize: 12 }}>Del</button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Edit Modal */}
      {editingScrapIdx !== null && editScrapData && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.72)', display: 'grid', placeItems: 'center', zIndex: 300, backdropFilter: 'blur(4px)' }}
          onClick={e => e.target === e.currentTarget && setEditingScrapIdx(null)}>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '28px', width: 'min(560px, 95vw)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
              <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 18 }}>Edit Scrap Entry</span>
              <button onClick={() => setEditingScrapIdx(null)} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--muted)', width: 32, height: 32, borderRadius: 8, cursor: 'pointer', fontSize: 15, display: 'grid', placeItems: 'center' }}>✕</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[
                { key: 'sellerName', lbl: 'Seller Name' },
                { key: 'materialName', lbl: 'Material Name' },
                { key: 'locality', lbl: 'Locality' },
                { key: 'quantity', lbl: 'Quantity', type: 'number' },
                { key: 'rate', lbl: 'Rate (₹/kg)', type: 'number' },
                { key: 'assignedTo', lbl: 'Assigned To' },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>{f.lbl}</label>
                  <input style={inp} type={f.type || 'text'} value={editScrapData[f.key] || ''} onChange={e => setEditScrapData(d => ({ ...d, [f.key]: e.target.value }))} />
                </div>
              ))}
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>Category</label>
                <select style={inp} value={editScrapData.category} onChange={e => setEditScrapData(d => ({ ...d, category: e.target.value }))}>
                  {SCRAP_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>Processing Status</label>
                <select style={inp} value={editScrapData.processingStatus} onChange={e => setEditScrapData(d => ({ ...d, processingStatus: e.target.value }))}>
                  <option value="pending">Pending</option>
                  <option value="collected">Collected</option>
                  <option value="processed">Processed</option>
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>Remarks</label>
                <textarea style={{ ...inp, minHeight: 70, resize: 'vertical' }} value={editScrapData.remarks || ''} onChange={e => setEditScrapData(d => ({ ...d, remarks: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <button className="btn-primary" onClick={handleSaveEdit}>Save Changes</button>
              <button className="btn-secondary" onClick={() => setEditingScrapIdx(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {scrapToast && (
        <div style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 999,
          background: scrapToast.startsWith('✓') ? 'var(--accent)' : '#ff4444',
          color: scrapToast.startsWith('✓') ? '#0a0a0f' : '#fff',
          fontFamily: 'Syne', fontWeight: 700, fontSize: 14,
          padding: '12px 22px', borderRadius: 10,
          boxShadow: '0 8px 28px rgba(0,0,0,0.35)',
          animation: 'fadeUp 0.3s ease',
        }}>{scrapToast}</div>
      )}
    </div>
  )
}