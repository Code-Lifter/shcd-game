import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore, useGameDataStore } from '../store/gameStore'
import { showToast } from './ToastManager'
import MapSelector from './MapSelector'
import EvidenceTag from './EvidenceTag'
import DossierPanel from './DossierPanel'

const LETTERS = ['A', 'B', 'C']

export default function Toolbox() {
  const navigate = useNavigate()
  const [dossierOpen, setDossierOpen] = useState(false)

  const { letters, leadsCount, visitLocation, resetGame, exportSave, importSave } = useGameStore()
  const { locations } = useGameDataStore()

  const handleLocationSelect = (address) => {
    visitLocation(address)
    navigate('/investigate')
  }

  const handleReset = () => {
    if (confirm('Reset all progress? This cannot be undone.')) {
      resetGame()
      navigate('/')
      showToast('Case progress wiped clean.', 'info')
    }
  }

  const handleImport = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const result = importSave(ev.target.result)
      showToast(result.message, result.ok ? 'success' : 'error')
      if (result.ok) navigate('/investigate')
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <>
      <div style={{ color: 'var(--parchment)' }}>

        {/* ── Title ── */}
        <div style={{
          background: 'var(--green-dk)',
          borderBottom: '2px solid var(--gold-dk)',
          padding: '1rem var(--panel-pad) 0.75rem',
          textAlign: 'center',
        }}>
          <h3 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.7rem',
            color: 'var(--gold-lt)',
          }}>
            Investigation
          </h3>
          <div style={{ height: '1px', background: 'linear-gradient(90deg,transparent,var(--gold-dk),transparent)', marginTop: '0.5rem' }} />
        </div>

        <div style={{ padding: 'var(--panel-pad)' }}>

          {/* ── Nav ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1rem' }}>
            <button className="btn-victorian" onClick={() => navigate('/')}>
              Introduction
            </button>
            <button className="btn-victorian" onClick={() => setDossierOpen(true)}>
              📁 Open Case Dossier
            </button>
          </div>

          {/* ── Map ── */}
          <div className="section-header" style={{ marginBottom: '0.6rem' }}>London Districts</div>
          <div style={{ marginBottom: '1rem' }}>
            <MapSelector locations={locations} onSelect={handleLocationSelect} />
          </div>

          {/* ── Evidence Letters ── */}
          <div className="section-header" style={{ marginBottom: '0.75rem' }}>Evidence Letters</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem', padding: '0.35rem 0 1rem' }}>
            {LETTERS.map(l => <EvidenceTag key={l} letter={l} found={letters.includes(l)} />)}
          </div>

          {/* ── Progress ── */}
          <div className="section-header" style={{ marginBottom: '0.75rem' }}>Progress</div>
          <p style={{ fontSize: '0.8rem', color: 'var(--gold-dk)', textAlign: 'center', marginBottom: '0.75rem' }}>
            Leads followed:{' '}
            <strong style={{ color: 'var(--gold)', fontFamily: 'var(--font-stamp)', fontSize: '0.85rem' }}>
              {leadsCount}
            </strong>
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1rem' }}>
            <button className="btn-victorian" onClick={() => navigate('/investigate?view=questions')}>
              Case Questions
            </button>
            <button className="btn-victorian primary" onClick={() => navigate('/solve')}>
              Solve the Case
            </button>
            <button className="btn-victorian" onClick={() => navigate('/investigate?view=credits')}>
              Credits
            </button>
          </div>

          {/* ── Case Files ── */}
          <div className="section-header" style={{ marginBottom: '0.75rem' }}>Case Files</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
              <button className="btn-victorian" style={{ fontSize: '0.68rem' }}
                onClick={() => { exportSave(); showToast('Save downloaded.', 'info') }}>
                💾 Save
              </button>
              <button className="btn-victorian" style={{ fontSize: '0.68rem' }}
                onClick={() => document.getElementById('import-file').click()}>
                📂 Load
              </button>
            </div>
            <button className="btn-victorian"
              style={{ fontSize: '0.68rem', borderColor: 'var(--stamp)', color: 'var(--stamp)' }}
              onClick={handleReset}>
              ⚠️ Reset Case
            </button>
            <input type="file" id="import-file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
          </div>

        </div>
      </div>

      <DossierPanel isOpen={dossierOpen} onClose={() => setDossierOpen(false)} />
    </>
  )
}
