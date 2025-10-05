import { useMemo } from 'react'
import { Text } from '@react-three/drei'
import ExoplanetOrbit from './ExoplanetOrbit'
import { calculateScaledOrbitRadius } from '../utils/exoplanetData'

const ExoplanetSystem = ({ system, position, onPlanetHover, onPlanetClick, isPaused }) => {
    const starSize = Math.max((system.starRadius || 1) * 2, 3)
    const starColor = getStarColor(system.temperature || 5778)
    
    const sortedPlanets = useMemo(() => {
        return [...(system.planets || [])].sort((a, b) => (a.period || 0) - (b.period || 0))
    }, [system.planets])
    
    const maxPlanetRadius = useMemo(() => {
        const planets = system.planets || []
        return Math.max(...planets.map(p => p.planetRadius || 1), 1)
    }, [system.planets])
    
    if (!system || !system.planets || system.planets.length === 0) {
        return null
    }
    
    return (
        <group position={position}>
            <mesh castShadow={false}>
                <sphereGeometry args={[starSize, 32, 32]} />
                <meshStandardMaterial
                    color={starColor || '#FFFFFF'}
                    emissive={starColor || '#FFFFFF'}
                    emissiveIntensity={3}
                    roughness={1}
                    metalness={0}
                    toneMapped={false}
                />
            </mesh>
            
            <pointLight
                color={starColor || '#FFFFFF'}
                intensity={starSize * 15}
                distance={100}
                decay={2}
                castShadow={false}
            />
            
            {sortedPlanets.map((planet, index) => {
                if (!planet) return null
                
                const planetSize = Math.min((planet.planetRadius || 1) * 0.8, starSize * 0.7)
                
                // Calculate orbit radius with proper spacing
                let orbitRadius
                if (index === 0) {
                    // First planet: ensure clearance from star
                    orbitRadius = starSize + planetSize + 4
                } else {
                    // Subsequent planets: ensure spacing from previous orbit
                    const prevPlanet = sortedPlanets[index - 1]
                    const prevPlanetSize = Math.min((prevPlanet.planetRadius || 1) * 0.8, starSize * 0.7)
                    const prevOrbitRadius = calculateScaledOrbitRadius(prevPlanet, index - 1, sortedPlanets.length)
                    const prevMinRadius = starSize + prevPlanetSize + 4 + (index - 1) * 6
                    const prevActualRadius = Math.max(prevOrbitRadius, prevMinRadius)
                    
                    // Ensure 6 units spacing between orbits (enough for planets to not collide)
                    orbitRadius = prevActualRadius + prevPlanetSize + planetSize + 6
                }
                
                return (
                    <ExoplanetOrbit
                        key={`${system.name}-${planet.name}-${index}`}
                        planet={planet}
                        orbitRadius={orbitRadius}
                        systemPosition={position}
                        onHover={onPlanetHover}
                        onClick={onPlanetClick}
                        isPaused={isPaused}
                        starSize={starSize}
                        maxPlanetRadius={maxPlanetRadius}
                    />
                )
            })}
        </group>
    )
}

const getStarColor = (temperature) => {
    if (temperature > 7500) return '#9DB4FF'
    if (temperature > 6000) return '#CAD7FF'
    if (temperature > 5200) return '#F8F7FF'
    if (temperature > 3700) return '#FFD2A1'
    return '#FFCC6F'
}

export default ExoplanetSystem
