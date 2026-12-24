// Rain and storm fronts that tint fog and change travel feel.

export function createWeather() {
  return { kind: 'clear', t: 0 };
}

export function updateWeather(weather, dt, timeOfDay) {
  weather.t += dt;
  const wave = Math.sin(weather.t * 0.03 + timeOfDay * 4);
  if (wave > 0.72) weather.kind = 'storm';
  else if (wave > 0.38) weather.kind = 'rain';
  else weather.kind = 'clear';
  return weather.kind;
}
