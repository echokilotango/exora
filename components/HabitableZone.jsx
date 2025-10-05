import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const HabitableZone = ({ starRadius, starTemperature, position = [0, 0, 0] }) => {
    const innerRef = useRef()
    const outerRef = useRef()

    // Calculate habitable zone boundaries based on stellar properties
    const calculateHabitableZone = () => {
        // Stellar luminosity (relative to Sun)
        const L_sun = 1.0
        const T_sun = 5778 // Kelvin
        const R_sun = 1.0
        
        const T_star = starTemperature || T_sun
        const R_star = starRadius || R_sun
        
        // Luminosity from Stefan-Boltzmann: L ∝ R² × T⁴
        const L_star = Math.pow(R_star, 2) * Math.pow(T_star / T_sun, 4)
        
        // Habitable zone boundaries (AU)
        // Based on Kopparapu et al. (2013) formula
        const innerBoundary = Math.sqrt(L_star / 1.1) // Conservative inner edge
        const outerBoundary = Math.sqrt(L_star / 0.53) // Conservative outer edge
        
        // Scale for visualization (multiply by 50 to match orbital scaling)
        return {
            inner: innerBoundary * 50,
            outer: outerBoundary * 50
        }
    }

    const hz = calculateHabitableZone()

    // Animate rotation slowly
    useFrame((state) => {
        if (innerRef.current && outerRef.current) {
            innerRef.current.rotation.z += 0.0005
            outerRef.current.rotation.z -= 0.0003
        }
    })

    return (
        <group position={position}>
            {/* Inner boundary of habitable zone */}
            <mesh ref={innerRef} rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[hz.inner - 0.5, hz.inner + 0.5, 64]} />
                <meshBasicMaterial 
                    color="#90EE90" 
                    transparent 
                    opacity={0.3}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* Outer boundary of habitable zone */}
            <mesh ref={outerRef} rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[hz.outer - 0.5, hz.outer + 0.5, 64]} />
                <meshBasicMaterial 
                    color="#4169E1" 
                    transparent 
                    opacity={0.3}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* Habitable zone fill */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[hz.inner, hz.outer, 64]} />
                <meshBasicMaterial 
                    color="#32CD32" 
                    transparent 
                    opacity={0.08}
                    side={THREE.DoubleSide}
                />
            </mesh>
        </group>
    )
}

export default HabitableZone
