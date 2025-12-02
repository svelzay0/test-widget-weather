<template>
  <div class="weather-widget">
    <div v-if="loading && !weatherData.length" class="weather-widget__loading">
      Loading weather data...
    </div>
    
    <div v-if="error && !weatherData.length" class="weather-widget__error">
      {{ error }}
      <button @click="openSettings" class="weather-widget__settings-button">
        ⚙️ Open Settings
      </button>
    </div>
    
    <div v-if="weatherData.length" class="weather-widget__cards">
      <WeatherCard
        v-for="(weather, index) in weatherData"
        :key="`${weather.city}-${weather.country}-${index}`"
        :weather="weather"
        @open-settings="openSettings"
      />
    </div>
    
    <SettingsModal
      :is-open="isSettingsOpen"
      :cities="cities"
      @update:cities="handleCitiesUpdate"
      @close="closeSettings"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import WeatherCard from './WeatherCard.vue';
import SettingsModal from './SettingsModal.vue';
import { getWeatherByCity, getWeatherByCoordinates } from '@/services/weatherApi';
import { getLocationCoordinates } from '@/services/geolocation';
import { getCities, saveCities } from '@/utils/storage';
import type { WeatherData, CityConfig } from '@/types';

const weatherData = ref<WeatherData[]>([]);
const cities = ref<CityConfig[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const isSettingsOpen = ref(false);

onMounted(async () => {
  const savedCities = getCities();
  
  if (savedCities.length) {
    cities.value = savedCities;
    await loadWeatherForCities(savedCities);
  } else {
    try {
      const coords = await getLocationCoordinates();
      const weather = await getWeatherByCoordinates(coords.lat, coords.lon);
      weatherData.value = [weather];
      cities.value = [{ name: weather.city, country: weather.country }];
      saveCities(cities.value);
    } catch (err) {
      const defaultCity = { name: 'Budapest', country: 'HU' };
      cities.value = [defaultCity];
      await loadWeatherForCities([defaultCity]);
    }
  }
});

watch(cities, async (newCities) => {
  if (newCities.length) {
    await loadWeatherForCities(newCities);
  } else {
    weatherData.value = [];
  }
}, { deep: true });

async function loadWeatherForCities(cityList: CityConfig[]) {
  loading.value = true;
  error.value = null;
  
  try {
    const weatherPromises = cityList.map(city => 
      getWeatherByCity(city.name, city.country || undefined)
        .catch(err => {
          console.error(`Error loading weather for ${city.name}:`, err);
          return null;
        })
    );
    
    const results = await Promise.all(weatherPromises);
    weatherData.value = results.filter((w): w is WeatherData => w !== null);
    
    if (weatherData.value.length === 0 && cityList.length > 0) {
      error.value = 'Failed to load weather data. Please check your API key and city names.';
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load weather data';
  } finally {
    loading.value = false;
  }
}

function openSettings() {
  isSettingsOpen.value = true;
}

function closeSettings() {
  isSettingsOpen.value = false;
}

function handleCitiesUpdate(updatedCities: CityConfig[]) {
  cities.value = updatedCities;
  saveCities(updatedCities);
}
</script>

<style scoped lang="scss">
.weather-widget {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  
  &__cards {
    display: flex;
    flex-direction: column;
    gap: 0;
  }
  
  &__loading,
  &__error {
    padding: 20px;
    text-align: center;
    color: #666;
  }
  
  &__error {
    color: #e74c3c;
  }
  
  &__settings-button {
    margin-top: 15px;
    padding: 10px 20px;
    background: #3498db;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    transition: background 0.2s;
    
    &:hover {
      background: #2980b9;
    }
  }
}
</style>

