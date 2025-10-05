import { useState, useEffect } from 'react'
import { useML } from '../context/MLContext'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const ExplainableAI = ({ planet, prediction, visible, onClose }) => {
    const { getFeatureContribution } = useML()
    const [contributions, setContributions] = useState(null)

    useEffect(() => {
        if (visible && planet && prediction) {
            calculateContributions()
        }
    }, [visible, planet, prediction])

    const calculateContributions = () => {
        if (!prediction || !prediction.features) return

        const contrib = getFeatureContribution(prediction.features, prediction)
        
        // Sort by absolute contribution
        const sorted = Object.entries(contrib)
            .map(([name, value]) => ({
                name: name.replace('pl_', '').replace('st_', ''),
                fullName: name,
                value: value * 100,
                absValue: Math.abs(value)
            }))
            .sort((a, b) => b.absValue - a.absValue)

        setContributions(sorted)
    }

    if (!visible) return null

    const getFeatureDescription = (featureName) => {
        const descriptions = {
            'pl_orbper': 'Orbital period affects likelihood of detection',
            'pl_rade': 'Planet size determines transit depth',
            'pl_bmasse': 'Mass correlates with radius for validation',
            'st_rad': 'Stellar size affects transit depth calculation',
            'st_teff': 'Star temperature indicates stellar type',
            'pl_insol': 'Insolation flux determines habitability',
            'pl_eqt': 'Temperature helps validate planet type',
            'pl_orbsmax': 'Orbital distance affects detection probability',
            'pl_orbeccen': 'Eccentricity unusual in false positives',
            'st_mass': 'Stellar mass validates system dynamics',
            'st_logg': 'Surface gravity indicates stellar evolution',
            'st_met': 'Metallicity correlates with planet formation',
            'transit_depth': 'Primary signal for exoplanet detection'
        }
        return descriptions[featureName] || 'Contributing feature'
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="explainable-ai-panel" onClick={(e) => e.stopPropagation()}>
                <div className="panel-header">
                    <h2>🔍 Explainable AI - Feature Contributions</h2>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>

                {planet && (
                    <div className="planet-summary">
                        <h3>{planet.name || planet.pl_name}</h3>
                        <div className="prediction-result">
                            <div className="prediction-label">
                                <strong>Prediction:</strong>{' '}
                                <span className={`label ${prediction.predictedLabel.toLowerCase().replace(' ', '-')}`}>
                                    {prediction.predictedLabel}
                                </span>
                            </div>
                            <div className="confidence-score">
                                <strong>Confidence:</strong>{' '}
                                {(prediction.confidence * 100).toFixed(1)}%
                            </div>
                        </div>
                    </div>
                )}

                <div className="explanation-content">
                    <div className="section">
                        <h3>How the Model Made This Decision</h3>
                        <p>
                            Each feature contributes to the final classification. Positive values 
                            support the predicted class, while negative values weigh against it.
                        </p>
                    </div>

                    {contributions && (
                        <>
                            <div className="chart-section">
                                <ResponsiveContainer width="100%" height={400}>
                                    <BarChart 
                                        data={contributions} 
                                        layout="horizontal"
                                        margin={{ left: 100, right: 20 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                        <XAxis type="number" stroke="#999" />
                                        <YAxis 
                                            type="category" 
                                            dataKey="name" 
                                            stroke="#999" 
                                            width={90}
                                        />
                                        <Tooltip 
                                            contentStyle={{ 
                                                backgroundColor: '#1a1a2e', 
                                                border: '1px solid #333' 
                                            }}
                                            formatter={(value) => value.toFixed(4)}
                                        />
                                        <Bar dataKey="value">
                                            {contributions.map((entry, index) => (
                                                <Cell 
                                                    key={`cell-${index}`} 
                                                    fill={entry.value > 0 ? '#00BFFF' : '#DC143C'} 
                                                />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="feature-details">
                                <h3>Feature Details</h3>
                                <div className="features-list">
                                    {contributions.slice(0, 8).map((contrib, idx) => (
                                        <div key={idx} className="feature-detail-item">
                                            <div className="feature-header">
                                                <strong>{contrib.fullName}</strong>
                                                <span className={contrib.value > 0 ? 'positive' : 'negative'}>
                                                    {contrib.value > 0 ? '+' : ''}{contrib.value.toFixed(4)}
                                                </span>
                                            </div>
                                            <div className="feature-description">
                                                {getFeatureDescription(contrib.fullName)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}

                    <div className="section probabilities">
                        <h3>Class Probabilities</h3>
                        <div className="probability-bars">
                            {Object.entries(prediction.probabilities).map(([className, prob]) => (
                                <div key={className} className="probability-item">
                                    <div className="prob-label">{className}</div>
                                    <div className="prob-bar-container">
                                        <div 
                                            className="prob-bar"
                                            style={{ 
                                                width: `${prob * 100}%`,
                                                backgroundColor: className === prediction.predictedLabel ? '#00BFFF' : '#555'
                                            }}
                                        />
                                    </div>
                                    <div className="prob-value">{(prob * 100).toFixed(1)}%</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="section disclaimer">
                        <h4>ℹ️ About This Explanation</h4>
                        <p>
                            This explanation shows how each feature influenced the model's decision.
                            The contributions are calculated using a simplified feature attribution method.
                            Higher absolute values indicate stronger influence on the classification.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ExplainableAI
