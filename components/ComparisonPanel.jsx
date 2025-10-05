import { useState } from 'react'
import { 
    RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts'

const ComparisonPanel = ({ planets, visible, onClose }) => {
    const [comparisonType, setComparisonType] = useState('radar')

    if (!visible || !planets || planets.length === 0) return null

    // Normalize values for radar chart (0-1 scale)
    const normalizeValue = (value, max) => {
        if (!value || isNaN(value)) return 0
        return Math.min((value / max) * 100, 100)
    }

    // Prepare radar chart data
    const radarData = [
        {
            parameter: 'Radius',
            ...Object.fromEntries(planets.map((p, i) => [
                `Planet ${i + 1}`,
                normalizeValue(p.pl_rade || p.planetRadius, 20)
            ]))
        },
        {
            parameter: 'Mass',
            ...Object.fromEntries(planets.map((p, i) => [
                `Planet ${i + 1}`,
                normalizeValue(p.pl_bmasse || p.planetMass, 1000)
            ]))
        },
        {
            parameter: 'Period',
            ...Object.fromEntries(planets.map((p, i) => [
                `Planet ${i + 1}`,
                normalizeValue(p.pl_orbper || p.period, 1000)
            ]))
        },
        {
            parameter: 'Insolation',
            ...Object.fromEntries(planets.map((p, i) => [
                `Planet ${i + 1}`,
                normalizeValue(p.pl_insol || p.insolation, 100)
            ]))
        },
        {
            parameter: 'Temp',
            ...Object.fromEntries(planets.map((p, i) => [
                `Planet ${i + 1}`,
                normalizeValue(p.pl_eqt || p.equilibriumTemp, 2000)
            ]))
        }
    ]

    // Prepare bar chart data for raw values
    const barData = planets.map((p, i) => ({
        name: p.name || p.pl_name || `Planet ${i + 1}`,
        radius: p.pl_rade || p.planetRadius,
        mass: p.pl_bmasse || p.planetMass,
        period: p.pl_orbper || p.period
    }))

    const COLORS = ['#00BFFF', '#FFD700', '#DC143C', '#32CD32', '#FF6347']

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="comparison-panel" onClick={(e) => e.stopPropagation()}>
                <div className="panel-header">
                    <h2>📊 Planet Comparison</h2>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>

                <div className="comparison-controls">
                    <button 
                        className={comparisonType === 'radar' ? 'active' : ''}
                        onClick={() => setComparisonType('radar')}
                    >
                        Radar Chart
                    </button>
                    <button 
                        className={comparisonType === 'bars' ? 'active' : ''}
                        onClick={() => setComparisonType('bars')}
                    >
                        Bar Chart
                    </button>
                    <button 
                        className={comparisonType === 'table' ? 'active' : ''}
                        onClick={() => setComparisonType('table')}
                    >
                        Data Table
                    </button>
                </div>

                <div className="comparison-content">
                    {comparisonType === 'radar' && (
                        <div className="radar-section">
                            <ResponsiveContainer width="100%" height={400}>
                                <RadarChart data={radarData}>
                                    <PolarGrid stroke="#333" />
                                    <PolarAngleAxis dataKey="parameter" stroke="#999" />
                                    <PolarRadiusAxis stroke="#999" />
                                    {planets.map((p, i) => (
                                        <Radar
                                            key={i}
                                            name={p.name || p.pl_name || `Planet ${i + 1}`}
                                            dataKey={`Planet ${i + 1}`}
                                            stroke={COLORS[i % COLORS.length]}
                                            fill={COLORS[i % COLORS.length]}
                                            fillOpacity={0.3}
                                        />
                                    ))}
                                    <Legend />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #333' }}
                                    />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    )}

                    {comparisonType === 'bars' && (
                        <div className="bars-section">
                            <h3>Planetary Radius (Earth Radii)</h3>
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={barData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                    <XAxis dataKey="name" stroke="#999" />
                                    <YAxis stroke="#999" />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #333' }}
                                    />
                                    <Bar dataKey="radius" fill="#00BFFF" />
                                </BarChart>
                            </ResponsiveContainer>

                            <h3>Orbital Period (Days)</h3>
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={barData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                    <XAxis dataKey="name" stroke="#999" />
                                    <YAxis stroke="#999" />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #333' }}
                                    />
                                    <Bar dataKey="period" fill="#FFD700" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}

                    {comparisonType === 'table' && (
                        <div className="table-section">
                            <table className="comparison-table">
                                <thead>
                                    <tr>
                                        <th>Parameter</th>
                                        {planets.map((p, i) => (
                                            <th key={i}>{p.name || p.pl_name || `Planet ${i + 1}`}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td><strong>Radius (R⊕)</strong></td>
                                        {planets.map((p, i) => (
                                            <td key={i}>{(p.pl_rade || p.planetRadius || 0).toFixed(2)}</td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td><strong>Mass (M⊕)</strong></td>
                                        {planets.map((p, i) => (
                                            <td key={i}>
                                                {p.pl_bmasse || p.planetMass 
                                                    ? (p.pl_bmasse || p.planetMass).toFixed(2) 
                                                    : 'N/A'}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td><strong>Period (days)</strong></td>
                                        {planets.map((p, i) => (
                                            <td key={i}>{(p.pl_orbper || p.period || 0).toFixed(2)}</td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td><strong>Insolation (S⊕)</strong></td>
                                        {planets.map((p, i) => (
                                            <td key={i}>
                                                {p.pl_insol || p.insolation
                                                    ? (p.pl_insol || p.insolation).toFixed(2)
                                                    : 'N/A'}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td><strong>Temp (K)</strong></td>
                                        {planets.map((p, i) => (
                                            <td key={i}>
                                                {p.pl_eqt || p.equilibriumTemp
                                                    ? Math.round(p.pl_eqt || p.equilibriumTemp)
                                                    : 'N/A'}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr>
                                        <td><strong>Disposition</strong></td>
                                        {planets.map((p, i) => (
                                            <td key={i}>
                                                <span className={`badge ${(p.disposition || '').toLowerCase().replace(' ', '-')}`}>
                                                    {p.disposition || 'Unknown'}
                                                </span>
                                            </td>
                                        ))}
                                    </tr>
                                    {planets[0]?.mlPrediction && (
                                        <tr>
                                            <td><strong>ML Prediction</strong></td>
                                            {planets.map((p, i) => (
                                                <td key={i}>
                                                    {p.mlPrediction ? (
                                                        <span className={`badge ${p.mlPrediction.predictedLabel.toLowerCase().replace(' ', '-')}`}>
                                                            {p.mlPrediction.predictedLabel}
                                                            <br />
                                                            <small>{(p.mlPrediction.confidence * 100).toFixed(1)}%</small>
                                                        </span>
                                                    ) : 'N/A'}
                                                </td>
                                            ))}
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="planet-cards">
                    {planets.map((p, i) => (
                        <div key={i} className="planet-card" style={{ borderColor: COLORS[i % COLORS.length] }}>
                            <h4>{p.name || p.pl_name || `Planet ${i + 1}`}</h4>
                            <div className="card-detail">
                                <span className="label">Host Star:</span>
                                <span className="value">{p.hostname || p.system || 'Unknown'}</span>
                            </div>
                            <div className="card-detail">
                                <span className="label">Discovery:</span>
                                <span className="value">{p.disc_year || p.discoveryYear || 'N/A'}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default ComparisonPanel
