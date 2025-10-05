import { useState, useEffect } from 'react'

const HyperparameterSettings = ({ visible, onClose }) => {
    const [config, setConfig] = useState(null)
    const [activeSection, setActiveSection] = useState('architecture')
    const [isSaving, setIsSaving] = useState(false)
    const [saveMessage, setSaveMessage] = useState('')
    const [tuningStatus, setTuningStatus] = useState(null)

    useEffect(() => {
        if (visible) {
            loadConfig()
            checkTuningStatus()
        }
    }, [visible])

    const loadConfig = async () => {
        try {
            const response = await fetch('/config/hyperparameters.json')
            if (response.ok) {
                const data = await response.json()
                setConfig(data)
            }
        } catch (err) {
            console.error('Failed to load hyperparameter config:', err)
        }
    }

    const checkTuningStatus = async () => {
        try {
            const response = await fetch('/models/tuning/tuning_results.json')
            if (response.ok) {
                const results = await response.json()
                setTuningStatus(results)
            }
        } catch (err) {
            setTuningStatus(null)
        }
    }

    const handleConfigChange = (path, value) => {
        setConfig(prevConfig => {
            const newConfig = { ...prevConfig }
            const keys = path.split('.')
            let current = newConfig
            
            for (let i = 0; i < keys.length - 1; i++) {
                current = current[keys[i]]
            }
            
            current[keys[keys.length - 1]] = value
            return newConfig
        })
    }

    const handleSave = async () => {
        setIsSaving(true)
        setSaveMessage('')
        
        try {
            const response = await fetch('/api/save-hyperparameters', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            })
            
            if (response.ok) {
                setSaveMessage('✅ Settings saved successfully!')
            } else {
                setSaveMessage('❌ Failed to save settings')
            }
        } catch (err) {
            setSaveMessage('❌ Error saving settings: ' + err.message)
        } finally {
            setIsSaving(false)
            setTimeout(() => setSaveMessage(''), 3000)
        }
    }

    const handleStartTuning = async () => {
        setSaveMessage('🔍 Starting hyperparameter tuning...')
        
        try {
            const response = await fetch('/api/start-tuning', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            })
            
            if (response.ok) {
                setSaveMessage('✅ Tuning started! This may take several hours.')
            } else {
                setSaveMessage('❌ Failed to start tuning')
            }
        } catch (err) {
            setSaveMessage('❌ Error: ' + err.message)
        }
    }

    if (!visible || !config) return null

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="hyperparameter-settings" onClick={(e) => e.stopPropagation()}>
                <div className="settings-header">
                    <h2>⚙️ Hyperparameter Tuning Settings</h2>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>

                <div className="settings-nav">
                    <button 
                        className={activeSection === 'architecture' ? 'active' : ''}
                        onClick={() => setActiveSection('architecture')}
                    >
                        🏗️ Architecture
                    </button>
                    <button 
                        className={activeSection === 'optimizer' ? 'active' : ''}
                        onClick={() => setActiveSection('optimizer')}
                    >
                        🎯 Optimizer
                    </button>
                    <button 
                        className={activeSection === 'training' ? 'active' : ''}
                        onClick={() => setActiveSection('training')}
                    >
                        📚 Training
                    </button>
                    <button 
                        className={activeSection === 'optimization' ? 'active' : ''}
                        onClick={() => setActiveSection('optimization')}
                    >
                        🔍 Search
                    </button>
                    {tuningStatus && (
                        <button 
                            className={activeSection === 'results' ? 'active' : ''}
                            onClick={() => setActiveSection('results')}
                        >
                            📊 Results
                        </button>
                    )}
                </div>

                <div className="settings-content">
                    {activeSection === 'architecture' && (
                        <div className="section">
                            <h3>Neural Network Architecture</h3>
                            
                            <div className="setting-group">
                                <label>Layer Configuration</label>
                                <p className="help-text">
                                    Define the number and size of hidden layers. Each layer can have tunable units and dropout rates.
                                </p>
                                
                                {config.architecture.layers.map((layer, idx) => (
                                    <div key={idx} className="layer-config">
                                        <h4>{layer.type === 'dense' ? '🔵 Dense Layer' : '💧 Dropout'}</h4>
                                        {layer.type === 'dense' && (
                                            <div className="input-row">
                                                <label>Units Options:</label>
                                                <input 
                                                    type="text"
                                                    value={JSON.stringify(layer.units)}
                                                    onChange={(e) => handleConfigChange(
                                                        `architecture.layers.${idx}.units`,
                                                        JSON.parse(e.target.value)
                                                    )}
                                                    placeholder="[64, 128, 256]"
                                                />
                                            </div>
                                        )}
                                        {layer.type === 'dropout' && (
                                            <div className="input-row">
                                                <label>Dropout Rates:</label>
                                                <input 
                                                    type="text"
                                                    value={JSON.stringify(layer.rate)}
                                                    onChange={(e) => handleConfigChange(
                                                        `architecture.layers.${idx}.rate`,
                                                        JSON.parse(e.target.value)
                                                    )}
                                                    placeholder="[0.2, 0.3, 0.4]"
                                                />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="setting-group">
                                <label className="checkbox-label">
                                    <input 
                                        type="checkbox"
                                        checked={config.architecture.batch_normalization.enabled[0]}
                                        onChange={(e) => handleConfigChange(
                                            'architecture.batch_normalization.enabled',
                                            [e.target.checked, !e.target.checked]
                                        )}
                                    />
                                    Enable Batch Normalization
                                </label>
                                <p className="help-text">
                                    Batch normalization can improve training stability and speed
                                </p>
                            </div>
                        </div>
                    )}

                    {activeSection === 'optimizer' && (
                        <div className="section">
                            <h3>Optimizer Configuration</h3>
                            
                            <div className="setting-group">
                                <label>Optimizer Types</label>
                                <div className="chip-group">
                                    {config.optimizer.type.map((opt, idx) => (
                                        <div key={idx} className="chip active">{opt.toUpperCase()}</div>
                                    ))}
                                </div>
                            </div>

                            <div className="setting-group">
                                <label>Learning Rate Range</label>
                                <div className="range-inputs">
                                    <div className="input-row">
                                        <label>Min:</label>
                                        <input 
                                            type="number"
                                            step="0.0001"
                                            value={config.optimizer.learning_rate.min}
                                            onChange={(e) => handleConfigChange(
                                                'optimizer.learning_rate.min',
                                                parseFloat(e.target.value)
                                            )}
                                        />
                                    </div>
                                    <div className="input-row">
                                        <label>Max:</label>
                                        <input 
                                            type="number"
                                            step="0.001"
                                            value={config.optimizer.learning_rate.max}
                                            onChange={(e) => handleConfigChange(
                                                'optimizer.learning_rate.max',
                                                parseFloat(e.target.value)
                                            )}
                                        />
                                    </div>
                                    <div className="input-row">
                                        <label>Sampling:</label>
                                        <select 
                                            value={config.optimizer.learning_rate.sampling}
                                            onChange={(e) => handleConfigChange(
                                                'optimizer.learning_rate.sampling',
                                                e.target.value
                                            )}
                                        >
                                            <option value="linear">Linear</option>
                                            <option value="log">Logarithmic</option>
                                        </select>
                                    </div>
                                </div>
                                <p className="help-text">
                                    Log sampling recommended for learning rates
                                </p>
                            </div>

                            <div className="setting-group">
                                <label>Weight Decay Options</label>
                                <input 
                                    type="text"
                                    value={JSON.stringify(config.optimizer.weight_decay)}
                                    onChange={(e) => handleConfigChange(
                                        'optimizer.weight_decay',
                                        JSON.parse(e.target.value)
                                    )}
                                    placeholder="[0.0, 0.0001, 0.001]"
                                />
                            </div>
                        </div>
                    )}

                    {activeSection === 'training' && (
                        <div className="section">
                            <h3>Training Configuration</h3>
                            
                            <div className="setting-group">
                                <label>Epoch Range</label>
                                <div className="range-inputs">
                                    <div className="input-row">
                                        <label>Min:</label>
                                        <input 
                                            type="number"
                                            value={config.training.epochs.min}
                                            onChange={(e) => handleConfigChange(
                                                'training.epochs.min',
                                                parseInt(e.target.value)
                                            )}
                                        />
                                    </div>
                                    <div className="input-row">
                                        <label>Max:</label>
                                        <input 
                                            type="number"
                                            value={config.training.epochs.max}
                                            onChange={(e) => handleConfigChange(
                                                'training.epochs.max',
                                                parseInt(e.target.value)
                                            )}
                                        />
                                    </div>
                                    <div className="input-row">
                                        <label>Default:</label>
                                        <input 
                                            type="number"
                                            value={config.training.epochs.default}
                                            onChange={(e) => handleConfigChange(
                                                'training.epochs.default',
                                                parseInt(e.target.value)
                                            )}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="setting-group">
                                <label>Batch Sizes to Test</label>
                                <div className="chip-group">
                                    {config.training.batch_size.map((size, idx) => (
                                        <div key={idx} className="chip active">{size}</div>
                                    ))}
                                </div>
                                <p className="help-text">
                                    Larger batches = faster training but more memory
                                </p>
                            </div>

                            <div className="setting-group">
                                <label>Early Stopping Patience</label>
                                <input 
                                    type="text"
                                    value={JSON.stringify(config.training.early_stopping.patience)}
                                    onChange={(e) => handleConfigChange(
                                        'training.early_stopping.patience',
                                        JSON.parse(e.target.value)
                                    )}
                                    placeholder="[10, 15, 20]"
                                />
                                <p className="help-text">
                                    Number of epochs to wait before stopping if no improvement
                                </p>
                            </div>

                            <div className="setting-group">
                                <label>Reduce LR Factor</label>
                                <input 
                                    type="text"
                                    value={JSON.stringify(config.training.reduce_lr.factor)}
                                    onChange={(e) => handleConfigChange(
                                        'training.reduce_lr.factor',
                                        JSON.parse(e.target.value)
                                    )}
                                    placeholder="[0.3, 0.5, 0.7]"
                                />
                                <p className="help-text">
                                    Multiply learning rate by this factor when plateau detected
                                </p>
                            </div>
                        </div>
                    )}

                    {activeSection === 'optimization' && (
                        <div className="section">
                            <h3>Hyperparameter Search Configuration</h3>
                            
                            <div className="setting-group">
                                <label>Search Method</label>
                                <select 
                                    value={config.optimization.search_method}
                                    onChange={(e) => handleConfigChange(
                                        'optimization.search_method',
                                        e.target.value
                                    )}
                                >
                                    <option value="random">Random Search</option>
                                    <option value="bayesian">Bayesian Optimization</option>
                                    <option value="hyperband">Hyperband</option>
                                </select>
                                <p className="help-text">
                                    {config.optimization.search_method === 'random' && 
                                        'Fast exploration of parameter space'}
                                    {config.optimization.search_method === 'bayesian' && 
                                        'Intelligent search that learns from previous trials'}
                                    {config.optimization.search_method === 'hyperband' && 
                                        'Adaptive resource allocation with early stopping'}
                                </p>
                            </div>

                            <div className="setting-group">
                                <label>Maximum Trials</label>
                                <input 
                                    type="number"
                                    value={config.optimization.max_trials}
                                    onChange={(e) => handleConfigChange(
                                        'optimization.max_trials',
                                        parseInt(e.target.value)
                                    )}
                                />
                                <p className="help-text">
                                    More trials = better results but longer time (50-100 recommended)
                                </p>
                            </div>

                            <div className="setting-group">
                                <label>Executions Per Trial</label>
                                <input 
                                    type="number"
                                    value={config.optimization.executions_per_trial}
                                    onChange={(e) => handleConfigChange(
                                        'optimization.executions_per_trial',
                                        parseInt(e.target.value)
                                    )}
                                />
                                <p className="help-text">
                                    Run each configuration multiple times to reduce noise (2-3 recommended)
                                </p>
                            </div>

                            <div className="time-estimate">
                                <h4>⏱️ Estimated Time</h4>
                                <p>
                                    With {config.optimization.max_trials} trials × {config.optimization.executions_per_trial} executions
                                </p>
                                <p className="estimate-value">
                                    ~{Math.ceil((config.optimization.max_trials * config.optimization.executions_per_trial * 3) / 60)} hours
                                </p>
                                <p className="help-text">
                                    Estimate based on 3 min per execution (actual time may vary)
                                </p>
                            </div>
                        </div>
                    )}

                    {activeSection === 'results' && tuningStatus && (
                        <div className="section">
                            <h3>Latest Tuning Results</h3>
                            
                            <div className="results-summary">
                                <div className="metric-card">
                                    <h4>Test Accuracy</h4>
                                    <div className="metric-value">
                                        {(tuningStatus.performance.test_accuracy * 100).toFixed(2)}%
                                    </div>
                                </div>
                                <div className="metric-card">
                                    <h4>ROC AUC Score</h4>
                                    <div className="metric-value">
                                        {tuningStatus.performance.roc_auc_score.toFixed(4)}
                                    </div>
                                </div>
                                <div className="metric-card">
                                    <h4>Search Method</h4>
                                    <div className="metric-value small">
                                        {tuningStatus.search_method}
                                    </div>
                                </div>
                                <div className="metric-card">
                                    <h4>Trials Completed</h4>
                                    <div className="metric-value small">
                                        {tuningStatus.search_trials}
                                    </div>
                                </div>
                            </div>

                            <div className="best-params">
                                <h4>Best Hyperparameters</h4>
                                <div className="param-grid">
                                    <div className="param-row">
                                        <span className="param-label">Layers:</span>
                                        <span className="param-value">{tuningStatus.best_hyperparameters.num_layers}</span>
                                    </div>
                                    <div className="param-row">
                                        <span className="param-label">Optimizer:</span>
                                        <span className="param-value">{tuningStatus.best_hyperparameters.optimizer}</span>
                                    </div>
                                    <div className="param-row">
                                        <span className="param-label">Learning Rate:</span>
                                        <span className="param-value">
                                            {tuningStatus.best_hyperparameters.learning_rate.toFixed(6)}
                                        </span>
                                    </div>
                                    <div className="param-row">
                                        <span className="param-label">L2 Reg:</span>
                                        <span className="param-value">
                                            {tuningStatus.best_hyperparameters.l2_regularization.toFixed(6)}
                                        </span>
                                    </div>
                                </div>

                                <h4>Layer Configuration</h4>
                                <div className="layer-results">
                                    {tuningStatus.best_hyperparameters.layers.map((layer, idx) => (
                                        <div key={idx} className="layer-result">
                                            <span className="layer-num">Layer {idx + 1}:</span>
                                            <span>{layer.units} units</span>
                                            <span>dropout {layer.dropout.toFixed(2)}</span>
                                            {layer.batch_norm && <span className="badge">BatchNorm</span>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="settings-footer">
                    {saveMessage && (
                        <div className="save-message">{saveMessage}</div>
                    )}
                    <div className="footer-actions">
                        <button 
                            className="btn secondary"
                            onClick={handleSave}
                            disabled={isSaving}
                        >
                            {isSaving ? '💾 Saving...' : '💾 Save Settings'}
                        </button>
                        <button 
                            className="btn primary"
                            onClick={handleStartTuning}
                        >
                            🚀 Start Tuning
                        </button>
                        <button className="btn" onClick={onClose}>
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default HyperparameterSettings
