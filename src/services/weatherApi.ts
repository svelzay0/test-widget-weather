import type { OpenWeatherResponse, WeatherData } from '@/types';

const API_BASE_URL = 'https://api.openweathermap.org/data/2.5';

function getApiKey(): string {
  if (typeof window !== 'undefined' && (window as any).OPENWEATHER_API_KEY) {
    return (window as any).OPENWEATHER_API_KEY;
  }
  
  if (typeof process !== 'undefined' && process.env?.OPENWEATHER_API_KEY) {
    return process.env.OPENWEATHER_API_KEY;
  }
  
  return '';
}

function getWindDirection(deg: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 
                      'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(deg / 22.5) % 16;
  return directions[index];
}

function calculateDewPoint(temp: number, humidity: number): number {
  const a = 17.27;
  const b = 237.7;
  const alpha = ((a * temp) / (b + temp)) + Math.log(humidity / 100.0);
  return Math.round((b * alpha) / (a - alpha));
}

function getCloudDescription(clouds: number): string {
  if (clouds < 12.5) return 'Clear sky';
  if (clouds < 37.5) return 'Few clouds';
  if (clouds < 62.5) return 'Scattered clouds';
  if (clouds < 87.5) return 'Broken clouds';
  return 'Overcast clouds';
}

export async function getWeatherByCity(city: string, countryCode?: string): Promise<WeatherData> {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    throw new Error('API key is not configured. Please set OPENWEATHER_API_KEY in .env file.');
  }
  
  const query = countryCode ? `${city},${countryCode}` : city;
  const url = `${API_BASE_URL}/weather?q=${encodeURIComponent(query)}&appid=${apiKey}&units=metric`;

  const response = await fetch(url);
  
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`City "${city}" not found. Please check the city name.`);
    }
    if (response.status === 401) {
      throw new Error('Invalid API key. Please check your OpenWeather API key.');
    }
    throw new Error(`Failed to fetch weather data: ${response.statusText}`);
  }

  const data: OpenWeatherResponse = await response.json();
  return transformWeatherData(data);
}

export async function getWeatherByCoordinates(lat: number, lon: number): Promise<WeatherData> {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    throw new Error('API key is not configured. Please set OPENWEATHER_API_KEY in .env file.');
  }
  
  const url = `${API_BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch weather data: ${response.statusText}`);
  }

  const data: OpenWeatherResponse = await response.json();
  return transformWeatherData(data);
}

function transformWeatherData(data: OpenWeatherResponse): WeatherData {
  const { weather, main, wind, visibility, clouds, sys, name } = data;
  
  return {
    city: name,
    country: sys.country,
    temperature: Math.round(main.temp),
    feelsLike: Math.round(main.feels_like),
    description: weather[0].description,
    icon: weather[0].icon,
    windSpeed: wind.speed,
    windDirection: getWindDirection(wind.deg),
    windDeg: wind.deg,
    pressure: main.pressure,
    humidity: main.humidity,
    dewPoint: calculateDewPoint(main.temp, main.humidity),
    visibility: visibility ? Math.round(visibility / 1000 * 10) / 10 : 0,
    clouds: getCloudDescription(clouds.all)
  };
}

