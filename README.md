# Thanksgiving Trip

A painterly, poster-style mini-site for the ten-day Phoenix → Sedona → Grand Canyon → Page / Antelope Canyon → Bryce → Zion → Las Vegas road trip. A standalone project, separate from the traveler's personal website.

## Publish
GitHub Pages publishes the repository root from `main`. The `.nojekyll` file keeps the guide as plain static HTML, CSS, JavaScript and local assets. Merging changes into `main` updates the public site; no server, build step, analytics or visitor counter is needed.

GitHub Actions checks JavaScript syntax and the local development server on pull requests and `main`.

## Run
No dependencies or build step. Python 3 is the only runtime requirement:

```sh
python3 scripts/serve.py --port 3007
```

Any unused port works; the command above uses 3007. The server avoids serving private files or directory listings. All asset URLs are relative; the site also works under a static-host subpath.

## Check
```sh
python3 scripts/test_serve.py
node --check app.js
```

## Design and media
- Stripe Press-inspired editorial presentation: expressive serif titles, restrained labels and the original paintings. One compact title with section navigation leads straight into the guide, without a repeated wordmark strip or illustrated/book hero. No Stripe branding, proprietary fonts or artwork are used.
- The interactive map offers US and Southwest route views; the sage car follows the road as each stop arrives below. Seven uncropped 16:9 paintings reveal in route order.
- Every stop includes a short introduction, two suggested activities and official visitor information. Activities are suggestions; firsthand comments come from the traveler's own notes. The Zion stay-length comment is a personal preference, not a change to the suggested day allocation. Sources are linked beside the activities: Visit Phoenix, Visit Sedona, National Park Service, Navajo Nation Parks & Recreation and Visit Las Vegas. Horseshoe Bend's 1.5-mile round trip is documented by the National Park Service at https://www.nps.gov/glca/planyourvisit/horseshoe-bend.htm.
- Day allocation is a suggested ten-day itinerary, not a booking record.
- A native, optional day-by-day overview shows all seven stops and their allocations with direct chapter links, even without JavaScript. The map selector includes day labels too.
- On phones, Hide map switches to a compact current-stop selector for reading; Show map restores the artwork and car. Anchor clearance tracks the actual map height, including long names, landscape and resizing. The full map remains the no-JS fallback.
- Official links use specific destination labels; the Antelope tour-operator and Zion shuttle links sit directly below the advice that needs them.
- Local responsive WebP stills at 640, 1280 and the source's native 1920 pixels. Stop paintings are lazy-loaded. Original footage is 1920×1080; no artificial upscaling.
- No film, playback controls or audio assets. The owner's parking, basic-toilet, cold-weather, shuttle, sunset, booking and Zion crowd/stay-length notes sit under the relevant stops. Four general tips cover cash, red dirt, groceries/snacks and keeping reservations in one AI chat.
- Copy itinerary builds plain text with all seven map links, stop descriptions, activities, official visitor links and four tips. It does not share the authenticated preview URL. If clipboard permission is unavailable, a selected text field supports manual copying.
- No PDF, print/export controls or film. The owner's four tips sit beside the route on wide screens and below it on phones.
- The map offers US/route views and a stop selector; native stop/map links work without the animation. Reduced motion reveals everything and snaps the car between stops.
- Unique map labels, visible keyboard focus, 44px interaction targets and reduced-motion support.
- Self-hosted Cormorant Garamond Regular/Italic (Latin-subset WOFF2) and DM Sans Regular; SIL Open Font Licenses included. The display font is an open-source alternative, not Stripe Press's proprietary Cardinal Fruit.
- No analytics, external scripts, runtime dependencies, credentials or service worker.

Paintings are reused from the traveler's approved road-trip animation. The home-screen icon is an original desert-and-road mark.
The small car emoji uses unmodified Noto Emoji artwork by Google, from https://github.com/googlefonts/noto-emoji/tree/v2.042 (Apache 2.0; see `assets/noto-emoji-LICENSE.txt`). It is served locally as SVG so it works without installed emoji fonts.

## Map data
Local 2017 US Census boundaries redistributed by us-atlas 3 (ISC license in assets/US-Atlas-LICENSE.txt). Alaska/Hawaii/territories are omitted from this contiguous-US locator. scripts/build_map.py uses Python's standard library to project the vendored TopoJSON to Albers and generate the SVG plus route coordinates; run it after changing map data. No map API key, tiles or third-party runtime requests.

The connecting road is a geographic route sketch, not driving navigation; each stop has a real Google Maps link.
