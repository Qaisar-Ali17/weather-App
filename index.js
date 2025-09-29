const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const tempEl = document.getElementById('temp');
const locationEl = document.getElementById('location');
const descriptionEl = document.getElementById('description');
const detailsEl = document.getElementById('details');
const forecastEl = document.getElementById('forecast');
const apiStatus = document.getElementById('apiStatus');
const errorMsg = document.getElementById('errorMsg');
const themeSwitch = document.getElementById('themeSwitch');
const appRoot = document.documentElement;

const mock = {
    city: 'Lahore',
    country: 'PK',
    current: { temp: 31, desc: 'Haze', humidity: 55, wind: 3.6, icon: 'sunny' },
    forecast: [
        { day: 'Mon', min: 29, max: 33, icon: 'sunny' },
        { day: 'Tue', min: 28, max: 32, icon: 'cloud' },
        { day: 'Wed', min: 27, max: 31, icon: 'rain' },
        { day: 'Thu', min: 26, max: 30, icon: 'cloud' },
        { day: 'Fri', min: 25, max: 29, icon: 'storm' },
    ]
};

function loadTheme() {
    const theme = localStorage.getItem('wc_theme') || 'light';
    if (theme === 'dark') {
        appRoot.setAttribute('data-theme', 'dark');
        themeSwitch.checked = true;
    } else {
        appRoot.removeAttribute('data-theme');
        themeSwitch.checked = false;
    }
}
themeSwitch.addEventListener('change', () => {
    if (themeSwitch.checked) { appRoot.setAttribute('data-theme', 'dark'); localStorage.setItem('wc_theme', 'dark') }
    else { appRoot.removeAttribute('data-theme'); localStorage.setItem('wc_theme', 'light') }
});
loadTheme();

function showError(msg) { errorMsg.textContent = msg; setTimeout(() => errorMsg.textContent = '', 5000); }
function setIcon(iconName) {
    const group = document.getElementById('iconGroup');
    if (!group) return;
    if (iconName.includes('rain')) {
        group.innerHTML = `<g><ellipse cx="32" cy="34" rx="20" ry="12" fill="#9dd3ff" />
                                <g>
                                    <line x1="24" y1="44" x2="24" y2="54" stroke="#60a5fa" stroke-width="3" stroke-linecap="round">
                                        <animate attributeName="y1" values="44;54;44" dur="1s" repeatCount="indefinite" />
                                        <animate attributeName="y2" values="54;44;54" dur="1s" repeatCount="indefinite" />
                                    </line>
                                    <line x1="32" y1="44" x2="32" y2="54" stroke="#60a5fa" stroke-width="3" stroke-linecap="round">
                                        <animate attributeName="y1" values="44;54;44" dur="1.2s" repeatCount="indefinite" />
                                        <animate attributeName="y2" values="54;44;54" dur="1.2s" repeatCount="indefinite" />
                                    </line>
                                    <line x1="40" y1="44" x2="40" y2="54" stroke="#60a5fa" stroke-width="3" stroke-linecap="round">
                                        <animate attributeName="y1" values="44;54;44" dur="1.4s" repeatCount="indefinite" />
                                        <animate attributeName="y2" values="54;44;54" dur="1.4s" repeatCount="indefinite" />
                                    </line>
                                </g>
                                </g>`;
    } else if (iconName.includes('cloud')) {
        group.innerHTML = `<g><ellipse cx="32" cy="34" rx="20" ry="12" fill="#e6eefc" />
                                <animateTransform attributeName="transform" type="translate" values="0 0; 4 0; 0 0" dur="2s" repeatCount="indefinite" />
                                </g>`;
    } else if (iconName.includes('storm')) {
        group.innerHTML = `<g><ellipse cx="32" cy="30" rx="18" ry="10" fill="#cbd5e1" />
                                <polyline points="28,34 34,34 30,44" fill="#f59e0b" stroke="#f59e0b" stroke-width="3">
                                    <animate attributeName="points" values="28,34 34,34 30,44;28,38 34,38 30,48;28,34 34,34 30,44" dur="1s" repeatCount="indefinite" />
                                </polyline>
                                </g>`;
    } else if (iconName.includes('moon')) {
        group.innerHTML = `<g>
                                    <circle cx="32" cy="20" r="10" fill="#fbbf24" opacity="0.2" />
                                    <path d="M32 10 a10 10 0 1 0 0 20 a8 8 0 1 1 0-16" fill="#a3bffa" />
                                    <animateTransform attributeName="transform" type="rotate" from="0 32 20" to="360 32 20" dur="12s" repeatCount="indefinite" />
                                </g>`;
    } else if (iconName.includes('fog')) {
        group.innerHTML = `<g>
                                    <ellipse cx="32" cy="34" rx="20" ry="12" fill="#cbd5e1" />
                                    <rect x="16" y="44" width="32" height="6" rx="3" fill="#e6eefc">
                                        <animate attributeName="x" values="16;24;16" dur="2s" repeatCount="indefinite" />
                                    </rect>
                                    <rect x="20" y="52" width="24" height="4" rx="2" fill="#e6eefc" opacity="0.7">
                                        <animate attributeName="x" values="20;28;20" dur="2s" repeatCount="indefinite" />
                                    </rect>
                                </g>`;
    } else {
        group.innerHTML = `<circle cx="32" cy="20" r="10" fill="#fbbf24" class="sun" />`;
    }

    const sun = group.querySelector('.sun');
    if (sun) sun.classList.add('sun');
}

function renderCurrent(data) {
    tempEl.textContent = (data.temp?.toString() ?? '--') + '°C';
    locationEl.textContent = `${data.city ?? '—'}, ${data.country ?? ''}`;
    descriptionEl.textContent = data.desc ?? '';
    detailsEl.textContent = `Humidity: ${data.humidity ?? '—'}% | Wind: ${data.wind ?? '—'} m/s`;
    setIcon((data.icon || 'sunny').toLowerCase());
}

function renderForecast(list) {
    forecastEl.innerHTML = '';
    list.forEach(day => {
        const div = document.createElement('div'); div.className = 'day';
        let iconSVG = '';
        if (day.icon.includes('rain')) {
            iconSVG = '<svg width="32" height="20"><ellipse cx="16" cy="14" rx="14" ry="6" fill="#9dd3ff" /></svg>';
        } else if (day.icon.includes('cloud')) {
            iconSVG = '<svg width="32" height="20"><ellipse cx="16" cy="14" rx="14" ry="6" fill="#e6eefc" /></svg>';
        } else if (day.icon.includes('storm')) {
            iconSVG = '<svg width="32" height="20"><ellipse cx="16" cy="10" rx="12" ry="6" fill="#cbd5e1" /><polyline points="12,14 20,14 16,20" fill="#f59e0b" /></svg>';
        } else {
            iconSVG = '<svg width="24" height="24"><circle cx="12" cy="12" r="8" fill="#fbbf24" /></svg>';
        }
        div.innerHTML = `<small>${day.day}</small><div style="font-weight:700">${day.max}° / ${day.min}°</div><div style="margin-top:8px; font-size:12px; color:var(--muted)">${iconSVG}</div>`;
        forecastEl.appendChild(div);
    })
}

async function fetchWeather(city) {
    errorMsg.textContent = '';
    apiStatus.textContent = 'Fetching live data...';
    try {

        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
        if (!geoRes.ok) throw new Error('City not found');
        const geoJson = await geoRes.json();
        if (!geoJson.results || !geoJson.results.length) throw new Error('City not found');
        const { latitude: lat, longitude: lon, name, country } = geoJson.results[0];

        const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`);
        if (!weatherRes.ok) throw new Error('Weather not found');
        const weatherJson = await weatherRes.json();
        if (!weatherJson.current_weather || !weatherJson.daily) throw new Error('No weather data found');

        const current = {
            temp: Math.round(weatherJson.current_weather.temperature),
            desc: getWeatherDesc(weatherJson.current_weather.weathercode),
            humidity: '--',
            wind: weatherJson.current_weather.windspeed,
            icon: getWeatherIcon(weatherJson.current_weather.weathercode),
            city: name,
            country: country || ''
        };

        const forecastArr = [];
        for (let i = 0; i < 5; i++) {
            const d = new Date(weatherJson.daily.time[i]);
            forecastArr.push({
                day: d.toLocaleDateString(undefined, { weekday: 'short' }),
                min: Math.round(weatherJson.daily.temperature_2m_min[i]),
                max: Math.round(weatherJson.daily.temperature_2m_max[i]),
                icon: getWeatherIcon(weatherJson.daily.weathercode[i])
            });
        }

        apiStatus.textContent = 'Live global data (Open-Meteo)';
        renderCurrent(current);
        renderForecast(forecastArr);
    } catch (err) {
        apiStatus.textContent = 'Failed to fetch live data — showing mock data';
        showError(err.message || 'Fetch error');
        renderCurrent({ ...mock.current, city: city, country: '' });
        renderForecast(mock.forecast);
    }
}
function getWeatherIcon(code) {
    if ([0].includes(code)) return 'sunny';
    if ([1, 2, 3].includes(code)) return 'cloud';
    if ([45, 48].includes(code)) return 'cloud';
    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'rain';
    if ([71, 73, 75, 77, 85, 86].includes(code)) return 'cloud';
    if ([95, 96, 99].includes(code)) return 'storm';
    return 'cloud';
}
function getWeatherDesc(code) {
    const map = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Fog',
        48: 'Depositing rime fog',
        51: 'Light drizzle',
        53: 'Moderate drizzle',
        55: 'Dense drizzle',
        56: 'Light freezing drizzle',
        57: 'Dense freezing drizzle',
        61: 'Slight rain',
        63: 'Moderate rain',
        65: 'Heavy rain',
        66: 'Light freezing rain',
        67: 'Heavy freezing rain',
        71: 'Slight snow fall',
        73: 'Moderate snow fall',
        75: 'Heavy snow fall',
        77: 'Snow grains',
        80: 'Slight rain showers',
        81: 'Moderate rain showers',
        82: 'Violent rain showers',
        85: 'Slight snow showers',
        86: 'Heavy snow showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with slight hail',
        99: 'Thunderstorm with heavy hail'
    };
    return map[code] || 'Unknown';
}

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (!city) { showError('Please enter a city'); return; }
    fetchWeather(city);
});
document.getElementById('searchForm').addEventListener('submit', (e) => {
    e.preventDefault(); searchBtn.click();
});

(function () {
    renderCurrent({ ...mock.current, city: mock.city, country: mock.country });
    renderForecast(mock.forecast);
})();