import { CameraProvider } from '../context/Camera'
import { ExplosionProvider } from '../context/Explosions'

import ExoplanetExplorer from './ExoplanetExplorer'
import EnvironmentSetup from './EnvironmentSetup'
import Stars from './Stars'

const Scene = ({ 
    onPlanetHover, 
    onPlanetClick, 
    onSystemsLoaded, 
    uploadedPlanets,
    currentSystemIndex,
    filteredSystems,
    isPaused
}) => {
    return (
        <CameraProvider>
            <ExplosionProvider>
                <EnvironmentSetup />
                <Stars />
                <ExoplanetExplorer 
                    onPlanetHover={(planet) => {
                        // Don't update hover if we're in clicked mode
                        if (!isPaused) {
                            onPlanetHover(planet)
                        }
                    }} 
                    onPlanetClick={onPlanetClick}
                    onSystemsLoaded={onSystemsLoaded}
                    uploadedPlanets={uploadedPlanets}
                    currentSystemIndex={currentSystemIndex}
                    filteredSystems={filteredSystems}
                    isPaused={isPaused}
                />
            </ExplosionProvider>
        </CameraProvider>
    )
}

export default Scene
