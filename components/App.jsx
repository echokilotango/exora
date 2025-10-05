import { useState, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { loadExoplanetData, groupBySystem } from '../utils/exoplanetData'

import Scene from './Scene'
import PlanetInfoPanel from './PlanetInfoPanel'
import LightCurveModal from './LightCurveModal'
import TemperatureScale from './TemperatureScale'
import InfoOverlay from './InfoOverlay'
import StatsPanel from './StatsPanel'
import MLControlPanel from './MLControlPanel'
import ExoplanetControls from './ExoplanetControls'
import ViewControls from './ViewControls'
import { MLProvider } from '../context/MLContext'

const App = () => {
    const [hoveredPlanet, setHoveredPlanet] = useState(null)
    const [selectedPlanet, setSelectedPlanet] = useState(null)
    const [showInfo, setShowInfo] = useState(true)
    const [systems, setSystems] = useState([])
    const [uploadedPlanets, setUploadedPlanets] = useState(null)
    const [allSystems, setAllSystems] = useState([])
    const [filteredSystems, setFilteredSystems] = useState([])
    const [currentSystemIndex, setCurrentSystemIndex] = useState(0)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedDisposition, setSelectedDisposition] = useState('all')
    const [isPaused, setIsPaused] = useState(false)
    const controlsRef = useRef()
    
    useEffect(() => {
        const hasVisited = localStorage.getItem('exoplanet-explorer-visited')
        if (hasVisited) {
            setShowInfo(false)
        }
    }, [])
    
    const handleCloseInfo = () => {
        setShowInfo(false)
        localStorage.setItem('exoplanet-explorer-visited', 'true')
    }
    
    const handleBackgroundClick = () => {
        // If we're in planet view mode, exit it
        if (hoveredPlanet) {
            // Stop any ongoing planet orbit animation
            if (window.stopPlanetOrbit) {
                window.stopPlanetOrbit()
                window.stopPlanetOrbit = null
            }
            if (window.currentPlanetOrbit) {
                cancelAnimationFrame(window.currentPlanetOrbit)
                window.currentPlanetOrbit = null
            }
            
            setHoveredPlanet(null) // Hide sidebar
            setIsPaused(false) // Resume revolution
            
            if (controlsRef.current) {
                controlsRef.current.target.set(0, 0, 0)
                controlsRef.current.update()
            }
        } else {
            // Otherwise just toggle pause
            setIsPaused(!isPaused)
        }
    }
    
    const handlePlanetClick = (planet, position) => {
        setHoveredPlanet(planet) // Show sidebar with planet info
        setIsPaused(true) // Pause revolution when viewing a planet
        
        if (controlsRef.current) {
            // Animate camera to focus on the star (center of system)
            const controls = controlsRef.current
            const camera = controls.object
            
            // Set target to star at center
            const targetPos = new THREE.Vector3(0, 0, 0)
            
            // Orbit radius around the star
            const orbitRadius = 80
            
            // Initial camera position - offset from star
            const startPos = camera.position.clone()
            const initialCameraOffset = new THREE.Vector3(
                orbitRadius,
                orbitRadius * 0.5,
                orbitRadius
            )
            
            const duration = 2000 // 2 seconds for initial move
            const startTime = Date.now()
            
            const animateToOrbit = () => {
                const now = Date.now()
                const elapsed = now - startTime
                const progress = Math.min(elapsed / duration, 1)
                
                // Easing function (ease-out)
                const eased = 1 - Math.pow(1 - progress, 3)
                
                camera.position.lerpVectors(startPos, initialCameraOffset, eased)
                controls.target.lerp(targetPos, eased)
                controls.update()
                
                if (progress < 1) {
                    requestAnimationFrame(animateToOrbit)
                } else {
                    // Start orbiting after reaching the star
                    startOrbiting()
                }
            }
            
            const startOrbiting = () => {
                let angle = Math.PI * 0.5 // Start from right side (90 degrees)
                const orbitSpeed = 0.3
                let isActive = true
                
                // Store cancel function globally
                window.stopPlanetOrbit = () => {
                    isActive = false
                }
                
                const orbit = () => {
                    if (!isActive) {
                        // Stop orbiting if cancelled
                        return
                    }
                    
                    angle += orbitSpeed * 0.016 // Assuming 60fps
                    
                    // Orbit mainly on the right side to avoid sidebar
                    const constrainedAngle = (Math.PI * 0.25) + (Math.sin(angle) * Math.PI * 0.5)
                    
                    const x = Math.cos(constrainedAngle) * orbitRadius
                    const y = (Math.sin(angle * 0.5) * orbitRadius * 0.4)
                    const z = Math.sin(constrainedAngle) * orbitRadius
                    
                    camera.position.set(x, y, z)
                    controls.target.copy(targetPos)
                    controls.update()
                    
                    window.currentPlanetOrbit = requestAnimationFrame(orbit)
                }
                
                orbit()
            }
            
            // Stop any existing orbit animation
            if (window.stopPlanetOrbit) {
                window.stopPlanetOrbit()
                window.stopPlanetOrbit = null
            }
            if (window.currentPlanetOrbit) {
                cancelAnimationFrame(window.currentPlanetOrbit)
                window.currentPlanetOrbit = null
            }
            
            animateToOrbit()
        }
    }

    const handleNewPlanetsLoaded = (planets) => {
        setUploadedPlanets(planets)
    }

    useEffect(() => {
        if (uploadedPlanets && uploadedPlanets.length > 0) {
            const grouped = groupBySystem(uploadedPlanets)
            const limitedSystems = grouped
                .filter(s => s.planets.length > 0)
                .sort((a, b) => b.planets.length - a.planets.length)
            
            setAllSystems(limitedSystems)
            setFilteredSystems(limitedSystems)
            setSystems(limitedSystems)
            return
        }
    }, [uploadedPlanets])

    useEffect(() => {
        if (uploadedPlanets && uploadedPlanets.length > 0) {
            return
        }
        
        const loadData = async () => {
            try {
                const planets = await loadExoplanetData()
                const grouped = groupBySystem(planets)
                const limitedSystems = grouped
                    .filter(s => s.planets.length > 0)
                    .sort((a, b) => b.planets.length - a.planets.length)
                
                setAllSystems(limitedSystems)
                setFilteredSystems(limitedSystems)
                setSystems(limitedSystems)
            } catch (error) {
                console.error('Error loading exoplanet data:', error)
            }
        }
        
        loadData()
    }, [uploadedPlanets])

    useEffect(() => {
        let filtered = allSystems

        if (searchTerm) {
            filtered = filtered.filter(system => 
                system.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                system.planets.some(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
            )
        }

        if (selectedDisposition !== 'all') {
            filtered = filtered.filter(system =>
                system.planets.some(p => p.disposition === selectedDisposition)
            )
        }

        setFilteredSystems(filtered)
        setCurrentSystemIndex(0)
    }, [searchTerm, selectedDisposition, allSystems])

    const handlePrevious = () => {
        setCurrentSystemIndex(prev => (prev > 0 ? prev - 1 : filteredSystems.length - 1))
    }

    const handleNext = () => {
        setCurrentSystemIndex(prev => (prev < filteredSystems.length - 1 ? prev + 1 : 0))
    }

    const handleViewChange = (view) => {
        if (controlsRef.current) {
            const controls = controlsRef.current
            
            // Smoothly animate to new position
            const startPosition = controls.object.position.clone()
            const startTarget = controls.target.clone()
            const endPosition = new THREE.Vector3(...view.position)
            const endTarget = new THREE.Vector3(...view.target)
            
            const duration = 1500 // ms
            const startTime = Date.now()
            
            const animate = () => {
                const now = Date.now()
                const elapsed = now - startTime
                const progress = Math.min(elapsed / duration, 1)
                
                // Easing function (ease-in-out)
                const eased = progress < 0.5
                    ? 2 * progress * progress
                    : 1 - Math.pow(-2 * progress + 2, 2) / 2
                
                controls.object.position.lerpVectors(startPosition, endPosition, eased)
                controls.target.lerpVectors(startTarget, endTarget, eased)
                controls.update()
                
                if (progress < 1) {
                    requestAnimationFrame(animate)
                }
            }
            
            animate()
        }
    }

    const handleTogglePause = () => {
        setIsPaused(!isPaused)
    }

    return (
        <MLProvider>
            <Canvas 
                camera={{ position: [0, 100, 300], far: 200000 }}
                gl={{ 
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: 0.8,
                    antialias: true
                }}
            >
                <color attach='background' args={['#000510']} />
                <ambientLight intensity={0.1} />
                <hemisphereLight args={['#4682B4', '#0f0e0d', 0.3]} />

                <OrbitControls ref={controlsRef} maxDistance={5000} minDistance={5} makeDefault enableDamping dampingFactor={0.05} />

                <mesh onClick={handleBackgroundClick} visible={false}>
                    <planeGeometry args={[10000, 10000]} />
                    <meshBasicMaterial transparent opacity={0} />
                </mesh>

                <Scene 
                    onPlanetHover={setHoveredPlanet} 
                    onPlanetClick={handlePlanetClick}
                    onSystemsLoaded={setSystems}
                    uploadedPlanets={uploadedPlanets}
                    currentSystemIndex={currentSystemIndex}
                    filteredSystems={filteredSystems}
                    isPaused={isPaused}
                />
            </Canvas>
            
            {showInfo && <InfoOverlay onClose={handleCloseInfo} />}
            <ViewControls 
                onViewChange={handleViewChange} 
                isPaused={isPaused}
                onTogglePause={handleTogglePause}
            />
            <ExoplanetControls
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                selectedDisposition={selectedDisposition}
                onDispositionChange={setSelectedDisposition}
                onPrevious={handlePrevious}
                onNext={handleNext}
                currentIndex={currentSystemIndex}
                totalSystems={filteredSystems.length}
                currentSystem={filteredSystems[currentSystemIndex]}
            />
            <TemperatureScale />
            <PlanetInfoPanel 
                planet={hoveredPlanet} 
                onClose={() => {
                    if (window.stopPlanetOrbit) {
                        window.stopPlanetOrbit()
                        window.stopPlanetOrbit = null
                    }
                    if (window.currentPlanetOrbit) {
                        cancelAnimationFrame(window.currentPlanetOrbit)
                        window.currentPlanetOrbit = null
                    }
                    setHoveredPlanet(null)
                    setIsPaused(false)
                }}
                onOpenLightCurve={(planet) => setSelectedPlanet(planet)}
            />
            <LightCurveModal 
                planet={selectedPlanet}
                onClose={() => setSelectedPlanet(null)}
            />
            <MLControlPanel onNewPlanetsLoaded={handleNewPlanetsLoaded} />
        </MLProvider>
    )
}

export default App
