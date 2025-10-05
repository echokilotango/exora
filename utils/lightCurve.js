export const generateLightCurve = (planet) => {
    const period = planet.period
    const planetRadius = planet.planetRadius
    const starRadius = planet.starRadius
    
    const transitDepth = Math.pow(planetRadius / starRadius, 2) * 0.01
    const numPoints = 400
    const numPeriods = 2
    
    const times = []
    const fluxes = []
    
    for (let i = 0; i < numPoints; i++) {
        const t = (i / numPoints) * period * numPeriods
        times.push(t)
        
        const phaseInPeriod = (t % period) / period
        const transitWidth = 0.05
        
        let flux = 1.0
        
        if (Math.abs(phaseInPeriod - 0.5) < transitWidth) {
            const transitProgress = (phaseInPeriod - 0.5 + transitWidth) / (2 * transitWidth)
            const transitShape = Math.sin(transitProgress * Math.PI)
            flux = 1.0 - (transitDepth * transitShape)
        }
        
        const noise = (Math.random() - 0.5) * 0.001
        fluxes.push(flux + noise)
    }
    
    return { times, fluxes }
}

export const generateChartData = (planet) => {
    const { times, fluxes } = generateLightCurve(planet)
    
    return {
        labels: times.map(t => t.toFixed(2)),
        datasets: [{
            label: 'Relative Flux',
            data: fluxes,
            borderColor: '#00BFFF',
            backgroundColor: 'rgba(0, 191, 255, 0.1)',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.1
        }]
    }
}
