# PAX SILICA PH

A 3D concept of the chip campus proposed for New Clark City, Tarlac, Philippines, that you can run in the browser. How much water and power would it take, and where would it come from?

Open it: https://polyphase123.github.io/PAX_SILICA_PH/

* Campus in 3D: wafer fab, packaging plants, data hall, water plant, wells, dug rain pond, solar farm, battery, gas plant, small reactors, homes.
* Look inside: wafer fab, packaging plant, data hall, one NVIDIA GB300 NVL72 class rack with an open tray, water plant, control room with live screens, gas plant, battery container, and the wells under the ground.
* Water: need of each plant, reuse, own wells against what the rain refills, and a pond followed day by day through the year.
* Power: rooftop solar, solar farm, panels on the pond, battery, gas, small reactors and grid, hour by hour for each month.
* Map of the data centers in the Philippines, with a simplified model of the outside of each. The app says which ones follow public photos and which are only a typical building.
* The debate: what supporters and critics say, with podcasts and videos.

## What is real and what is assumed

Published: place, area, water and power of the whole zone as given by BCDA, rain, water and power of a real fab, power and cooling of the racks. Every source is linked in the app.

Assumed: the site plan, the number and size of the buildings, the wells and the pond. **No official map of the site is public and nothing is signed as of 31 December 2026. BCDA says there will be no data center on the site and that it will not use groundwater.** The data hall and the wells are additions to show what they would mean.

Positions on the data center map are at street or town level. The models are simplified drawings with estimated sizes. No Google imagery is used.

This is an independent concept. BCDA, the US government, NVIDIA and the data center companies did not make, check or approve it. Names belong to their owners. Do not use it to design anything real.

## Run it

A static site with no build step. Serve the folder, for example `python3 -m http.server`, and open `index.html`. `node tests/model.js` tests the calculation. `tests/ui.py` presses every button on every page (needs Python and Playwright).

## Credits

Developed by Engr. Franz Xyrlo Tobias, PEE. Coastline: Natural Earth, public domain. 3D engine: three.js (MIT). Typeface: IBM Plex (OFL).
