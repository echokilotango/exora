import { useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { TextureLoader } from 'three'

const SimpleSun = ({ radius = 5 }) => {
    const sunTexture = useLoader(TextureLoader, '/textures/sun.png')
    const sunRef = useRef()

    useFrame(({ clock }) => {
        if (sunRef.current) {
            sunRef.current.rotation.y = clock.elapsedTime * 0.05
        }
    })

    return (
        <mesh ref={sunRef} castShadow={false}>
            <sphereGeometry args={[radius, 32, 32]} />
            <meshBasicMaterial 
                map={sunTexture}
                toneMapped={false}
            />
            <pointLight 
                position={[0, 0, 0]} 
                intensity={100000} 
                color={'rgb(255, 220, 150)'} 
                distance={500}
                decay={2}
                castShadow={false}
            />
        </mesh>
    )
}

export default SimpleSun
