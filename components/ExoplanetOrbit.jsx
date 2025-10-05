import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import { calculateOrbitalSpeed } from '../utils/exoplanetData'
import RealisticPlanetMaterial from './RealisticPlanetMaterial'

const ExoplanetOrbit = ({ planet, orbitRadius, systemPosition, onHover, onClick, isPaused, starSize, maxPlanetRadius }) => {
    const planetRef = useRef()
    const textRef = useRef()
    const orbitRef = useRef(Math.random() * Math.PI * 2)
    const groupRef = useRef()
    
    // Random 3D orbital parameters for spatial orientation
    const orbitalParams = useMemo(() => ({
        inclination: Math.random() * Math.PI * 0.5, // 0 to 90 degrees
        ascendingNode: Math.random() * Math.PI * 2, // 0 to 360 degrees
        argPeriapsis: Math.random() * Math.PI * 2   // 0 to 360 degrees
    }), [])
    
    const scaledRadius = useMemo(() => {
        const rawRadius = (planet?.planetRadius || 1) * 0.8
        const maxAllowed = starSize * 0.7
        return Math.min(rawRadius, maxAllowed)
    }, [planet?.planetRadius, starSize])
    const orbitalSpeed = useMemo(() => {
        const baseSpeed = calculateOrbitalSpeed(planet?.period || 365)
        return baseSpeed * (0.3 + Math.random() * 0.4)
    }, [planet?.period])
    
    useFrame((state, delta) => {
        if (planetRef.current) {
            if (!isPaused) {
                orbitRef.current += delta * orbitalSpeed
                
                // Calculate position on tilted orbital plane
                const x = Math.cos(orbitRef.current) * orbitRadius
                const y = Math.sin(orbitRef.current) * orbitRadius * Math.sin(orbitalParams.inclination)
                const z = Math.sin(orbitRef.current) * orbitRadius * Math.cos(orbitalParams.inclination)
                
                planetRef.current.position.set(x, y, z)
                planetRef.current.rotation.y += delta * 0.5
            }
            
            // Update text position to follow planet
            if (textRef.current) {
                const offset = scaledRadius + 1.5
                textRef.current.position.copy(planetRef.current.position)
                textRef.current.position.y += offset
                
                // Make text face camera (fix mirroring by looking at camera)
                textRef.current.lookAt(state.camera.position)
            }
        }
    })
    
    const handleClick = (e) => {
        e.stopPropagation()
        if (planetRef.current && onClick) {
            const worldPos = planetRef.current.getWorldPosition(new THREE.Vector3())
            onClick(planet, [worldPos.x, worldPos.y, worldPos.z])
        }
    }
    
    const orbitGeometry = useMemo(() => {
        const points = []
        for (let i = 0; i <= 128; i++) {
            const angle = (i / 128) * Math.PI * 2
            const x = Math.cos(angle) * orbitRadius
            const y = Math.sin(angle) * orbitRadius * Math.sin(orbitalParams.inclination)
            const z = Math.sin(angle) * orbitRadius * Math.cos(orbitalParams.inclination)
            points.push(new THREE.Vector3(x, y, z))
        }
        
        // Create tube geometry for visible orbit line
        const curve = new THREE.CatmullRomCurve3(points)
        return new THREE.TubeGeometry(curve, 128, 0.06, 8, true)
    }, [orbitRadius, orbitalParams])
    
    return (
        <group ref={groupRef} rotation={[0, orbitalParams.ascendingNode, 0]}>
            <mesh geometry={orbitGeometry}>
                <meshBasicMaterial 
                    color="#667788" 
                    opacity={0.4} 
                    transparent 
                    side={THREE.DoubleSide}
                />
            </mesh>
            
            {planet && (
                <>
                    <mesh
                        ref={planetRef}
                        castShadow
                        receiveShadow
                        onPointerOver={(e) => {
                            e.stopPropagation()
                            document.body.style.cursor = 'pointer'
                            onHover?.(planet)
                        }}
                        onPointerOut={(e) => {
                            e.stopPropagation()
                            document.body.style.cursor = 'auto'
                            onHover?.(null)
                        }}
                        onClick={handleClick}
                    >
                        <sphereGeometry args={[scaledRadius, 32, 32]} />
                        <RealisticPlanetMaterial planet={planet} />
                    </mesh>
                    
                    <Text
                        ref={textRef}
                        fontSize={Math.max(scaledRadius * 1.2, 0.6)}
                        color="#FFFFFF"
                        anchorX="center"
                        anchorY="bottom"
                        outlineWidth={0.15}
                        outlineColor="#000000"
                        outlineOpacity={0.8}
                    >
                        {planet.name}
                    </Text>
                </>
            )}
        </group>
    )
}

export default ExoplanetOrbit
