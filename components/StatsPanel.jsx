import { useState } from 'react'
import '../assets/styles/statsPanel.css'

const StatsPanel = ({ systems }) => {
    const [isOpen, setIsOpen] = useState(false)
    
    if (!systems || systems.length === 0) return null
    
    const totalPlanets = systems.reduce((sum, sys) => sum + sys.planets.length, 0)
    const avgPlanetsPerSystem = (totalPlanets / systems.length).toFixed(1)
    
    const tempRanges = {
        hot: 0,
        warm: 0,
        earthLike: 0,
        cold: 0,
        frozen: 0
    }
    
    systems.forEach(sys => {
        sys.planets.forEach(planet => {
            const temp = planet.equilibriumTemp
            if (temp) {
                if (temp > 1000) tempRanges.hot++
                else if (temp > 400) tempRanges.warm++
                else if (temp >= 250 && temp <= 350) tempRanges.earthLike++
                else if (temp > 100) tempRanges.cold++
                else tempRanges.frozen++
            }
        })
    })
    
    return (
        <>
            <button 
                className="stats-toggle" 
                onClick={() => setIsOpen(!isOpen)}
                title="Show Statistics"
            >
                📊
            </button>
            
            {isOpen && (
                <div className="stats-panel">
                    <div className="stats-header">
                        <h3>Dataset Statistics</h3>
                        <button className="stats-close" onClick={() => setIsOpen(false)}>×</button>
                    </div>
                    
                    <div className="stats-content">
                        <div className="stat-item">
                            <span className="stat-label">Systems Displayed</span>
                            <span className="stat-value">{systems.length}</span>
                        </div>
                        
                        <div className="stat-item">
                            <span className="stat-label">Total Planets</span>
                            <span className="stat-value">{totalPlanets}</span>
                        </div>
                        
                        <div className="stat-item">
                            <span className="stat-label">Avg Planets/System</span>
                            <span className="stat-value">{avgPlanetsPerSystem}</span>
                        </div>
                        
                        <div className="stat-divider"></div>
                        
                        <div className="stat-category">
                            <h4>Temperature Distribution</h4>
                            
                            <div className="stat-bar-item">
                                <span className="stat-bar-label">🔴 Hot (&gt;1000K)</span>
                                <div className="stat-bar">
                                    <div 
                                        className="stat-bar-fill hot" 
                                        style={{ width: `${(tempRanges.hot / totalPlanets) * 100}%` }}
                                    />
                                </div>
                                <span className="stat-bar-value">{tempRanges.hot}</span>
                            </div>
                            
                            <div className="stat-bar-item">
                                <span className="stat-bar-label">🟡 Warm (400-1000K)</span>
                                <div className="stat-bar">
                                    <div 
                                        className="stat-bar-fill warm" 
                                        style={{ width: `${(tempRanges.warm / totalPlanets) * 100}%` }}
                                    />
                                </div>
                                <span className="stat-bar-value">{tempRanges.warm}</span>
                            </div>
                            
                            <div className="stat-bar-item">
                                <span className="stat-bar-label">🟢 Earth-like (250-350K)</span>
                                <div className="stat-bar">
                                    <div 
                                        className="stat-bar-fill earth" 
                                        style={{ width: `${(tempRanges.earthLike / totalPlanets) * 100}%` }}
                                    />
                                </div>
                                <span className="stat-bar-value">{tempRanges.earthLike}</span>
                            </div>
                            
                            <div className="stat-bar-item">
                                <span className="stat-bar-label">🔵 Cold (100-250K)</span>
                                <div className="stat-bar">
                                    <div 
                                        className="stat-bar-fill cold" 
                                        style={{ width: `${(tempRanges.cold / totalPlanets) * 100}%` }}
                                    />
                                </div>
                                <span className="stat-bar-value">{tempRanges.cold}</span>
                            </div>
                            
                            <div className="stat-bar-item">
                                <span className="stat-bar-label">❄️ Frozen (&lt;100K)</span>
                                <div className="stat-bar">
                                    <div 
                                        className="stat-bar-fill frozen" 
                                        style={{ width: `${(tempRanges.frozen / totalPlanets) * 100}%` }}
                                    />
                                </div>
                                <span className="stat-bar-value">{tempRanges.frozen}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default StatsPanel
