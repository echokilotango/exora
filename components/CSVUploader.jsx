import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import Papa from 'papaparse'
import { useML } from '../context/MLContext'
import { transformExoplanetData } from '../utils/exoplanetData'

const CSVUploader = ({ onDataLoaded }) => {
    const [isProcessing, setIsProcessing] = useState(false)
    const [progress, setProgress] = useState(0)
    const [uploadedData, setUploadedData] = useState(null)
    const [error, setError] = useState(null)
    const { predictBatch, isModelLoaded } = useML()

    const processCSV = async (file) => {
        setIsProcessing(true)
        setError(null)
        setProgress(0)

        Papa.parse(file, {
            header: true,
            dynamicTyping: true,
            skipEmptyLines: true,
            comments: '#',
            complete: async (results) => {
                try {
                    console.log(`✓ Parsed ${results.data.length} rows`)
                    
                    // Validate required columns
                    const requiredColumns = ['pl_rade', 'st_rad']
                    const headers = Object.keys(results.data[0] || {})
                    const missingColumns = requiredColumns.filter(col => !headers.includes(col))
                    
                    if (missingColumns.length > 0) {
                        throw new Error(`Missing required columns: ${missingColumns.join(', ')}`)
                    }

                    // Transform raw CSV data to match visualization format
                    console.log('🔄 Transforming exoplanet data...')
                    const transformedData = transformExoplanetData(results.data)
                    console.log(`✓ Transformed ${transformedData.length} valid planets`)

                    setUploadedData(transformedData)

                    // Run ML predictions if model is loaded
                    if (isModelLoaded) {
                        console.log('🔄 Running ML predictions...')
                        const predictions = await predictBatch(transformedData, (prog) => {
                            setProgress(prog * 100)
                        })
                        
                        if (onDataLoaded) {
                            onDataLoaded(predictions)
                        }
                        
                        console.log('✅ Predictions complete!')
                    } else {
                        if (onDataLoaded) {
                            onDataLoaded(transformedData)
                        }
                    }

                    setIsProcessing(false)
                    setProgress(100)
                } catch (err) {
                    setError(err.message)
                    setIsProcessing(false)
                }
            },
            error: (err) => {
                setError(`Failed to parse CSV: ${err.message}`)
                setIsProcessing(false)
            }
        })
    }

    const onDrop = useCallback((acceptedFiles) => {
        const file = acceptedFiles[0]
        if (file) {
            processCSV(file)
        }
    }, [isModelLoaded])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'text/csv': ['.csv'],
            'application/vnd.ms-excel': ['.csv']
        },
        maxFiles: 1
    })

    const handleSampleData = async () => {
        try {
            setIsProcessing(true)
            setError(null)
            
            const response = await fetch('/data/train_clean.csv')
            const csvText = await response.text()
            const blob = new Blob([csvText], { type: 'text/csv' })
            const file = new File([blob], 'train_clean.csv', { type: 'text/csv' })
            
            processCSV(file)
        } catch (err) {
            setError(`Failed to load sample data: ${err.message}`)
            setIsProcessing(false)
        }
    }

    return (
        <div className="csv-uploader">
            <div
                {...getRootProps()}
                className={`dropzone ${isDragActive ? 'active' : ''} ${isProcessing ? 'processing' : ''}`}
            >
                <input {...getInputProps()} />
                
                {!isProcessing ? (
                    <>
                        <div className="upload-icon">📁</div>
                        <h3>Upload Exoplanet Data (CSV)</h3>
                        {isDragActive ? (
                            <p>Drop the CSV file here...</p>
                        ) : (
                            <>
                                <p>Drag and drop a CSV file here, or click to select</p>
                                <p className="file-format">Supports NASA Exoplanet Archive format</p>
                                <div style={{ 
                                    marginTop: '12px', 
                                    padding: '12px', 
                                    background: 'rgba(255,255,255,0.05)', 
                                    borderRadius: '6px',
                                    fontSize: '12px',
                                    textAlign: 'left',
                                    maxWidth: '400px',
                                    margin: '12px auto 0'
                                }}>
                                    <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>Required columns:</div>
                                    <div style={{ fontFamily: 'monospace', color: '#00BFFF' }}>
                                        pl_name, hostname, pl_orbper, pl_rade, st_rad
                                    </div>
                                    <div style={{ marginTop: '8px', fontWeight: 'bold', marginBottom: '6px' }}>Optional (recommended):</div>
                                    <div style={{ fontFamily: 'monospace', fontSize: '11px', color: '#AAA' }}>
                                        disposition, pl_bmasse, pl_orbsmax, pl_eqt, pl_insol, st_teff, sy_pnum, disc_year, discoverymethod, disc_facility
                                    </div>
                                </div>
                            </>
                        )}
                        
                        {!isModelLoaded && (
                            <div className="warning">
                                ⚠️ ML model not loaded - will show data without predictions
                            </div>
                        )}
                    </>
                ) : (
                    <>
                        <div className="processing">
                            <div className="spinner">🔄</div>
                            <h3>Processing Data...</h3>
                            <div className="progress-bar">
                                <div 
                                    className="progress-fill" 
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <p>{Math.round(progress)}% complete</p>
                        </div>
                    </>
                )}
            </div>

            {error && (
                <div className="error-message">
                    <span className="error-icon">❌</span>
                    {error}
                </div>
            )}

            {uploadedData && !isProcessing && (
                <div className="success-message">
                    <span className="success-icon">✅</span>
                    Successfully loaded {uploadedData.length} exoplanet records
                    {isModelLoaded && ' with ML predictions'}
                </div>
            )}

            <div className="sample-data">
                <button onClick={handleSampleData} className="sample-btn">
                    Load Sample Data (NASA Kepler/TESS)
                </button>
            </div>
        </div>
    )
}

export default CSVUploader
