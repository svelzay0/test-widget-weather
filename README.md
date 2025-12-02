# Weather Widget

Embeddable weather widget built with Vue.js, TypeScript, and Webpack.

## Features

- Display weather for multiple cities
- Add/remove cities
- Reorder cities via drag-and-drop
- Auto-detect user location on first load
- Save configuration to localStorage
- Responsive design

## Setup

1. Install dependencies:
```bash
npm install
```

2. Get your OpenWeather API key:
   - Register at [OpenWeather](https://openweathermap.org/api)
   - Get your free API key (it takes 10-20 minutes to activate)

3. Create `.env` file in the root directory with your API key:
```bash
echo "OPENWEATHER_API_KEY=your_actual_key_here" > .env
```

Or manually create `.env`:
```
OPENWEATHER_API_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
```

⚠️ **Important:** 
- The API key must be set in `.env` before running the app
- Never commit `.env` to version control (already in .gitignore)
- The key is injected at build time for security

## Development

Run development server:
```bash
npm run serve
```

Build for production:
```bash
npm run build
```

The built file will be in `dist/weather-widget.js`.

## Usage

Add the widget to your HTML page:

```html
<weather-widget></weather-widget>
<script type="text/javascript" src="path/to/weather-widget.js"></script>
```

### Setting API Key

You can set the API key in two ways:

1. **Build-time** (recommended): Set `OPENWEATHER_API_KEY` in `.env` file before building
2. **Runtime**: Set `window.OPENWEATHER_API_KEY` before loading the script:
```html
<script>
  window.OPENWEATHER_API_KEY = 'your_api_key_here';
</script>
<script type="text/javascript" src="weather-widget.js"></script>
```

## Technologies

- Vue.js 3
- TypeScript
- SCSS
- Webpack
- Babel
- OpenWeather API

## Browser Support

Modern browsers with support for:
- Custom Elements
- ES6+
- Geolocation API
- LocalStorage

