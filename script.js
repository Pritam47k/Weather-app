const weatherCard = document.getElementById('weather');
const tempEl = document.getElementById('temp');
const descEl = document.getElementById('desc');
const windEl = document.getElementById('wind');
const iconEl = document.getElementById('icon');
const errorDiv = document.getElementById('error');

function showError(msg) {
  errorDiv.textContent = msg;
}
function clearError() {
  errorDiv.textContent = '';
}

async function fetchWeather(lat, lon) {
  clearError();
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch weather');
    const data = await res.json();
    const cw = data.current_weather;
    if (!cw) throw new Error('No weather data available');

    tempEl.textContent = `${cw.temperature}°C`;
    windEl.textContent = `Wind: ${cw.windspeed} m/s`;
    descEl.textContent = weatherDescription(cw.weathercode);
    iconEl.src = getWeatherIcon(cw.weathercode);

    weatherCard.classList.remove('hidden');
    setTimeout(() => weatherCard.classList.add('show'), 50);
  } catch (e) {
    showError(e.message);
  }
}

async function lookupCity(city) {
  clearError();
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Geocoding failed');
    const data = await res.json();
    if (!data.results || data.results.length === 0) {
      throw new Error('City not found');
    }
    const { latitude, longitude } = data.results[0];
    fetchWeather(latitude, longitude);
  } catch (e) {
    showError(e.message);
  }
}

document.getElementById('lookup-btn').onclick = () => {
  const city = document.getElementById('city').value.trim();
  if (!city) return showError('Please enter a city name');
  lookupCity(city);
};

document.getElementById('loc-btn').onclick = () => {
  clearError();
  if (!navigator.geolocation) {
    return showError('Geolocation not available');
  }
  navigator.geolocation.getCurrentPosition(
    pos => fetchWeather(pos.coords.latitude, pos.coords.longitude),
    err => showError('Geolocation error: ' + err.message)
  );
};

// Map weather codes to descriptions
function weatherDescription(code) {
  const map = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    80: "Rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
  };
  return map[code] || "Unknown weather";
}

// Get icon URL based on weather code
function getWeatherIcon(code) {
  if ([0,1].includes(code)) return "https://img.icons8.com/fluency/96/sun.png";
  if (code === 2) return "https://img.icons8.com/fluency/96/partly-cloudy-day.png";
  if (code === 3) return "https://img.icons8.com/fluency/96/cloud.png";
  if ([61,63,65,80,81,82].includes(code)) return "https://img.icons8.com/fluency/96/rain.png";
  if ([71,73,75].includes(code)) return "https://img.icons8.com/fluency/96/snow.png";
  return "https://img.icons8.com/fluency/96/cloud.png";
}

