import { useState, useEffect } from 'react'
import ExoplanetSystem from './ExoplanetSystem'
import SimpleSun from './SimpleSun'
import { loadExoplanetData, groupBySystem } from '../utils/exoplanetData'

const ExoplanetExplorer = ({ 
    onPlanetHover, 
    onPlanetClick, 
    onSystemsLoaded, 
    uploadedPlanets,
    currentSystemIndex,
    filteredSystems,
    isPaused
}) => {
    const [loading, setLoading] = useState(true)
    
    useEffect(() => {
        if (filteredSystems.length > 0) {
            setLoading(false)
        }
    }, [filteredSystems])
    
    if (loading) {
        return null
    }

    const currentSystem = filteredSystems[currentSystemIndex]
    
    return (
        <>
            <SimpleSun radius={4} />
            
            {currentSystem && (
                <ExoplanetSystem
                    key={`${currentSystem.name}-${currentSystemIndex}`}
                    system={currentSystem}
                    position={[0, 0, 0]}
                    onPlanetHover={onPlanetHover}
                    onPlanetClick={onPlanetClick}
                    isPaused={isPaused}
                />
            )}
        </>
    )
}

export default ExoplanetExplorer
