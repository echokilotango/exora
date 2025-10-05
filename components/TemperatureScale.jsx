import '../assets/styles/temperature-scale.css'

const TemperatureScale = () => {
    // NASA-inspired planet type classification
    // Reference: https://science.nasa.gov/exoplanets/planet-types/
    const planetTypes = [
        { 
            label: 'Terrestrial', 
            color: '#1B5E20', 
            description: 'Rocky planets < 1.25 R⊕',
            icon: '🌍'
        },
        { 
            label: 'Super-Earth', 
            color: '#39FF14', 
            description: 'Large rocky worlds 1.25-2 R⊕',
            icon: '🌎'
        },
        { 
            label: 'Neptune-like', 
            color: '#2F6DB5', 
            description: 'Ice Giants 2-6 R⊕',
            icon: '🔵'
        },
        { 
            label: 'Gas Giant', 
            color: '#D38B2B', 
            description: 'Jupiter-like > 6 R⊕',
            icon: '🪐'
        },
    ]

    return (
        <div className="temperature-scale-strip">
            <div className="scale-gradient">
                {planetTypes.map((type, index) => (
                    <div 
                        key={index} 
                        className="scale-segment planet-type-segment"
                        style={{ backgroundColor: type.color }}
                        title={`${type.label} - ${type.description}`}
                    >
                        <span className="scale-label">
                            <span className="type-icon">{type.icon}</span> {type.label}
                        </span>
                    </div>
                ))}
            </div>
            <div className="scale-title">NASA Planet Types (by radius)</div>
        </div>
    )
}

export default TemperatureScale
