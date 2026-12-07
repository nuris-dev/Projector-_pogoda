# Weather app with API integration

A small weather website. Enter a city and get the current weather and a 5-day forecast.
Final project (API topic) — **Adylov Nurislam, group SCA25A**.

- **Live website:** https://nuris-dev.github.io/Projector-_pogoda/
- **Source code:** https://github.com/nuris-dev/Projector-_pogoda
- **Design (Figma):** see the QR code / link in the presentation

## Features
- City search with the Open-Meteo **Geocoding API** (city name → latitude / longitude)
- Current weather: temperature, "feels like", wind (m/s), humidity, time zone
- **5-day forecast** as a list: weekday, date, icon, max / min temperature, chance of rain
- Last 5 searched cities are saved (localStorage) as quick buttons
- Error handling: empty input, city not found, no internet connection
- Loading indicator while data is being fetched
- Responsive layout (desktop and mobile): two columns on desktop, stacked on phones

## API
[Open-Meteo](https://open-meteo.com/) is free and needs **no API key**.

| Step | Endpoint | Purpose |
|------|----------|---------|
| 1 | `https://geocoding-api.open-meteo.com/v1/search` | City name → coordinates |
| 2 | `https://api.open-meteo.com/v1/forecast` | Current weather + 5-day forecast (JSON) |

Flow: `city name → Geocoding API → lat/lon → Forecast API → JSON → page`

## Technologies
HTML5, CSS3 (Grid, Flexbox, media queries), JavaScript ES6+ (fetch, async/await, DOM, localStorage), Git / GitHub, GitHub Pages.

## Project structure
```
index.html   page markup
style.css    design and layout (colors: #12263F, #1D3A5F, #F4A62A, #EAF1F8, #FFFFFF)
script.js    API requests and rendering
README.md    documentation
```

## Installation and launch
1. Clone the repository:
   ```
   git clone https://github.com/nuris-dev/Projector-_pogoda.git
   cd Projector-_pogoda
   ```
2. Open `index.html` in any modern browser (double click).
   Optional local server: `npx serve` or the *Live Server* extension in VS Code.
3. Type a city (for example `Bishkek`) and press **Найти** or Enter.

An internet connection is required (data comes from the API). No installation of packages and no API key are needed.

## Deployment (GitHub Pages)
Repository → **Settings → Pages → Branch: main / root → Save**. The site is then available at the live link above.

## How it works (short)
1. `loadByCity(city)` sends the city to the Geocoding API and takes the first result.
2. The coordinates are sent to the Forecast API (`current` + `daily`, `forecast_days=5`).
3. `renderCurrent()` and `renderForecast()` write the data into the page; WMO weather codes are converted to text and emoji.
4. Errors are caught with `try / catch / finally` and shown to the user.

## Author
Adylov Nurislam, SCA25A — Ala-Too International University, IT & Business College.
