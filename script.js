const API_KEY = '22cc9c068df2ead4414cb959ef1e6516';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loadingSpinner = document.getElementById('loadingSpinner');

const cityName = document.getElementById('cityName');
const dateTime = document.getElementById('dateTime');
const temperature = document.getElementById('temperature');
const weatherIcon = document.getElementById('weatherIcon');
const weatherDesc = document.getElementById('weatherDesc');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const visibility = document.getElementById('visibility');
const forecastList = document.getElementById('forecastList');

const weatherIcons = {
    '01d': 'fas fa-sun',
    '01n': 'fas fa-moon',
    '02d': 'fas fa-cloud-sun',
    '02n': 'fas fa-cloud-moon',
    '03d': 'fas fa-cloud',
    '03n': 'fas fa-cloud',
    '04d': 'fas fa-clouds',
    '04n': 'fas fa-clouds',
    '09d': 'fas fa-cloud-rain',
    '09n': 'fas fa-cloud-rain',
    '10d': 'fas fa-cloud-sun-rain',
    '10n': 'fas fa-cloud-moon-rain',
    '11d': 'fas fa-bolt',
    '11n': 'fas fa-bolt',
    '13d': 'fas fa-snowflake',
    '13n': 'fas fa-snowflake',
    '50d': 'fas fa-smog',
    '50n': 'fas fa-smog'
};

document.addEventListener('DOMContentLoaded', () => {
    getWeatherData('London');
    
    searchBtn.addEventListener('click', handleSearch);
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    
    setInterval(() => {
        if (cityName.textContent !== 'Loading...') {
            getWeatherData(cityName.textContent);
        }
    }, 5 * 60 * 1000);
});

function handleSearch() {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
        cityInput.value = '';
    }
}

function showLoading() {
    loadingSpinner.style.display = 'block';
    cityName.textContent = 'Loading...';
}

function hideLoading() {
    loadingSpinner.style.display = 'none';
}

function showError(message) {
    hideLoading();
    
    const existingError = document.querySelector('.error');
    if (existingError) {
        existingError.remove();
    }
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error';
    errorDiv.textContent = message;
    
    const mainContent = document.querySelector('.main-content');
    mainContent.insertBefore(errorDiv, mainContent.firstChild);
    
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.remove();
        }
    }, 5000);
}

async function getWeatherData(city) {
    showLoading();
    
    try {
        const currentWeatherUrl = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        const currentResponse = await fetch(currentWeatherUrl);
        
        if (!currentResponse.ok) {
            throw new Error('City not found. Please check the spelling and try again.');
        }
        
        const currentData = await currentResponse.json();
        
        const forecastUrl = `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        const forecastResponse = await fetch(forecastUrl);
        const forecastData = await forecastResponse.json();
        
        updateWeatherDisplay(currentData);
        updateForecastDisplay(forecastData);
        
        hideLoading();
        
    } catch (error) {
        console.error('Error fetching weather data:', error);
        showError(error.message);
    }
}

function updateWeatherDisplay(data) {
    const { name, main, weather, wind, visibility, sys } = data;
    
    cityName.textContent = name;
    dateTime.textContent = new Date().toLocaleString();
    
    temperature.textContent = Math.round(main.temp);
    
    const weatherInfo = weather[0];
    weatherDesc.textContent = weatherInfo.description;
    weatherIcon.className = weatherIcons[weatherInfo.icon] || 'fas fa-cloud';
    
    humidity.textContent = `${main.humidity}%`;
    windSpeed.textContent = `${Math.round(wind.speed * 3.6)} km/h`;
    pressure.textContent = `${main.pressure} hPa`;
    visibility.textContent = `${(visibility / 1000).toFixed(1)} km`;
}

function updateForecastDisplay(data) {
    const { list } = data;
    
    const dailyForecast = {};
    
    list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'short' });
        
        if (!dailyForecast[day]) {
            dailyForecast[day] = {
                temps: [],
                descriptions: [],
                icons: []
            };
        }
        
        dailyForecast[day].temps.push(item.main.temp);
        dailyForecast[day].descriptions.push(item.weather[0].description);
        dailyForecast[day].icons.push(item.weather[0].icon);
    });
    
    forecastList.innerHTML = '';
    
    Object.keys(dailyForecast).slice(0, 5).forEach(day => {
        const forecast = dailyForecast[day];
        const avgTemp = Math.round(forecast.temps.reduce((a, b) => a + b, 0) / forecast.temps.length);
        const mostFrequentIcon = getMostFrequent(forecast.icons);
        const mostFrequentDesc = getMostFrequent(forecast.descriptions);
        
        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        forecastItem.innerHTML = `
            <div class="forecast-date">${day}</div>
            <i class="forecast-icon ${weatherIcons[mostFrequentIcon] || 'fas fa-cloud'}"></i>
            <div class="forecast-temp">${avgTemp}°C</div>
            <div class="forecast-desc">${mostFrequentDesc}</div>
        `;
        
        forecastList.appendChild(forecastItem);
    });
}

function getMostFrequent(arr) {
    const counts = {};
    let maxCount = 0;
    let mostFrequent = arr[0];
    
    arr.forEach(item => {
        counts[item] = (counts[item] || 0) + 1;
        if (counts[item] > maxCount) {
            maxCount = counts[item];
            mostFrequent = item;
        }
    });
    
    return mostFrequent;
}

function getLocationWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                getWeatherByCoords(latitude, longitude);
            },
            (error) => {
                console.error('Geolocation error:', error);
                showError('Unable to get your location. Please search for a city manually.');
            }
        );
    } else {
        showError('Geolocation is not supported by your browser.');
    }
}

async function getWeatherByCoords(lat, lon) {
    showLoading();
    
    try {
        const currentWeatherUrl = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const currentResponse = await fetch(currentWeatherUrl);
        const currentData = await currentResponse.json();
        
        const forecastUrl = `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const forecastResponse = await fetch(forecastUrl);
        const forecastData = await forecastResponse.json();
        
        updateWeatherDisplay(currentData);
        updateForecastDisplay(forecastData);
        
        hideLoading();
        
    } catch (error) {
        console.error('Error fetching weather data:', error);
        showError('Error fetching weather data. Please try again.');
    }
}

function addLocationButton() {
    const locationBtn = document.createElement('button');
    locationBtn.innerHTML = '<i class="fas fa-location-arrow"></i>';
    locationBtn.className = 'location-btn';
    locationBtn.title = 'Use my location';
    locationBtn.addEventListener('click', getLocationWeather);
    
    const searchContainer = document.querySelector('.search-container');
    searchContainer.appendChild(locationBtn);
}

addLocationButton();

const style = document.createElement('style');
style.textContent = `
    .location-btn {
        padding: 12px 15px;
        background: linear-gradient(45deg, #4CAF50, #45a049);
        border: none;
        border-radius: 25px;
        color: white;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    }
    
    .location-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(0,0,0,0.2);
    }
`;
document.head.appendChild(style);
