/**
 * Generate intelligent descriptions for exoplanets based on their properties
 */

export const generatePlanetDescription = (planet) => {
    const descriptions = []
    
    // 1. Size comparison with Earth
    const sizeDesc = getSizeDescription(planet.planetRadius, planet.planetMass)
    if (sizeDesc) descriptions.push(sizeDesc)
    
    // 2. Planet type classification
    const typeDesc = getPlanetType(planet.planetRadius, planet.planetMass, planet.period)
    if (typeDesc) descriptions.push(typeDesc)
    
    // 3. Temperature and habitability
    const tempDesc = getTemperatureDescription(planet.equilibriumTemp, planet.insolation)
    if (tempDesc) descriptions.push(tempDesc)
    
    // 4. Orbital characteristics
    const orbitDesc = getOrbitDescription(planet.period, planet.orbitalDistance)
    if (orbitDesc) descriptions.push(orbitDesc)
    
    // 5. Interesting facts
    const factDesc = getInterestingFact(planet)
    if (factDesc) descriptions.push(factDesc)
    
    return descriptions
}

const getSizeDescription = (radius, mass) => {
    if (!radius) return null
    
    if (radius < 0.5) {
        return `🔹 This tiny world is ${(radius).toFixed(1)}× Earth's radius - smaller than Mars!`
    } else if (radius < 1.25) {
        return `🌍 Earth-sized planet with ${(radius).toFixed(1)}× our radius.`
    } else if (radius < 2.0) {
        return `🌎 A "super-Earth" ${(radius).toFixed(1)}× larger than our planet.`
    } else if (radius < 4.0) {
        return `🔵 Neptune-sized world, ${(radius).toFixed(1)}× Earth's radius - likely a gas planet.`
    } else if (radius < 11.0) {
        return `🪐 A gas giant ${(radius).toFixed(1)}× Earth's radius, similar to Saturn or Jupiter.`
    } else {
        return `⭐ Massive world ${(radius).toFixed(1)}× Earth's radius - possibly a brown dwarf or misclassified star.`
    }
}

const getPlanetType = (radius, mass, period) => {
    if (!radius) return null
    
    // Hot Jupiter
    if (radius > 8 && period < 10) {
        return `🌋 This is a "Hot Jupiter" - a massive gas giant orbiting extremely close to its star.`
    }
    
    // Hot Neptune
    if (radius > 3 && radius < 6 && period < 10) {
        return `💨 Classified as a "Hot Neptune" - a warm gas planet in a tight orbit.`
    }
    
    // Super-Earth
    if (radius > 1.25 && radius < 2.5) {
        return `🪨 A rocky "super-Earth" - potentially with a thick atmosphere or water world.`
    }
    
    // Mini-Neptune
    if (radius >= 2.5 && radius < 4) {
        return `☁️ This "mini-Neptune" likely has a rocky core surrounded by thick hydrogen atmosphere.`
    }
    
    // Earth-like
    if (radius >= 0.8 && radius <= 1.25) {
        return `🌏 With Earth-like size, it could be rocky with a solid surface.`
    }
    
    return null
}

const getTemperatureDescription = (temp, insolation) => {
    if (!temp && !insolation) return null
    
    const effectiveTemp = temp || (insolation ? 278 * Math.pow(insolation, 0.25) : null)
    
    if (!effectiveTemp) return null
    
    if (effectiveTemp > 2000) {
        return `🔥 Scorching hot at ${effectiveTemp.toFixed(0)}K (${(effectiveTemp - 273).toFixed(0)}°C) - hot enough to vaporize rock!`
    } else if (effectiveTemp > 1500) {
        return `🌋 Extremely hot at ${effectiveTemp.toFixed(0)}K - molten surface likely.`
    } else if (effectiveTemp > 700) {
        return `☀️ Blistering ${effectiveTemp.toFixed(0)}K - hotter than Venus, far too hot for liquid water.`
    } else if (effectiveTemp > 373) {
        return `🔴 Hot at ${effectiveTemp.toFixed(0)}K - any water would boil away.`
    } else if (effectiveTemp >= 273 && effectiveTemp <= 373) {
        return `💧 Temperate at ${effectiveTemp.toFixed(0)}K - within the liquid water range! Potentially habitable.`
    } else if (effectiveTemp > 150) {
        return `❄️ Cold at ${effectiveTemp.toFixed(0)}K - frozen world like Mars.`
    } else {
        return `🧊 Frigid at ${effectiveTemp.toFixed(0)}K - colder than Pluto, perpetually frozen.`
    }
}

const getOrbitDescription = (period, distance) => {
    if (!period) return null
    
    const earthDays = period
    const earthYears = period / 365.25
    
    if (period < 1) {
        return `⚡ Completes an orbit in just ${(period * 24).toFixed(1)} hours!`
    } else if (period < 10) {
        return `⏱️ Fast orbit: one year here lasts only ${period.toFixed(1)} Earth days.`
    } else if (period < 100) {
        return `🌐 Orbits its star every ${period.toFixed(0)} days.`
    } else if (earthYears < 2) {
        return `🔄 One year = ${period.toFixed(0)} Earth days (${earthYears.toFixed(2)} Earth years).`
    } else if (earthYears < 10) {
        return `📅 Completes an orbit every ${earthYears.toFixed(1)} Earth years.`
    } else {
        return `🪐 Long orbit of ${earthYears.toFixed(0)} Earth years - far from its star.`
    }
}

const getInterestingFact = (planet) => {
    const facts = []
    
    // Habitability zone assessment
    if (planet.insolation) {
        if (planet.insolation >= 0.9 && planet.insolation <= 1.4) {
            facts.push(`🌟 Receives Earth-like sunlight - in the habitable zone!`)
        } else if (planet.insolation > 10) {
            facts.push(`☄️ Receives ${planet.insolation.toFixed(0)}× Earth's sunlight.`)
        }
    }
    
    // Eccentricity
    if (planet.eccentricity && planet.eccentricity > 0.3) {
        facts.push(`🌀 Highly elliptical orbit causes extreme seasonal variations.`)
    }
    
    // Discovery info
    if (planet.discoveryFacility && planet.discoveryFacility.includes('Kepler')) {
        facts.push(`🔭 Discovered by NASA's Kepler Space Telescope.`)
    } else if (planet.discoveryFacility && planet.discoveryFacility.includes('TESS')) {
        facts.push(`🛰️ Found by NASA's TESS mission.`)
    }
    
    // Multi-planet system
    if (planet.systemPlanets && planet.systemPlanets > 3) {
        facts.push(`🌌 Part of a ${planet.systemPlanets}-planet system.`)
    }
    
    return facts.length > 0 ? facts[0] : null
}

export const getHabitabilityScore = (planet) => {
    let score = 0
    let maxScore = 5
    
    // Size (1 point)
    if (planet.planetRadius >= 0.8 && planet.planetRadius <= 2.5) {
        score += 1
    }
    
    // Temperature (2 points)
    const temp = planet.equilibriumTemp || (planet.insolation ? 278 * Math.pow(planet.insolation, 0.25) : null)
    if (temp && temp >= 273 && temp <= 373) {
        score += 2
    } else if (temp && temp >= 200 && temp <= 400) {
        score += 1
    }
    
    // Insolation (1 point)
    if (planet.insolation && planet.insolation >= 0.5 && planet.insolation <= 2.0) {
        score += 1
    }
    
    // Orbital stability (1 point)
    if (planet.eccentricity !== null && planet.eccentricity < 0.2) {
        score += 1
    }
    
    return {
        score,
        maxScore,
        percentage: (score / maxScore) * 100,
        label: score >= 4 ? 'High' : score >= 2 ? 'Moderate' : 'Low'
    }
}
