import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useGameDataStore } from './store/gameStore'
import Layout from './components/Layout'
import Introduction from './pages/Introduction'
import Investigation from './pages/Investigation'
import Solution from './pages/Solution'
import './index.css'

export default function App() {
  const loadGameData = useGameDataStore(s => s.loadGameData)

  useEffect(() => {
    loadGameData()
  }, [loadGameData])

  return (
    <BrowserRouter>
      <Routes>
        {/* All game routes share the Layout chrome */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Introduction />} />
          <Route path="investigate" element={<Investigation />} />
          <Route path="solve" element={<Solution />} />
          {/* Catch-all → home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}