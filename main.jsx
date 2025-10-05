import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './components/App.jsx'
import './assets/styles/global.css'
import './assets/styles/planetInfo.css'
import './assets/styles/legend.css'
import './assets/styles/infoOverlay.css'
import './assets/styles/statsPanel.css'
import './assets/styles/mlComponents.css'
import './assets/styles/hyperparameter-settings.css'

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
)
