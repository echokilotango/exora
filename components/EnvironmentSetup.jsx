import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import * as THREE from 'three'

const EnvironmentSetup = () => {
    const { scene } = useThree()
    
    useEffect(() => {
        // Add fog for depth perception
        scene.fog = new THREE.FogExp2('#000510', 0.001)
        
        return () => {
            scene.fog = null
        }
    }, [scene])
    
    return null
}

export default EnvironmentSetup
