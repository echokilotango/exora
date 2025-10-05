import { useState, useEffect } from 'react'
import '../assets/styles/view-controls.css'

const VIEWS = [
    { name: 'Top View', position: [0, 150, 0], target: [0, 0, 0] },
    { name: 'Orbit View', position: [80, 80, 80], target: [0, 0, 0] },
    { name: 'Side View', position: [0, 50, 150], target: [0, 0, 0] },
    { name: 'Close Up', position: [30, 30, 80], target: [0, 0, 0] },
    { name: 'Diagonal', position: [100, 100, 100], target: [0, 0, 0] },
    { name: 'Wide Angle', position: [0, 100, 300], target: [0, 0, 0] }
]

const ViewControls = ({ onViewChange, isPaused, onTogglePause }) => {
    const [currentViewIndex, setCurrentViewIndex] = useState(2) // Default to Side View
    const [isAuto, setIsAuto] = useState(false)
    const [isExpanded, setIsExpanded] = useState(false)

    useEffect(() => {
        if (!isAuto) return

        const interval = setInterval(() => {
            setCurrentViewIndex((prev) => {
                const nextIndex = (prev + 1) % VIEWS.length
                onViewChange(VIEWS[nextIndex])
                return nextIndex
            })
        }, 5000) // Change view every 5 seconds

        return () => clearInterval(interval)
    }, [isAuto, onViewChange])

    const handleViewClick = (index) => {
        setCurrentViewIndex(index)
        setIsAuto(false)
        onViewChange(VIEWS[index])
    }

    const toggleAuto = () => {
        setIsAuto(!isAuto)
        if (!isAuto) {
            onViewChange(VIEWS[currentViewIndex])
        }
    }

    return (
        <div className="view-controls">
            <div className="view-controls-row">
                <button 
                    className="pause-play-btn"
                    onClick={onTogglePause}
                    title={isPaused ? 'Resume Revolution' : 'Pause Revolution'}
                >
                    {isPaused ? '▶️' : '⏸️'}
                </button>
                
                <button 
                    className="view-toggle-btn"
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    {isExpanded ? '✕' : '🎥'} {VIEWS[currentViewIndex].name}
                </button>
            </div>

            {isExpanded && (
                <div className="view-menu">
                    <button
                        className={`view-option auto-btn ${isAuto ? 'active' : ''}`}
                        onClick={toggleAuto}
                    >
                        {isAuto ? '⏸ Stop Auto' : '▶ Auto Tour'}
                    </button>

                    <div className="view-divider"></div>

                    {VIEWS.map((view, index) => (
                        <button
                            key={view.name}
                            className={`view-option ${currentViewIndex === index && !isAuto ? 'active' : ''}`}
                            onClick={() => handleViewClick(index)}
                        >
                            {view.name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

export default ViewControls
