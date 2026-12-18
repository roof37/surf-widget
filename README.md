# surf-widget

A minimalist iPhone lock screen widget for [Scriptable](https://scriptable.app) that shows current surf conditions at a random US surf spot.

```
[~] Steamer Lane ........ 4.2 ft
12s · NW swell ............ Good
8 mph offshore · Water 58°    CA
```

- ~200 spots along the US West and East coasts
- Wave height, swell period and direction, wind (offshore / onshore / cross-shore), water temperature, and a rough rating
- Data from [Open-Meteo](https://open-meteo.com) marine and forecast APIs (free, no API key)

Wave data is model-based, not a buoy or surf-cam reading. Treat it as an estimate.

## Install

1. Install Scriptable from the App Store.
2. Create a new script and paste in `surf-widget.js`.
3. Long-press the lock screen, tap Customize, add a Scriptable widget, and choose the script.

## Add a spot

Add a row to `SPOTS`: `[name, state, lat, lon, faces]`. `faces` is the compass bearing the beach looks out toward (270 = faces west). It is used to tell offshore wind from onshore.
