import '../assets/styles/exoplanet-controls.css'

const ExoplanetControls = ({ 
    searchTerm, 
    onSearchChange,
    selectedDisposition,
    onDispositionChange,
    onPrevious,
    onNext,
    currentIndex,
    totalSystems,
    currentSystem
}) => {
    return (
        <div className="exoplanet-controls">
            <div className="search-container">
                <input
                    type="text"
                    placeholder="Search by system or planet name..."
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="search-input"
                />
            </div>

            <div className="filter-container">
                <label>Filter by Type:</label>
                <select 
                    value={selectedDisposition} 
                    onChange={(e) => onDispositionChange(e.target.value)}
                    className="filter-select"
                >
                    <option value="all">All Types</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="CANDIDATE">Candidate</option>
                    <option value="FALSE POSITIVE">False Positive</option>
                </select>
            </div>

            <div className="navigation-container">
                <button onClick={onPrevious} className="nav-button">← Previous</button>
                <span className="system-counter">
                    {currentIndex + 1} / {totalSystems}
                </span>
                <button onClick={onNext} className="nav-button">Next →</button>
            </div>

            {currentSystem && (
                <div className="system-info">
                    <h3>{currentSystem.name}</h3>
                    <p>{currentSystem.planets.length} planet{currentSystem.planets.length !== 1 ? 's' : ''}</p>
                </div>
            )}
        </div>
    )
}

export default ExoplanetControls
