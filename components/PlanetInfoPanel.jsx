import { useEffect, useState } from 'react'
import '../assets/styles/planetInfo.css'
import { generatePlanetDescription, getHabitabilityScore } from '../utils/planetDescriptions'

const PlanetInfoPanel = ({ planet, onClose, onOpenLightCurve }) => {
    const [visible, setVisible] = useState(false)
    const [description, setDescription] = useState('')
    const [habitability, setHabitability] = useState(null)
    
    useEffect(() => {
        if (planet) {
            setVisible(true)
            setDescription(generatePlanetDescription(planet))
            setHabitability(getHabitabilityScore(planet))
        } else {
            setVisible(false)
            setDescription('')
            setHabitability(null)
        }
    }, [planet])
    
    if (!visible || !planet) return null
    
    return (
        <div className="planet-info-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ margin: 0 }}>{planet.name}</h3>
                {onClose && (
                    <button 
                        onClick={onClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: 'white',
                            fontSize: '24px',
                            cursor: 'pointer',
                            padding: '0',
                            width: '28px',
                            height: '28px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '4px',
                            transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.1)'}
                        onMouseLeave={(e) => e.target.style.background = 'none'}
                    >
                        ×
                    </button>
                )}
            </div>
            <div className="planet-info-details">
                {planet.mlPrediction && (
                    <div className="ml-prediction-banner">
                        <div className="ml-label">🤖 AI Classification</div>
                        <div className="ml-result">
                            <span className="prediction-label" data-prediction={planet.mlPrediction.predictedLabel}>
                                {planet.mlPrediction.predictedLabel}
                            </span>
                            <span className="confidence-badge">
                                {(planet.mlPrediction.confidence * 100).toFixed(1)}% confident
                            </span>
                        </div>
                    </div>
                )}
                <div className="info-row">
                    <span className="label">System:</span>
                    <span className="value">{planet.system}</span>
                </div>
                <div className="info-row">
                    <span className="label">Status:</span>
                    <span className="value status" data-status={planet.disposition}>
                        {planet.disposition}
                    </span>
                </div>
                
                {description && description.length > 0 && (
                    <div className="planet-description">
                        {description.map((line, idx) => (
                            <p key={idx} className="desc-line">{line}</p>
                        ))}
                    </div>
                )}
                
                {habitability && (
                    <div className="habitability-indicator">
                        <div className="hab-label">🌱 Habitability Potential</div>
                        <div className="hab-bar">
                            <div 
                                className="hab-fill" 
                                style={{ width: `${habitability.percentage}%` }}
                                data-level={habitability.label.toLowerCase()}
                            />
                        </div>
                        <div className="hab-score">{habitability.label} ({habitability.score}/{habitability.maxScore})</div>
                    </div>
                )}
                
                <div className="info-row">
                    <span className="label">Radius:</span>
                    <span className="value">{planet.planetRadius.toFixed(2)} R⊕</span>
                </div>
                {planet.planetMass && (
                    <div className="info-row">
                        <span className="label">Mass:</span>
                        <span className="value">{planet.planetMass.toFixed(2)} M⊕</span>
                    </div>
                )}
                <div className="info-row">
                    <span className="label">Period:</span>
                    <span className="value">{planet.period.toFixed(2)} days</span>
                </div>
                {planet.orbitalDistance && (
                    <div className="info-row">
                        <span className="label">Semi-major Axis:</span>
                        <span className="value">{planet.orbitalDistance.toFixed(3)} AU</span>
                    </div>
                )}
                {planet.equilibriumTemp && (
                    <div className="info-row">
                        <span className="label">Eq. Temp:</span>
                        <span className="value">{planet.equilibriumTemp.toFixed(0)} K</span>
                    </div>
                )}
                {planet.insolation && (
                    <div className="info-row">
                        <span className="label">Insolation:</span>
                        <span className="value">{planet.insolation.toFixed(2)} S⊕</span>
                    </div>
                )}
                <div className="info-row">
                    <span className="label">Discovery:</span>
                    <span className="value">{planet.discoveryYear} ({planet.discoveryMethod})</span>
                </div>
                <div className="info-row">
                    <span className="label">Facility:</span>
                    <span className="value">{planet.discoveryFacility}</span>
                </div>
            </div>
            {onOpenLightCurve && (
                <button 
                    className="light-curve-button"
                    onClick={() => onOpenLightCurve(planet)}
                    style={{
                        width: '100%',
                        padding: '12px',
                        marginTop: '16px',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        fontSize: '14px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.transform = 'translateY(-2px)'
                        e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)'
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.transform = 'translateY(0)'
                        e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)'
                    }}
                >
                    📊 View Light Curve
                </button>
            )}
        </div>
    )
}

export default PlanetInfoPanel
