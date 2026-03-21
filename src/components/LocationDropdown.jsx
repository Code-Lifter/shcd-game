import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../store/gameStore'

export default function LocationDropdown() {
  const navigate         = useNavigate()
  const gameLocations    = useGameStore(s => s.gameLocations)
  const visitedLocations = useGameStore(s => s.visitedLocations)
  const lockedLocations  = useGameStore(s => s.lockedLocations)

  // Group locations by district code
  const byDistrict = {}
  Object.keys(gameLocations).forEach(address => {
    const parts    = address.split(' ')
    const district = parts[parts.length - 1].toUpperCase()
    const number   = parseInt(parts[0])
    if (!byDistrict[district]) byDistrict[district] = []
    byDistrict[district].push({ address, number })
  })

  const districtOrder = ['WC', 'SW', 'NW', 'N', 'EC', 'E', 'SE', 'S']

  function handleSelect(e) {
    const address = e.target.value
    if (!address) return
    // Navigate to investigation page and pass the location via query param
    navigate(`/investigate?location=${encodeURIComponent(address)}`)
    e.target.value = '' // reset select
  }

  return (
    <select className="location-select" onChange={handleSelect} defaultValue="">
      <option value="">Select a location...</option>
      {districtOrder.map(district => {
        const locs = byDistrict[district]
        if (!locs) return null
        const sorted = [...locs].sort((a, b) => a.number - b.number)
        return (
          <optgroup key={district} label={district}>
            {sorted.map(({ address }) => {
              const visited = visitedLocations.has(address)
              const locked  = lockedLocations.has(address)
              return (
                <option
                  key={address}
                  value={address}
                  disabled={locked}
                  className={visited ? 'visited-location' : locked ? 'locked-location' : ''}
                >
                  {visited ? `✓ ${address}` : address}
                  {locked ? ' (locked)' : ''}
                </option>
              )
            })}
          </optgroup>
        )
      })}
    </select>
  )
}
