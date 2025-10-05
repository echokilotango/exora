import { useState } from 'react'
import '../assets/styles/infoOverlay.css'

const InfoOverlay = ({ onClose }) => {
    return (
        <div className="info-overlay">
            <div className="info-content">
                <button className="close-btn" onClick={onClose}>×</button>
                
                <h1>🌌 Exora</h1>
                <h2>A World Away — Hunting for Exoplanets with AI</h2>
                
                <div className="info-section">
                    <h3>About This Project</h3>
                    <p>
                        Explore alien worlds and understand their 
                        characteristics through color-coded temperature visualization.
                    </p>
                </div>

                <div className="info-section">
                    <h3>How to Use</h3>
                    <ul>
                        <li><strong>Rotate:</strong> Click and drag to orbit the camera</li>
                        <li><strong>Zoom:</strong> Scroll to zoom in/out</li>
                        <li><strong>Pan:</strong> Right-click and drag to pan</li>
                        <li><strong>Hover:</strong> Hover over planets to see details</li>
                        <li><strong>Click Planet:</strong> Click to view light curve and focus camera</li>
                        <li><strong>Click Space:</strong> Click empty space to recenter view</li>
                    </ul>
                </div>

                <div className="info-section">
                    <h3>Planet Colors</h3>
                    <p>
                        Planets are colored by their <strong>type</strong> based on NASA classification:
                    </p>
                    <ul>
                        <li>🟤 <strong>Orange/Brown:</strong> Gas Giants (&gt;6 R⊕) - Jupiter-like planets</li>
                        <li>🔵 <strong>Deep Blue:</strong> Neptune-like (2-6 R⊕) - Ice Giants</li>
                        <li>🟢 <strong>Neon Green:</strong> Super-Earths (1.25-2 R⊕) - Large rocky worlds</li>
                        <li>🟩 <strong>Dark Green:</strong> Terrestrial (&lt;1.25 R⊕) - Rocky planets like Earth</li>
                    </ul>
                </div>

                <div className="info-section">
                    <h3>Dataset</h3>
                    <p>
                        <strong>Source:</strong> NASA Exoplanet Archive<br/>
                        <strong>Missions:</strong> Kepler, K2, TESS<br/>
                        <strong>Systems:</strong> 200 multi-planet systems displayed<br/>
                        <strong>Total Planets:</strong> 4,103 confirmed & candidate exoplanets
                    </p>
                </div>

                <div className="info-section">
                    <h3>NASA Space Apps Challenge 2025</h3>
                    <p>
                        Created for the "A World Away — Hunting for Exoplanets with AI" challenge.
                        This visualization helps astronomers and the public understand the diversity 
                        of exoplanets discovered through transit photometry.
                    </p>
                </div>

                <button className="start-btn" onClick={onClose}>
                    Start Exploring 🚀
                </button>
            </div>
        </div>
    )
}

export default InfoOverlay
