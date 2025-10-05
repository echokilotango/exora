import { useState } from 'react'
import { useML } from '../context/MLContext'
import CSVUploader from './CSVUploader'
import ModelDashboard from './ModelDashboard'
import ExplainableAI from './ExplainableAI'
import ComparisonPanel from './ComparisonPanel'
import HyperparameterSettings from './HyperparameterSettings'

const MLControlPanel = ({ onNewPlanetsLoaded }) => {
    const { isModelLoaded, isLoading, error, modelMetrics, predictions } = useML()
    const [showDashboard, setShowDashboard] = useState(false)
    const [showUploader, setShowUploader] = useState(false)
    const [showExplainer, setShowExplainer] = useState(false)
    const [showComparison, setShowComparison] = useState(false)
    const [showSettings, setShowSettings] = useState(false)
    const [selectedPlanetForExplanation, setSelectedPlanetForExplanation] = useState(null)
    const [planetsToCompare, setPlanetsToCompare] = useState([])
    const [isPanelExpanded, setIsPanelExpanded] = useState(false)

    const handleDataLoaded = (data) => {
        setShowUploader(false)
        if (onNewPlanetsLoaded) {
            onNewPlanetsLoaded(data)
        }
    }

    const handleExplainPlanet = (planet) => {
        setSelectedPlanetForExplanation(planet)
        setShowExplainer(true)
    }

    const handleCompare = () => {
        if (predictions.length > 0) {
            // Take first 3 predictions for comparison
            setPlanetsToCompare(predictions.slice(0, Math.min(3, predictions.length)))
            setShowComparison(true)
        }
    }

    return (
        <>
            <div className={`ml-control-panel ${isPanelExpanded ? 'expanded' : ''}`}>
                <button 
                    className="panel-toggle"
                    onClick={() => setIsPanelExpanded(!isPanelExpanded)}
                    title="Toggle ML Panel"
                >
                    {isPanelExpanded ? '◀' : '▶'} AI
                </button>

                {isPanelExpanded && (
                    <div className="panel-content">
                        <div className="panel-header">
                            <h2>🤖 AI Classifier</h2>
                        </div>

                        <div className="model-status">
                            {isLoading && (
                                <div className="status loading">
                                    <span className="spinner">🔄</span>
                                    <span>Loading ML Model...</span>
                                </div>
                            )}
                            
                            {!isLoading && isModelLoaded && (
                                <div className="status ready">
                                    <span className="indicator">✅</span>
                                    <div>
                                        <div className="status-label">Model Ready</div>
                                    </div>
                                </div>
                            )}
                            
                            {!isLoading && !isModelLoaded && (
                                <div className="status error">
                                    <span className="indicator">❌</span>
                                    <div>
                                        <div className="status-label">Model Not Loaded</div>
                                        <div className="status-details">{error || 'Unknown error'}</div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="panel-actions">
                            <button 
                                className="action-btn primary"
                                onClick={() => setShowUploader(true)}
                                disabled={!isModelLoaded}
                            >
                                <span>📁</span>
                                Upload CSV
                            </button>

                            <button 
                                className="action-btn"
                                onClick={() => setShowDashboard(true)}
                                disabled={!isModelLoaded}
                            >
                                <span>📊</span>
                                Dashboard
                            </button>

                            <button 
                                className="action-btn"
                                onClick={() => setShowSettings(true)}
                            >
                                <span>⚙️</span>
                                Tuning
                            </button>

                            {predictions.length > 0 && (
                                <>
                                    <button 
                                        className="action-btn"
                                        onClick={handleCompare}
                                    >
                                        <span>📈</span>
                                        Compare
                                    </button>

                                    <div className="predictions-count">
                                        {predictions.length} predictions made
                                    </div>
                                </>
                            )}
                        </div>

                        {isModelLoaded && modelMetrics && (
                            <div className="quick-stats">
                                <h3>Quick Stats</h3>
                                <div className="stat-row">
                                    <span className="stat-label">Classes:</span>
                                    <span className="stat-value">{modelMetrics.num_classes}</span>
                                </div>
                                <div className="stat-row">
                                    <span className="stat-label">Features:</span>
                                    <span className="stat-value">{modelMetrics.num_features}</span>
                                </div>
                                <div className="stat-row">
                                    <span className="stat-label">Training Data:</span>
                                    <span className="stat-value">
                                        {modelMetrics.training_samples.toLocaleString()}
                                    </span>
                                </div>
                                <div className="stat-row">
                                    <span className="stat-label">ROC AUC:</span>
                                    <span className="stat-value">
                                        {modelMetrics.roc_auc_score.toFixed(3)}
                                    </span>
                                </div>
                            </div>
                        )}

                        <div className="panel-footer">
                            <div className="info-text">
                                <small>
                                    🧠 Neural Network trained on NASA Kepler/K2/TESS data
                                </small>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <CSVUploader 
                visible={showUploader}
                onClose={() => setShowUploader(false)}
                onDataLoaded={handleDataLoaded}
            />

            {showUploader && (
                <div className="modal-overlay" onClick={() => setShowUploader(false)}>
                    <div className="uploader-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>📁 Upload Exoplanet Data</h2>
                            <button className="close-btn" onClick={() => setShowUploader(false)}>✕</button>
                        </div>
                        <CSVUploader onDataLoaded={handleDataLoaded} />
                    </div>
                </div>
            )}

            <ModelDashboard 
                visible={showDashboard}
                onClose={() => setShowDashboard(false)}
            />

            <ExplainableAI
                planet={selectedPlanetForExplanation}
                prediction={selectedPlanetForExplanation?.mlPrediction}
                visible={showExplainer}
                onClose={() => {
                    setShowExplainer(false)
                    setSelectedPlanetForExplanation(null)
                }}
            />

            <ComparisonPanel
                planets={planetsToCompare}
                visible={showComparison}
                onClose={() => {
                    setShowComparison(false)
                    setPlanetsToCompare([])
                }}
            />

            <HyperparameterSettings
                visible={showSettings}
                onClose={() => setShowSettings(false)}
            />
        </>
    )
}

export default MLControlPanel
