import { useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { TextureLoader } from 'three'
import { getPlanetTypeColor, getPlanetType } from '../utils/exoplanetData'

const RealisticPlanetMaterial = ({ planet }) => {
    const exoTexture = useLoader(TextureLoader, '/textures/exo-planet.png')
    
    const materialProps = useMemo(() => {
        const temp = planet?.equilibriumTemp || 300
        const radius = planet?.planetRadius || 1
        const insolation = planet?.insolation
        
        // Use NASA-inspired planet type colors
        const baseColor = getPlanetTypeColor(radius)
        const planetType = getPlanetType(radius)
        
        // Material properties based on planet type
        if (planetType === 'Gas Giant') {
            // Gas Giants - Jupiter/Saturn-like with strong atmospheric bands
            return {
                color: baseColor,
                emissive: baseColor,
                emissiveIntensity: temp > 1000 ? 0.4 : 0.2,  // Hot Jupiters glow more
                roughness: 0.5,
                metalness: 0,
                clearcoat: 0.3,
                clearcoatRoughness: 0.3
            }
        } else if (planetType === 'Neptune-like') {
            // Neptune-like - Ice Giants with smooth atmospheres
            return {
                color: baseColor,
                emissive: baseColor,
                emissiveIntensity: 0.15,
                roughness: 0.6,
                metalness: 0.1,
                clearcoat: 0.6,
                clearcoatRoughness: 0.2
            }
        } else if (planetType === 'Super-Earth') {
            // Super-Earths - Thick atmospheres or ocean worlds
            return {
                color: baseColor,
                emissive: '#001122',
                emissiveIntensity: 0.1,
                roughness: 0.7,
                metalness: 0.2,
                clearcoat: 0.5,
                clearcoatRoughness: 0.2
            }
        } else if (planetType === 'Terrestrial') {
            // Terrestrial - Rocky planets like Earth, Mars, Venus
            return {
                color: baseColor,
                emissive: temp > 500 ? baseColor : '#0a0a1a',  // Hot terrestrials glow
                emissiveIntensity: temp > 500 ? 0.2 : 0.05,
                roughness: 0.8,
                metalness: 0.1,
                clearcoat: temp >= 250 && temp <= 400 ? 0.5 : 0.2,  // Earth-like reflectivity
                clearcoatRoughness: temp < 180 ? 0.1 : 0.6  // Ice vs rock
            }
        } else {
            // Unknown - Default gray
            return {
                color: baseColor,
                emissive: '#222222',
                emissiveIntensity: 0.05,
                roughness: 0.8,
                metalness: 0.1,
                clearcoat: 0.2,
                clearcoatRoughness: 0.7
            }
        }
    }, [planet?.equilibriumTemp, planet?.planetRadius, planet?.insolation])

    return (
        <meshPhysicalMaterial
            {...materialProps}
            map={exoTexture}
            envMapIntensity={0.3}
            reflectivity={0.5}
        />
    )
}

export default RealisticPlanetMaterial
