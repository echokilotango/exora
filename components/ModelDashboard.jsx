import { useState, useEffect } from 'react'
import { useML } from '../context/MLContext'
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const ModelDashboard = ({ visible, onClose }) => {
    const { modelMetrics, featureImportance, isModelLoaded, isLoading } = useML()
    const [trainingHistory, setTrainingHistory] = useState(null)
    const [activeTab, setActiveTab] = useState('overview')

    useEffect(() => {
        if (visible) {
            loadTrainingHistory()
        }
    }, [visible])

    const loadTrainingHistory = async () => {
        try {
            const response = await fetch('/models/training_history.json')
            if (response.ok) {
                const history = await response.json()
                setTrainingHistory(history)
            }
        } catch (err) {
            console.error('Could not load training history:', err)
        }
    }

    if (!visible) return null

    const COLORS = {
        'CONFIRMED': '#00BFFF',
        'CANDIDATE': '#FFD700',
        'FALSE POSITIVE': '#DC143C'
    }

    // Prepare confusion matrix data for visualization
    const confusionMatrixData = modelMetrics?.confusion_matrix?.map((row, i) => {
        const className = modelMetrics.class_names[i]
        return row.map((value, j) => ({
            true: className,
            predicted: modelMetrics.class_names[j],
            count: value
        }))
    }).flat() || []

    // Prepare feature importance data
    const featureImportanceData = featureImportance 
        ? Object.entries(featureImportance).map(([name, value]) => ({
            name: name.replace('pl_', '').replace('st_', ''),
            importance: value * 100,
            fullName: name
        }))
        : []

    // Prepare training history data
    const historyData = trainingHistory 
        ? trainingHistory.loss.map((loss, i) => ({
            epoch: i + 1,
            train_loss: loss,
            val_loss: trainingHistory.val_loss[i],
            train_acc: trainingHistory.accuracy[i] * 100,
            val_acc: trainingHistory.val_accuracy[i] * 100
        }))
        : []

    // Class distribution from confusion matrix
    const classDistributionData = modelMetrics?.class_names?.map((name, i) => {
        const total = modelMetrics.confusion_matrix[i].reduce((a, b) => a + b, 0)
        return {
            name,
            value: total,
            color: COLORS[name]
        }
    }) || []

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="model-dashboard" onClick={(e) => e.stopPropagation()}>
                <div className="dashboard-header">
                    <h2>🧠 ML Model Dashboard</h2>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>

                {isLoading && (
                    <div className="loading-state">
                        <div className="spinner">🔄</div>
                        <p>Loading model metrics...</p>
                    </div>
                )}

                {!isLoading && !isModelLoaded && (
                    <div className="error-state">
                        <h3>⚠️ Model Not Loaded</h3>
                        <p>The ML model could not be loaded. Please ensure model files are present.</p>
                    </div>
                )}

                {!isLoading && isModelLoaded && modelMetrics && (
                    <>
                        <div className="dashboard-tabs">
                            <button 
                                className={activeTab === 'overview' ? 'active' : ''}
                                onClick={() => setActiveTab('overview')}
                            >
                                📊 Overview
                            </button>
                            <button 
                                className={activeTab === 'performance' ? 'active' : ''}
                                onClick={() => setActiveTab('performance')}
                            >
                                📈 Performance
                            </button>
                            <button 
                                className={activeTab === 'features' ? 'active' : ''}
                                onClick={() => setActiveTab('features')}
                            >
                                🔍 Features
                            </button>
                        </div>

                        <div className="dashboard-content">
                            {activeTab === 'overview' && (
                                <div className="overview-tab">
                                    <div className="metrics-grid">
                                        <div className="metric-card">
                                            <h3>Test Accuracy</h3>
                                            <div className="metric-value">
                                                {(modelMetrics.test_accuracy * 100).toFixed(2)}%
                                            </div>
                                            <div className="metric-label">Overall classification accuracy</div>
                                        </div>

                                        <div className="metric-card">
                                            <h3>ROC AUC Score</h3>
                                            <div className="metric-value">
                                                {(modelMetrics.roc_auc_score).toFixed(4)}
                                            </div>
                                            <div className="metric-label">Area under ROC curve</div>
                                        </div>

                                        <div className="metric-card">
                                            <h3>Training Samples</h3>
                                            <div className="metric-value">
                                                {modelMetrics.training_samples.toLocaleString()}
                                            </div>
                                            <div className="metric-label">Exoplanets used for training</div>
                                        </div>

                                        <div className="metric-card">
                                            <h3>Features</h3>
                                            <div className="metric-value">
                                                {modelMetrics.num_features}
                                            </div>
                                            <div className="metric-label">Input parameters analyzed</div>
                                        </div>
                                    </div>

                                    <div className="chart-section">
                                        <h3>Class Distribution</h3>
                                        <ResponsiveContainer width="100%" height={300}>
                                            <PieChart>
                                                <Pie
                                                    data={classDistributionData}
                                                    cx="50%"
                                                    cy="50%"
                                                    labelLine={false}
                                                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                                                    outerRadius={100}
                                                    fill="#8884d8"
                                                    dataKey="value"
                                                >
                                                    {classDistributionData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'performance' && (
                                <div className="performance-tab">
                                    {trainingHistory && (
                                        <>
                                            <div className="chart-section">
                                                <h3>Training & Validation Accuracy</h3>
                                                <ResponsiveContainer width="100%" height={300}>
                                                    <LineChart data={historyData}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                                        <XAxis dataKey="epoch" stroke="#999" />
                                                        <YAxis stroke="#999" />
                                                        <Tooltip 
                                                            contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #333' }}
                                                        />
                                                        <Legend />
                                                        <Line type="monotone" dataKey="train_acc" stroke="#00BFFF" name="Training" />
                                                        <Line type="monotone" dataKey="val_acc" stroke="#FFD700" name="Validation" />
                                                    </LineChart>
                                                </ResponsiveContainer>
                                            </div>

                                            <div className="chart-section">
                                                <h3>Training & Validation Loss</h3>
                                                <ResponsiveContainer width="100%" height={300}>
                                                    <LineChart data={historyData}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                                        <XAxis dataKey="epoch" stroke="#999" />
                                                        <YAxis stroke="#999" />
                                                        <Tooltip 
                                                            contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #333' }}
                                                        />
                                                        <Legend />
                                                        <Line type="monotone" dataKey="train_loss" stroke="#DC143C" name="Training" />
                                                        <Line type="monotone" dataKey="val_loss" stroke="#FFA500" name="Validation" />
                                                    </LineChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </>
                                    )}

                                    <div className="confusion-matrix">
                                        <h3>Confusion Matrix</h3>
                                        <div className="matrix-grid">
                                            {modelMetrics.confusion_matrix.map((row, i) => (
                                                <div key={i} className="matrix-row">
                                                    <div className="row-label">{modelMetrics.class_names[i]}</div>
                                                    {row.map((value, j) => (
                                                        <div 
                                                            key={j} 
                                                            className="matrix-cell"
                                                            style={{
                                                                backgroundColor: i === j ? 'rgba(0, 191, 255, 0.3)' : 'rgba(220, 20, 60, 0.2)',
                                                                opacity: 0.3 + (value / Math.max(...row.flat())) * 0.7
                                                            }}
                                                        >
                                                            {value}
                                                        </div>
                                                    ))}
                                                </div>
                                            ))}
                                            <div className="matrix-row labels">
                                                <div className="row-label"></div>
                                                {modelMetrics.class_names.map((name, i) => (
                                                    <div key={i} className="col-label">{name}</div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'features' && (
                                <div className="features-tab">
                                    <div className="chart-section">
                                        <h3>Feature Importance</h3>
                                        <p className="chart-description">
                                            Impact of each parameter on classification accuracy
                                        </p>
                                        <ResponsiveContainer width="100%" height={400}>
                                            <BarChart 
                                                data={featureImportanceData} 
                                                layout="horizontal"
                                                margin={{ left: 80 }}
                                            >
                                                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                                <XAxis type="number" stroke="#999" />
                                                <YAxis type="category" dataKey="name" stroke="#999" width={100} />
                                                <Tooltip 
                                                    contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #333' }}
                                                    formatter={(value) => `${value.toFixed(4)}%`}
                                                />
                                                <Bar dataKey="importance" fill="#00BFFF" />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>

                                    <div className="feature-descriptions">
                                        <h3>Feature Descriptions</h3>
                                        <div className="feature-list">
                                            <div className="feature-item">
                                                <strong>pl_orbper:</strong> Orbital Period (days)
                                            </div>
                                            <div className="feature-item">
                                                <strong>pl_rade:</strong> Planet Radius (Earth radii)
                                            </div>
                                            <div className="feature-item">
                                                <strong>pl_bmasse:</strong> Planet Mass (Earth masses)
                                            </div>
                                            <div className="feature-item">
                                                <strong>st_teff:</strong> Stellar Temperature (K)
                                            </div>
                                            <div className="feature-item">
                                                <strong>transit_depth:</strong> Calculated transit depth
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

export default ModelDashboard
