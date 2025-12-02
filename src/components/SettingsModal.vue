<template>
  <div v-if="isOpen" class="settings-modal" @click.self="handleClose">
    <div class="settings-modal__content">
      <div class="settings-modal__header">
        <h2 class="settings-modal__title">Settings</h2>
        <button 
          class="settings-modal__close"
          @click="handleClose"
          aria-label="Close settings"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
      
      <div class="settings-modal__body">
        <div class="settings-modal__cities">
          <div
            v-for="(city, index) in cities"
            :key="`${city.name}-${city.country}-${index}`"
            class="settings-modal__city-item"
            draggable="true"
            @dragstart="handleDragStart($event, index)"
            @dragover.prevent="handleDragOver"
            @drop="handleDrop($event, index)"
            @dragend="handleDragEnd"
          >
            <div class="settings-modal__drag-handle">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M4 6H12M4 8H12M4 10H12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </div>
            <span class="settings-modal__city-name">{{ city.name }}, {{ city.country }}</span>
            <button
              class="settings-modal__delete-btn"
              @click="handleDelete(index)"
              aria-label="Delete city"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
        </div>
        
        <div class="settings-modal__add">
          <label class="settings-modal__label">Add Location:</label>
          <div class="settings-modal__input-group">
            <input
              v-model="newCityInput"
              type="text"
              class="settings-modal__input"
              placeholder="New York"
              @keyup.enter="handleAdd"
            />
            <button
              class="settings-modal__add-btn"
              @click="handleAdd"
              aria-label="Add city"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 2L14 8L8 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { CityConfig } from '@/types';

const props = defineProps<{
  isOpen: boolean;
  cities: CityConfig[];
}>();

const emit = defineEmits<{
  'update:cities': [cities: CityConfig[]];
  'close': [];
}>();

const newCityInput = ref('');
const draggedIndex = ref(-1);

watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    newCityInput.value = '';
  }
});

function handleClose() {
  emit('close');
}

function handleAdd() {
  const input = newCityInput.value.trim();
  if (!input) return;
  
  const [cityName, countryCode = ''] = input.split(',').map(s => s.trim());
  
  if (cityName) {
    const newCity: CityConfig = {
      name: cityName,
      country: countryCode.toUpperCase()
    };
    
    emit('update:cities', [...props.cities, newCity]);
    newCityInput.value = '';
  }
}

function handleDelete(index: number) {
  const updatedCities = props.cities.filter((_, i) => i !== index);
  emit('update:cities', updatedCities);
}

function handleDragStart(event: DragEvent, index: number) {
  draggedIndex.value = index;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
  }
  if (event.target instanceof HTMLElement) {
    event.target.style.opacity = '0.5';
  }
}

function handleDragOver(event: DragEvent) {
  event.preventDefault();
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move';
  }
}

function handleDrop(event: DragEvent, dropIndex: number) {
  event.preventDefault();
  
  const fromIndex = Number(draggedIndex.value);
  if (fromIndex < 0 || fromIndex === dropIndex) return;
  
  const newCities = [...props.cities];
  const item = newCities[fromIndex];
  newCities.splice(fromIndex, 1);
  newCities.splice(dropIndex, 0, item);
  
  emit('update:cities', newCities);
}

function handleDragEnd(event: DragEvent) {
  if (event.target instanceof HTMLElement) {
    event.target.style.opacity = '1';
  }
  draggedIndex.value = -1;
}
</script>

<style scoped lang="scss">
.settings-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  
  &__content {
    background: #fff;
    border-radius: 8px;
    width: 90%;
    max-width: 500px;
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  }
  
  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    border-bottom: 1px solid #eee;
  }
  
  &__title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #333;
  }
  
  &__close {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    color: #666;
    display: flex;
    align-items: center;
    transition: color 0.2s;
    
    &:hover {
      color: #333;
    }
  }
  
  &__body {
    padding: 20px;
    overflow-y: auto;
  }
  
  &__cities {
    margin-bottom: 24px;
  }
  
  &__city-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border: 1px solid #eee;
    border-radius: 4px;
    margin-bottom: 8px;
    cursor: move;
    transition: background-color 0.2s, border-color 0.2s;
    
    &:hover {
      background-color: #f9f9f9;
      border-color: #ddd;
    }
    
    &[draggable="true"] {
      user-select: none;
    }
  }
  
  &__drag-handle {
    color: #999;
    cursor: grab;
    
    &:active {
      cursor: grabbing;
    }
  }
  
  &__city-name {
    flex: 1;
    font-size: 14px;
    color: #333;
  }
  
  &__delete-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    color: #999;
    display: flex;
    align-items: center;
    transition: color 0.2s;
    
    &:hover {
      color: #e74c3c;
    }
  }
  
  &__add {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  
  &__label {
    font-size: 14px;
    font-weight: 500;
    color: #333;
  }
  
  &__input-group {
    display: flex;
    gap: 8px;
  }
  
  &__input {
    flex: 1;
    padding: 10px 12px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
    
    &:focus {
      outline: none;
      border-color: #4a90e2;
    }
  }
  
  &__add-btn {
    background: #4a90e2;
    border: none;
    border-radius: 4px;
    padding: 10px 16px;
    cursor: pointer;
    color: #fff;
    display: flex;
    align-items: center;
    transition: background-color 0.2s;
    
    &:hover {
      background: #357abd;
    }
  }
}
</style>

