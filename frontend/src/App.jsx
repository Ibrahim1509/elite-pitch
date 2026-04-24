import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/ui/Navbar'
import Home from './pages/Home'
import LiveMatchday from './pages/LiveMatchday'
import TrainingLab from './pages/TrainingLab'
import Vault from './pages/Vault'

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/matchday" element={<LiveMatchday />} />
        <Route path="/training" element={<TrainingLab />} />
        <Route path="/vault" element={<Vault />} />
      </Routes>
    </BrowserRouter>
  )
}
