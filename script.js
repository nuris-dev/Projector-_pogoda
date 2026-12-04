// ---------- Элементы DOM ----------
const $ = (s) => document.querySelector(s);
const input = $("#cityInput"), btn = $("#searchBtn");
const loader = $("#loader"), result = $("#result"), errorBox = $("#error");
const historyBox = $("#history");

// Словарь: код погоды (WMO) → текст и эмодзи
const WEATHER = {
  0: ["Ясно", "☀️"], 1: ["Преимущественно ясно", "🌤️"], 2: ["Переменная облачность", "⛅"],
  3: ["Пасмурно", "☁️"], 45: ["Туман", "🌫️"], 48: ["Изморозь", "🌫️"],
  51: ["Лёгкая морось", "🌦️"], 53: ["Морось", "🌦️"], 55: ["Сильная морось", "🌧️"],
  61: ["Лёгкий дождь", "🌦️"], 63: ["Дождь", "🌧️"], 65: ["Ливень", "🌧️"],
  71: ["Лёгкий снег", "🌨️"], 73: ["Снегопад", "❄️"], 75: ["Сильный снег", "❄️"],
  80: ["Ливневый дождь", "🌧️"], 81: ["Сильный ливень", "🌧️"], 82: ["Очень сильный ливень", "⛈️"],
  95: ["Гроза", "⛈️"],
};
const weatherInfo = (code) => {
  const w = WEATHER[code];
  return w ? { text: w[0], emoji: w[1] } : { text: "Неизвестно", emoji: "❔" };
};

// ---------- История поиска (localStorage) ----------
function getHistory() {
  try { return JSON.parse(localStorage.getItem("cities")) || []; } catch { return []; }
}
function saveCity(name) {
  const list = [name, ...getHistory().filter((c) => c !== name)].slice(0, 5);
  try { localStorage.setItem("cities", JSON.stringify(list)); } catch {}
  renderHistory();
}
function renderHistory() {
  historyBox.innerHTML = "";
  getHistory().forEach((city) => {
    const b = document.createElement("button");
    b.className = "chip";
    b.textContent = city;
    b.addEventListener("click", () => { input.value = city; loadByCity(city); });
    historyBox.appendChild(b);
  });
}

// ---------- События ----------
btn.addEventListener("click", () => {
  const city = input.value.trim();
  if (!city) return showError("Введите название города");
  loadByCity(city);
});
input.addEventListener("keydown", (e) => { if (e.key === "Enter") btn.click(); });

// ---------- Загрузка данных (2 запроса к API) ----------
async function loadByCity(city) {
  try {
    toggleLoading(true);
    hideError();

    // 1) Геокодинг: город -> координаты
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ru&format=json`;
    const geoRes = await fetch(geoUrl);
    if (!geoRes.ok) throw new Error("Ошибка геокодинга");
    const place = (await geoRes.json())?.results?.[0];
    if (!place) throw new Error("Город не найден. Проверьте название.");

    // 2) Погода: текущая + 5 дней
    const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&wind_speed_unit=ms&forecast_days=5&timezone=auto`;
    const wRes = await fetch(wUrl);
    if (!wRes.ok) throw new Error("Не удалось получить погоду");
    const wData = await wRes.json();

    renderCurrent(place, wData.current, wData.timezone);
    renderForecast(wData.daily);
    saveCity(place.name);
  } catch (err) {
    const offline = err instanceof TypeError;
    showError(offline ? "Нет соединения с интернетом" : err.message || "Что-то пошло не так");
  } finally {
    toggleLoading(false);
  }
}

// ---------- Отрисовка ----------
function renderCurrent(place, cur, tz) {
  const wm = weatherInfo(cur?.weather_code);
  $("#cityName").textContent = place.name + (place.country ? ", " + place.country : "");
  $("#temperature").textContent = cur?.temperature_2m != null ? Math.round(cur.temperature_2m) + "°C" : "—";
  $("#feels").textContent = cur?.apparent_temperature != null ? Math.round(cur.apparent_temperature) + "°C" : "—";
  $("#weatherText").textContent = wm.text;
  $("#weatherEmoji").textContent = wm.emoji;
  $("#wind").textContent = cur?.wind_speed_10m ?? "—";
  $("#humidity").textContent = cur?.relative_humidity_2m ?? "—";
  $("#timezone").textContent = tz ?? "—";
  $("#updated").textContent = new Date().toLocaleString("ru-RU");
  result.classList.remove("hidden");
}

function renderForecast(daily) {
  const box = $("#forecast");
  box.innerHTML = "";
  if (!daily?.time?.length) return;

  daily.time.slice(0, 5).forEach((iso, i) => {
    const wm = weatherInfo(daily.weather_code?.[i]);
    const d = new Date(iso + "T00:00:00"); // без сдвига часового пояса
    const rain = daily.precipitation_probability_max?.[i];

    const row = document.createElement("div");
    row.className = "day";
    row.innerHTML = `
      <div>
        <div class="weekday">${i === 0 ? "Сегодня" : d.toLocaleDateString("ru-RU", { weekday: "long" })}</div>
        <div class="date">${d.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}</div>
      </div>
      <div class="emoji">${wm.emoji}</div>
      <div class="text">${wm.text}</div>
      <div class="rain">💧 ${rain ?? "—"}%</div>
      <div class="temps">${Math.round(daily.temperature_2m_max[i])}°<small>${Math.round(daily.temperature_2m_min[i])}°</small></div>`;
    box.appendChild(row);
  });
}

// ---------- Служебные функции ----------
function toggleLoading(v) {
  loader.classList.toggle("hidden", !v);
  if (v) result.classList.add("hidden");
}
function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("hidden");
}
function hideError() {
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}

// ---------- Старт ----------
renderHistory();
loadByCity(getHistory()[0] || "Bishkek");
