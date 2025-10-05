import '../assets/styles/legend.css'

const Legend = () => {
    // NASA-inspired planet type classification
    // Reference: https://science.nasa.gov/exoplanets/planet-types/
    const planetTypes = [
        { 
            label: 'Gas Giant', 
            color: '#D38B2B', 
            description: 'Jupiter-like planets > 6 Earth radii',
            range: '> 6 R⊕'
        },
        { 
            label: 'Neptune-like', 
            color: '#2F6DB5', 
            description: 'Ice Giants like Neptune and Uranus',
            range: '2-6 R⊕'
        },
        { 
            label: 'Super-Earth', 
            color: '#39FF14', 
            description: 'Large rocky worlds',
            range: '1.25-2 R⊕'
        },
        { 
            label: 'Terrestrial', 
            color: '#1B5E20', 
            description: 'Rocky planets like Earth and Mars',
            range: '< 1.25 R⊕'
        },
    ]

    return (
        <div className="legend">
            <h3>NASA Planet Types</h3>
            <div className="legend-items">
                {planetTypes.map((type, index) => (
                    <div key={index} className="legend-item">
                        <div 
                            className="legend-color" 
                            style={{ backgroundColor: type.color }}
                        />
                        <div className="legend-info">
                            <span className="legend-label">{type.label} ({type.range})</span>
                            <span className="legend-description">{type.description}</span>
                        </div>
                    </div>
                ))}
            </div>
            <div className="legend-note">
                Colors based on planet radius classification (Earth radii = R⊕)
            </div>
        </div>
    )
}

export default Legend
