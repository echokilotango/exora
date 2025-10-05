import { useEffect, useRef } from 'react'
import { generateLightCurve } from '../utils/lightCurve'
import '../assets/styles/planetInfo.css'

const LightCurveModal = ({ planet, onClose }) => {
    const canvasRef = useRef(null)
    
    useEffect(() => {
        // Cleanup orbit animation when modal unmounts
        return () => {
            if (window.currentPlanetOrbit) {
                cancelAnimationFrame(window.currentPlanetOrbit)
                window.currentPlanetOrbit = null
            }
        }
    }, [])
    
    useEffect(() => {
        if (!planet || !canvasRef.current) return
        
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        const { times, fluxes } = generateLightCurve(planet)
        
        const width = canvas.width
        const height = canvas.height
        const padding = 60
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
        ctx.fillRect(0, 0, width, height)
        
        const minFlux = Math.min(...fluxes)
        const maxFlux = Math.max(...fluxes)
        const fluxRange = maxFlux - minFlux || 0.01
        const maxTime = Math.max(...times)
        
        const xScale = (width - 2 * padding) / maxTime
        const yScale = (height - 2 * padding) / fluxRange
        
        ctx.strokeStyle = '#444'
        ctx.lineWidth = 1
        
        for (let i = 0; i <= 5; i++) {
            const y = padding + (i / 5) * (height - 2 * padding)
            ctx.beginPath()
            ctx.moveTo(padding, y)
            ctx.lineTo(width - padding, y)
            ctx.stroke()
            
            const fluxValue = maxFlux - (i / 5) * fluxRange
            ctx.fillStyle = '#888'
            ctx.font = '12px monospace'
            ctx.textAlign = 'right'
            ctx.fillText(fluxValue.toFixed(4), padding - 10, y + 4)
        }
        
        for (let i = 0; i <= 4; i++) {
            const x = padding + (i / 4) * (width - 2 * padding)
            ctx.beginPath()
            ctx.moveTo(x, padding)
            ctx.lineTo(x, height - padding)
            ctx.stroke()
            
            const timeValue = (i / 4) * maxTime
            ctx.fillStyle = '#888'
            ctx.font = '12px monospace'
            ctx.textAlign = 'center'
            ctx.fillText(timeValue.toFixed(1), x, height - padding + 20)
        }
        
        ctx.strokeStyle = '#00BFFF'
        ctx.lineWidth = 2
        ctx.beginPath()
        
        times.forEach((time, i) => {
            const x = padding + time * xScale
            const y = height - padding - (fluxes[i] - minFlux) * yScale
            
            if (i === 0) {
                ctx.moveTo(x, y)
            } else {
                ctx.lineTo(x, y)
            }
        })
        
        ctx.stroke()
        
        ctx.fillStyle = '#888'
        ctx.font = '14px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('Time (days)', width / 2, height - 10)
        
        ctx.save()
        ctx.translate(20, height / 2)
        ctx.rotate(-Math.PI / 2)
        ctx.fillText('Relative Flux', 0, 0)
        ctx.restore()
        
    }, [planet])
    
    if (!planet) return null
    
    return (
        <div className="light-curve-modal" onClick={onClose}>
            <div className="light-curve-content" onClick={(e) => e.stopPropagation()}>
                <div className="light-curve-header">
                    <h2>{planet.name} - Transit Light Curve</h2>
                    <button className="close-button" onClick={onClose}>×</button>
                </div>
                <div className="planet-details-grid">
                    <div className="detail-item">
                        <span className="detail-label">Planet Radius:</span>
                        <span className="detail-value">{planet.planetRadius.toFixed(2)} R⊕</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Star Radius:</span>
                        <span className="detail-value">{planet.starRadius.toFixed(2)} R☉</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Orbital Period:</span>
                        <span className="detail-value">{planet.period.toFixed(2)} days</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Transit Depth:</span>
                        <span className="detail-value">
                            {(Math.pow(planet.planetRadius / planet.starRadius, 2) * 0.01 * 100).toFixed(3)}%
                        </span>
                    </div>
                </div>
                <canvas 
                    ref={canvasRef} 
                    width={700} 
                    height={400}
                    className="light-curve-chart"
                />
            </div>
        </div>
    )
}

export default LightCurveModal
