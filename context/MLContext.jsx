import { createContext, useContext, useState, useEffect } from 'react'
import { mlModel } from '../utils/mlModel'

const MLContext = createContext(null)

export const useML = () => {
    const context = useContext(MLContext)
    if (!context) {
        throw new Error('useML must be used within MLProvider')
    }
    return context
}

export const MLProvider = ({ children }) => {
    const [isModelLoaded, setIsModelLoaded] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const [modelMetrics, setModelMetrics] = useState(null)
    const [predictions, setPredictions] = useState([])
    const [featureImportance, setFeatureImportance] = useState(null)

    useEffect(() => {
        loadMLModel()
        loadModelMetadata()
    }, [])

    const loadMLModel = async () => {
        try {
            setIsLoading(true)
            setError(null)
            const success = await mlModel.loadModel()
            setIsModelLoaded(success)
            if (!success) {
                setError('Failed to load ML model')
            }
        } catch (err) {
            setError(err.message)
            setIsModelLoaded(false)
        } finally {
            setIsLoading(false)
        }
    }

    const loadModelMetadata = async () => {
        try {
            // Load model metrics
            const metricsResponse = await fetch('/models/model_metrics.json')
            if (metricsResponse.ok) {
                const metrics = await metricsResponse.json()
                setModelMetrics(metrics)
            }

            // Load feature importance
            const importanceResponse = await fetch('/models/feature_importance.json')
            if (importanceResponse.ok) {
                const importance = await importanceResponse.json()
                setFeatureImportance(importance)
            }
        } catch (err) {
            console.warn('Could not load model metadata:', err)
        }
    }

    const predictPlanet = async (planetData) => {
        if (!isModelLoaded) {
            throw new Error('Model not loaded')
        }
        return await mlModel.predict(planetData)
    }

    const predictBatch = async (planetsData, onProgress) => {
        if (!isModelLoaded) {
            throw new Error('Model not loaded')
        }

        const results = []
        for (let i = 0; i < planetsData.length; i++) {
            const prediction = await mlModel.predict(planetsData[i])
            results.push({
                ...planetsData[i],
                mlPrediction: prediction
            })
            
            if (onProgress) {
                onProgress((i + 1) / planetsData.length)
            }
        }

        setPredictions(prev => [...prev, ...results])
        return results
    }

    const clearPredictions = () => {
        setPredictions([])
    }

    const getFeatureContribution = (features, prediction) => {
        return mlModel.getFeatureContribution(features, prediction)
    }

    const value = {
        isModelLoaded,
        isLoading,
        error,
        modelMetrics,
        featureImportance,
        predictions,
        predictPlanet,
        predictBatch,
        clearPredictions,
        getFeatureContribution,
        reloadModel: loadMLModel
    }

    return <MLContext.Provider value={value}>{children}</MLContext.Provider>
}
