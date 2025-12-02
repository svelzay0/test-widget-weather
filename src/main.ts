import { createApp } from 'vue';
import WeatherWidget from './components/WeatherWidget.vue';
import './styles/main.scss';

class WeatherWidgetElement extends HTMLElement {
  private app: ReturnType<typeof createApp> | null = null;

  connectedCallback() {
    this.app = createApp(WeatherWidget);
    this.app.mount(this);
  }

  disconnectedCallback() {
    if (this.app) {
      this.app.unmount();
      this.app = null;
    }
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('weather-widget')) {
  customElements.define('weather-widget', WeatherWidgetElement);
}

export default WeatherWidget;

