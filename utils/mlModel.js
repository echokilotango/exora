import * as tf from '@tensorflow/tfjs'

export class ExoplanetMLModel {
    constructor() {
        this.model = null
        this.scalerParams = null
        this.labelMapping = null
        this.featureNames = null
        this.isLoaded = false
    }

    async loadModel() {
        try {
            console.log('🔄 Loading TensorFlow.js model...')
            
            // Load the model
            this.model = await tf.loadLayersModel('/models/exoplanet_classifier/model.json')
            console.log('✓ Model loaded')

            // Load scaler parameters
            const scalerResponse = await fetch('/models/scaler_params.json')
            this.scalerParams = await scalerResponse.json()
            this.featureNames = this.scalerParams.features
            console.log('✓ Scaler parameters loaded')

            // Load label mapping
            const labelResponse = await fetch('/models/label_mapping.json')
            this.labelMapping = await labelResponse.json()
            console.log('✓ Label mapping loaded')

            this.isLoaded = true
            console.log('✅ ML Model ready for inference')
            
            return true
        } catch (error) {
            console.error('❌ Error loading model:', error)
            this.isLoaded = false
            return false
        }
    }

    normalizeFeatures(features) {
        if (!this.scalerParams) {
            throw new Error('Scaler parameters not loaded')
        }

        const { mean, scale } = this.scalerParams
        return features.map((value, index) => (value - mean[index]) / scale[index])
    }

    extractFeatures(planetData) {
        // Extract features in the exact order expected by the model
        const features = this.featureNames.map(featureName => {
            let value = planetData[featureName]
            
            // Handle missing values with median/default
            if (value === null || value === undefined || isNaN(value)) {
                value = this.getDefaultValue(featureName)
            }
            
            return parseFloat(value)
        })

        return features
    }

    getDefaultValue(featureName) {
        // Default values for missing features (based on medians from training)
        const defaults = {
            'pl_orbper': 10.0,
            'pl_orbsmax': 0.1,
            'pl_rade': 2.0,
            'pl_bmasse': 10.0,
            'pl_orbeccen': 0.0,
            'pl_insol': 100.0,
            'pl_eqt': 500.0,
            'st_teff': 5500.0,
            'st_rad': 1.0,
            'st_mass': 1.0,
            'st_logg': 4.4,
            'st_met': 0.0,
            'transit_depth': 0.0001
        }
        return defaults[featureName] || 0
    }

    calculateTransitDepth(pl_rade, st_rad) {
        if (!pl_rade || !st_rad || st_rad === 0) return 0
        const R_EARTH_TO_SUN = 109.076
        return Math.pow(pl_rade / (st_rad * R_EARTH_TO_SUN), 2)
    }

    async predict(planetData) {
        if (!this.isLoaded) {
            throw new Error('Model not loaded. Call loadModel() first.')
        }

        // Calculate transit depth if not present
        if (!planetData.transit_depth) {
            planetData.transit_depth = this.calculateTransitDepth(
                planetData.pl_rade,
                planetData.st_rad
            )
        }

        // Extract and normalize features
        const features = this.extractFeatures(planetData)
        const normalizedFeatures = this.normalizeFeatures(features)

        // Create tensor and run prediction
        const inputTensor = tf.tensor2d([normalizedFeatures], [1, 13], 'float32')
        const prediction = this.model.predict(inputTensor)
        const probabilities = await prediction.array()
        
        // Clean up tensors
        inputTensor.dispose()
        prediction.dispose()

        // Get predicted class
        const predictedClass = probabilities[0].indexOf(Math.max(...probabilities[0]))
        const confidence = Math.max(...probabilities[0])

        return {
            predictedClass,
            predictedLabel: this.labelMapping[predictedClass],
            confidence,
            probabilities: {
                [this.labelMapping[0]]: probabilities[0][0],
                [this.labelMapping[1]]: probabilities[0][1],
                [this.labelMapping[2]]: probabilities[0][2]
            },
            features: normalizedFeatures,
            featureNames: this.featureNames
        }
    }

    async predictBatch(planetsData) {
        if (!this.isLoaded) {
            throw new Error('Model not loaded')
        }

        const predictions = []
        for (const planetData of planetsData) {
            try {
                const prediction = await this.predict(planetData)
                predictions.push({
                    ...planetData,
                    prediction
                })
            } catch (error) {
                console.error('Error predicting planet:', planetData, error)
                predictions.push({
                    ...planetData,
                    prediction: null,
                    error: error.message
                })
            }
        }

        return predictions
    }

    getFeatureContribution(features, prediction) {
        // Calculate simplified feature contributions
        // (This is a simplified version - true SHAP would require more computation)
        const contributions = {}
        
        features.forEach((value, index) => {
            const featureName = this.featureNames[index]
            // Approximate contribution as normalized value * class probability difference
            const contribution = value * (prediction.confidence - 0.33) // 0.33 is random guess for 3 classes
            contributions[featureName] = contribution
        })

        return contributions
    }

    dispose() {
        if (this.model) {
            this.model.dispose()
            this.model = null
            this.isLoaded = false
        }
    }
}

export const mlModel = new ExoplanetMLModel()
