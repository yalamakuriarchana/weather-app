// Get HTML elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const message = document.getElementById("message");

const cityName = document.getElementById("cityName");
const locationText = document.getElementById("location");

const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const feelsLike = document.getElementById("feelsLike");

const weatherIcon = document.getElementById("weatherIcon");
const weatherDescription =
    document.getElementById("weatherDescription");


// When Search button is clicked
searchBtn.addEventListener("click", function () {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name.";
        return;
    }

    getWeather(city);
});


// Allow Enter key
cityInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {

        const city = cityInput.value.trim();

        if (city === "") {
            message.textContent = "Please enter a city name.";
            return;
        }

        getWeather(city);
    }
});


// Main weather function
async function getWeather(city) {

    try {

        // Show loading message
        message.textContent = "Loading weather...";

        // Step 1:
        // Convert city name into latitude and longitude

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find location.");
        }

        const geoData = await geoResponse.json();

        // Check whether city exists
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error(
                "City not found. Please try another city."
            );
        }

        // Get first matching location
        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        const name = location.name;
        const country = location.country;
        const admin1 = location.admin1 || "";


        // Step 2:
        // Get weather using latitude and longitude

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&temperature_unit=celsius&wind_speed_unit=kmh`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error(
                "Unable to fetch weather data."
            );
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;


        // Step 3:
        // Display weather information

        cityName.textContent = name;

        locationText.textContent =
            `${admin1 ? admin1 + ", " : ""}${country}`;

        temperature.textContent =
            Math.round(current.temperature_2m);

        humidity.textContent =
            `${current.relative_humidity_2m}%`;

        windSpeed.textContent =
            `${Math.round(current.wind_speed_10m)} km/h`;

        feelsLike.textContent =
            `${Math.round(current.apparent_temperature)}°C`;


        // Step 4:
        // Convert weather code into description and icon

        const weatherInfo =
            getWeatherInfo(current.weather_code);

        weatherIcon.textContent =
            weatherInfo.icon;

        weatherDescription.textContent =
            weatherInfo.description;


        // Clear error/loading message
        message.textContent = "";

    }

    catch (error) {

        console.error(error);

        message.textContent =
            error.message;

    }
}


// Convert WMO weather code
// into icon and description

function getWeatherInfo(code) {

    if (code === 0) {
        return {
            icon: "☀️",
            description: "Clear sky"
        };
    }

    if (code === 1) {
        return {
            icon: "🌤️",
            description: "Mainly clear"
        };
    }

    if (code === 2) {
        return {
            icon: "⛅",
            description: "Partly cloudy"
        };
    }

    if (code === 3) {
        return {
            icon: "☁️",
            description: "Overcast"
        };
    }

    if (
        code === 45 ||
        code === 48
    ) {
        return {
            icon: "🌫️",
            description: "Fog"
        };
    }

    if (
        code >= 51 &&
        code <= 57
    ) {
        return {
            icon: "🌦️",
            description: "Drizzle"
        };
    }

    if (
        code >= 61 &&
        code <= 67
    ) {
        return {
            icon: "🌧️",
            description: "Rain"
        };
    }

    if (
        code >= 71 &&
        code <= 77
    ) {
        return {
            icon: "❄️",
            description: "Snow"
        };
    }

    if (
        code >= 80 &&
        code <= 82
    ) {
        return {
            icon: "🌦️",
            description: "Rain showers"
        };
    }

    if (
        code === 85 ||
        code === 86
    ) {
        return {
            icon: "🌨️",
            description: "Snow showers"
        };
    }

    if (
        code >= 95
    ) {
        return {
            icon: "⛈️",
            description: "Thunderstorm"
        };
    }

    return {
        icon: "🌤️",
        description: "Unknown weather"
    };
}