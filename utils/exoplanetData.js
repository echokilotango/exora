export const loadExoplanetData = async () => {
    try {
        const response = await fetch('/data/train_clean.csv')
        const csvText = await response.text()
        
        const lines = csvText.split('\n')
        const dataStartIndex = lines.findIndex(line => line.startsWith('pl_name,'))
        
        if (dataStartIndex === -1) return []
        
        const headers = lines[dataStartIndex].split(',')
        const planetData = []
        
        for (let i = dataStartIndex + 1; i < lines.length; i++) {
            const line = lines[i].trim()
            if (!line) continue
            
            const values = parseCSVLine(line)
            if (values.length < headers.length) continue
            
            const planet = {}
            headers.forEach((header, index) => {
                planet[header.trim()] = values[index]?.trim() || ''
            })
            
            planetData.push(planet)
        }
        
        return transformExoplanetData(planetData)
    } catch (error) {
        console.error('Error loading exoplanet data:', error)
        return []
    }
}

const parseCSVLine = (line) => {
    const result = []
    let current = ''
    let inQuotes = false
    
    for (let i = 0; i < line.length; i++) {
        const char = line[i]
        
        if (char === '"') {
            inQuotes = !inQuotes
        } else if (char === ',' && !inQuotes) {
            result.push(current)
            current = ''
        } else {
            current += char
        }
    }
    result.push(current)
    
    return result
}

export const transformExoplanetData = (rawData) => {
    const planets = rawData.map(planet => {
        const period = parseFloat(planet.pl_orbper)
        const planetRadius = parseFloat(planet.pl_rade)
        const planetRadiusJupiter = parseFloat(planet.pl_radj)
        const starRadius = parseFloat(planet.st_rad)
        const starMass = parseFloat(planet.st_mass)
        const temperature = parseFloat(planet.st_teff)
        const orbitalDistance = parseFloat(planet.pl_orbsmax)
        const eccentricity = parseFloat(planet.pl_orbeccen)
        const planetMass = parseFloat(planet.pl_bmasse)
        const planetMassJupiter = parseFloat(planet.pl_bmassj)
        const insolation = parseFloat(planet.pl_insol)
        const equilibriumTemp = parseFloat(planet.pl_eqt)
        const sysDist = parseFloat(planet.sy_dist)
        
        return {
            name: planet.pl_name || 'Unknown',
            system: planet.hostname || 'Unknown',
            period: !isNaN(period) && period > 0 ? period : 365,
            planetRadius: !isNaN(planetRadius) && planetRadius > 0 ? planetRadius : 1,
            planetRadiusJupiter: !isNaN(planetRadiusJupiter) && planetRadiusJupiter > 0 ? planetRadiusJupiter : null,
            starRadius: !isNaN(starRadius) && starRadius > 0 ? starRadius : 1,
            starMass: !isNaN(starMass) && starMass > 0 ? starMass : 1,
            temperature: !isNaN(temperature) && temperature > 0 ? temperature : 5778,
            disposition: (planet.disposition || 'UNKNOWN').trim().toUpperCase(),
            orbitalDistance: !isNaN(orbitalDistance) && orbitalDistance > 0 ? orbitalDistance : null,
            eccentricity: !isNaN(eccentricity) && eccentricity >= 0 ? eccentricity : 0,
            planetMass: !isNaN(planetMass) && planetMass > 0 ? planetMass : null,
            planetMassJupiter: !isNaN(planetMassJupiter) && planetMassJupiter > 0 ? planetMassJupiter : null,
            insolation: !isNaN(insolation) && insolation > 0 ? insolation : null,
            equilibriumTemp: !isNaN(equilibriumTemp) && equilibriumTemp > 0 ? equilibriumTemp : null,
            systemDistance: !isNaN(sysDist) && sysDist > 0 ? sysDist : 100,
            systemPlanets: parseInt(planet.sy_pnum) || 1,
            systemStars: parseInt(planet.sy_snum) || 1,
            discoveryYear: parseInt(planet.disc_year) || 2000,
            discoveryMethod: planet.discoverymethod || 'Unknown',
            discoveryFacility: planet.disc_facility || 'Unknown'
        }
    })
    
    return planets.filter(p => 
        p.name && 
        p.system &&
        p.period > 0 && 
        p.planetRadius > 0 && 
        p.starRadius > 0
    )
}

export const groupBySystem = (planets) => {
    const systems = {}
    
    planets.forEach(planet => {
        const groupKey = planet.name
        
        if (!systems[groupKey]) {
            systems[groupKey] = {
                name: groupKey,
                starRadius: planet.starRadius,
                temperature: planet.temperature,
                planets: []
            }
        }
        systems[groupKey].planets.push(planet)
    })
    
    return Object.values(systems)
}

export const getDispositionColor = (disposition) => {
    const colors = {
        'CONFIRMED': '#00BFFF',
        'CANDIDATE': '#FFD700',
        'FALSE POSITIVE': '#DC143C'
    }
    return colors[disposition] || '#AAAAAA'
}

// NASA-inspired planet type classification based on radius
// Reference: https://science.nasa.gov/exoplanets/planet-types/
export const getPlanetType = (planetRadius) => {
    if (!planetRadius || planetRadius <= 0) return 'Unknown'
    if (planetRadius < 1.25) return 'Terrestrial'      // Rocky planets (< 1.25 Earth radii)
    if (planetRadius < 2.0) return 'Super-Earth'       // Super-Earths (1.25-2 Earth radii)
    if (planetRadius < 6.0) return 'Neptune-like'      // Ice Giants (2-6 Earth radii)
    return 'Gas Giant'                                  // Gas Giants (> 6 Earth radii)
}

// NASA-inspired color scheme for exoplanet types
// Note: NASA does not publish official hex codes. This palette is inspired by
// NASA's exoplanet artwork and Eyes on Exoplanets visualizations.
// Reference: https://science.nasa.gov/exoplanets/planet-types/
export const getPlanetTypeColor = (planetRadius) => {
    const type = getPlanetType(planetRadius)
    
    const colors = {
        'Gas Giant': '#D38B2B',      // Orange-brown (Jupiter/Saturn-like)
        'Neptune-like': '#2F6DB5',   // Deep Neptune blue (Ice Giants)
        'Super-Earth': '#39FF14',    // Neon green
        'Terrestrial': '#1B5E20',    // Dark green
        'Unknown': '#888888'          // Gray
    }
    
    return colors[type] || colors['Unknown']
}

export const getInsolationColor = (insolation, equilibriumTemp) => {
    if (equilibriumTemp && equilibriumTemp > 0) {
        if (equilibriumTemp > 2500) return '#FFFACD'
        if (equilibriumTemp > 2000) return '#FFE4B5'
        if (equilibriumTemp > 1500) return '#FF6347'
        if (equilibriumTemp > 1200) return '#FF4500'
        if (equilibriumTemp > 1000) return '#FF8C00'
        if (equilibriumTemp > 800) return '#FFA500'
        if (equilibriumTemp > 600) return '#FFD700'
        if (equilibriumTemp > 450) return '#FFFF00'
        if (equilibriumTemp > 350) return '#90EE90'
        if (equilibriumTemp > 280) return '#32CD32'
        if (equilibriumTemp > 230) return '#00CED1'
        if (equilibriumTemp > 180) return '#4169E1'
        if (equilibriumTemp > 120) return '#0000CD'
        if (equilibriumTemp > 80) return '#4B0082'
        return '#483D8B'
    }
    
    if (insolation && insolation > 0) {
        if (insolation > 100) return '#FFFACD'
        if (insolation > 50) return '#FFE4B5'
        if (insolation > 20) return '#FF6347'
        if (insolation > 10) return '#FF8C00'
        if (insolation > 5) return '#FFA500'
        if (insolation > 2) return '#FFD700'
        if (insolation > 1.5) return '#FFFF00'
        if (insolation > 1.1) return '#90EE90'
        if (insolation > 0.7) return '#32CD32'
        if (insolation > 0.4) return '#00CED1'
        if (insolation > 0.2) return '#4169E1'
        if (insolation > 0.1) return '#0000CD'
        return '#483D8B'
    }
    
    return '#888888'
}

export const calculateScaledOrbitRadius = (planet, index, totalPlanets) => {
    if (planet.orbitalDistance && planet.orbitalDistance > 0) {
        return Math.min(planet.orbitalDistance * 50, 100)
    }
    
    const baseRadius = 5
    const spacing = 3
    return baseRadius + (index * spacing)
}

export const calculateOrbitalSpeed = (period) => {
    return 1 / Math.max(period, 1)
}
