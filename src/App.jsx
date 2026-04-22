import { useState } from 'react'
import './App.css'

function App() {
  const [city, setCity] = useState('')
  const [weatherData, setWeatherData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [unit, setUnit] = useState('C')
  const [recentCities, setRecentCities] = useState(() => {
  const saved = localStorage.getItem('recentCities')
  return saved ? JSON.parse(saved) : []
})

  // We'll add fetch function here tomorrow
  const API_KEY = '614dff5fe42c1ce522343bad91362559' // Replace with your actual key

const fetchWeather = async (searchCity = '') => {
  const cityToSearch = searchCity || city

  if (!city.trim()) {
    setError('Please enter a city name')
    return
  }

  setLoading(true)
  setError('')
  
  try {
    const response = await fetch(
  `https://api.openweathermap.org/data/2.5/weather?q=${cityToSearch}&appid=${API_KEY}&units=metric`
)
    
    
    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.message || 'City not found')
    }
    if (!cityToSearch.trim()) {
      setError('Please enter a city name')
      return
    }
    
    setWeatherData(data)

// Save to recent searches
  setRecentCities(prev => {
    const updated = [data.name, ...prev.filter(c => c !== data.name)].slice(0, 5)
    localStorage.setItem('recentCities', JSON.stringify(updated))
    return updated
})// Check the data structure in console
  } catch (err) {
    setError(err.message)
    setWeatherData(null)
  } finally {
    setLoading(false)
  }
}

const searchRecentCity = (recentCity) => {
  setCity(recentCity)
  fetchWeather(recentCity)
}

// Handle Enter key press
const handleKeyDown = (e) => {
  if (e.key === 'Enter') {
    fetchWeather()
  }
}

const getBackgroundClass = () => {
  if (!weatherData) return 'weather-default'
  
  const condition = weatherData.weather[0].main.toLowerCase()
  
  if (condition.includes('clear')) return 'weather-clear'
  if (condition.includes('cloud')) return 'weather-clouds'
  if (condition.includes('rain') || condition.includes('drizzle')) return 'weather-rain'
  
  return 'weather-default'
}

const convertTemp = (celsius) => {
  return unit === 'C' ? celsius : (celsius * 9/5) + 32
}

  return (
    <div className={`app ${getBackgroundClass()}`}>
      <div className="container">
        <h1>☀️ Weather App</h1>

        <div className="unit-toggle">
          <button 
            className={unit === 'C' ? 'active' : ''}
            onClick={() => setUnit('C')}
          >
            °C
          </button>
          <button 
            className={unit === 'F' ? 'active' : ''}
            onClick={() => setUnit('F')}
          >
            °F
          </button>
        </div>
        
        
        {/* Search Bar */}
        <div className="search-box">
          <input
            type="text"
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button onClick={fetchWeather}>
            {loading ? 'Loading...' : 'Search'}
          </button>
        </div>

        {recentCities.length > 0 && (
  <div className="recent-searches">
    <p>Recent:</p>
    <div className="recent-buttons">
      {recentCities.map((recentCity) => (
        <button
          key={recentCity}
          onClick={() => searchRecentCity(recentCity)}
        >
          {recentCity}
        </button>
      ))}
    </div>
  </div>
)}



        {error && (
  <div className="error-message">
    ❌ {error}
  </div>
)}

{weatherData && !loading && (
  <div className="weather-info">
    <div className="weather-header">
      <h2>{weatherData.name}</h2>
      <p>{weatherData.sys.country}</p>
    </div>
    
   <div className="temperature-section">
  <div style={{ fontSize: '60px' }}>
    {weatherData.weather[0].icon.includes('01') && '☀️'}
    {weatherData.weather[0].icon.includes('02') && '🌤️'}
    {weatherData.weather[0].icon.includes('03') && '☁️'}
    {weatherData.weather[0].icon.includes('04') && '☁️'}
    {weatherData.weather[0].icon.includes('09') && '🌧️'}
    {weatherData.weather[0].icon.includes('10') && '🌦️'}
    {weatherData.weather[0].icon.includes('11') && '⛈️'}
    {weatherData.weather[0].icon.includes('13') && '❄️'}
    {weatherData.weather[0].icon.includes('50') && '🌫️'}
  </div>
  <div className="temperature">
    {Math.round(convertTemp(weatherData.main.temp))}°{unit}
  </div>
</div>
    
    <div className="weather-description">
      {weatherData.weather[0].description}
    </div>
    
    <div className="details-grid">
      <div className="detail-item">
        <div className="detail-label">Feels Like</div>
        <div className="detail-value">
          {Math.round(convertTemp(weatherData.main.feels_like))}°{unit}
        </div>
      </div>
      
      <div className="detail-item">
        <div className="detail-label">Humidity</div>
        <div className="detail-value">
          {weatherData.main.humidity}%
        </div>
      </div>
      
      <div className="detail-item">
        <div className="detail-label">Wind Speed</div>
        <div className="detail-value">
          {weatherData.wind.speed} m/s
        </div>
      </div>
    </div>
  </div>
)}
      </div>
    </div>
  )
}

export default App