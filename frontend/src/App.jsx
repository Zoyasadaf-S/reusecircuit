import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Diagnosis from './pages/Diagnosis'
import ReplaceParts from './pages/ReplaceParts'
import SellParts from './pages/SellParts'
import DealerDashboard from './pages/DealerDashboard'

export default function App() {
  const [role, setRole] = useState('user')

  return (
    <BrowserRouter>
      <Navbar role={role} setRole={setRole} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/diagnosis" element={<Diagnosis />} />
        <Route path="/replace" element={<ReplaceParts />} />
        <Route path="/sell" element={<SellParts />} />
        <Route path="/dealer" element={<DealerDashboard />} />
      </Routes>
    </BrowserRouter>
  )
}
