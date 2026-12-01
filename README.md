# US Road Trip

A painterly, poster-style mini-site for the ten-day Phoenix → Sedona → Grand Canyon → Page / Antelope Canyon → Bryce → Zion → Las Vegas road trip. A standalone project, separate from the traveler's personal website.

[Open the guide](https://edakturk14.github.io/thanksgiving-trip/). The repository and public URL keep their original name.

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
- The approved typography edition pairs regular serif headings with one sans-serif body face. A compact, aligned title/navigation header makes the route and tips links easy to find; it stacks cleanly on phones. No italic headings, decorative badges, chapter labels or duplicate actions.
- A compact shared type scale uses a 40px desktop title (32px on phones), 17px body text and 16px UI text. Section and stop headings remain subordinate to the title. The top has one visible title, a route summary and the optional day plan; the route section retains its screen-reader heading. Reduced top padding brings the paintings into view sooner without shrinking 44px interaction targets.
- The interactive map offers US and Southwest route views; the sage car follows the road as each stop arrives below. Seven uncropped 16:9 paintings reveal in route order.
- Every stop includes a short introduction, two suggested activities and official visitor information. Activities are suggestions; firsthand comments come from the traveler's own notes. The Zion stay-length comment is a personal preference, not a change to the suggested day allocation. Sources are linked beside the activities: Visit Phoenix, Visit Sedona, National Park Service, Navajo Nation Parks & Recreation and Visit Las Vegas. Horseshoe Bend's 1.5-mile round trip is documented by the National Park Service at https://www.nps.gov/glca/planyourvisit/horseshoe-bend.htm.
- Day allocation is a suggested ten-day itinerary, not a booking record.
- A native, optional day-by-day overview shows all seven stops and their allocations with arrow-marked chapter links, even without JavaScript. The arrows are decorative and excluded from accessible names. The map selector includes day labels too.
- On phones, the map starts as a compact current-stop selector for reading; Show map restores the artwork and car, and Hide map collapses it again. Anchor clearance tracks the actual map height, including long names and resizing. The full map remains the no-JS fallback.
- Official links use specific destination labels; the Antelope tour-operator and Zion shuttle links sit directly below the advice that needs them.
- Local responsive WebP stills at 640, 1280 and the source's native 1920 pixels. Stop paintings are lazy-loaded. Original footage is 1920×1080; no artificial upscaling.
- No film, playback controls or audio assets. The owner's parking, basic-toilet, cold-weather, shuttle, sunset, booking and Zion crowd/stay-length notes sit under the relevant stops; Bryce explicitly calls for a warm jacket.
- Six practical tips cover Antelope booking, the America the Beautiful pass, packing for hot and cold weather (and red dirt), cash, groceries/snacks and keeping reservations in one AI chat. On wide screens the expanded sidebar is keyboard-scrollable so no tips are trapped below the viewport; on smaller screens it follows the route in the page.
- Pass copy follows the [NPS pass guide](https://www.nps.gov/planyourvisit/passes.htm) and [eligibility FAQ](https://www.nps.gov/aboutus/nonresident-fees.htm): the annual pass costs $80 for U.S. citizens or residents and $250 for other international visitors and covers entrance at Grand Canyon, Bryce and Zion. The FAQ accepts proof of U.S. citizenship or residency, including for citizens living abroad. Antelope tours are separate; the [Navajo Nation operator directory](https://navajonationparks.org/guided-tour-operators/antelope-canyon-tour-operators/) confirms guided access only. Prices and eligibility are linked for checking before travel.
- No Copy itinerary, clipboard requests, PDF, print/export controls or film.
- The map offers US/route views and a stop selector; native stop/map links work without the animation. Reduced motion reveals everything and snaps the car between stops.
- Unique map labels, visible keyboard focus, 44px interaction targets and reduced-motion support.
- Self-hosted Cormorant Garamond Regular (Latin-subset WOFF2) and DM Sans Regular; SIL Open Font Licenses included. The seven original paintings and all personal trip notes are unchanged.
- No analytics, external scripts, runtime dependencies, credentials or service worker.

Paintings are reused from the traveler's approved road-trip animation. The home-screen icon is an original desert-and-road mark.

## Map data
Local 2017 US Census boundaries redistributed by us-atlas 3 (ISC license in assets/US-Atlas-LICENSE.txt). Alaska/Hawaii/territories are omitted from this contiguous-US locator. scripts/build_map.py uses Python's standard library to project the vendored TopoJSON to Albers and generate the SVG plus route coordinates; run it after changing map data. No map API key, tiles or third-party runtime requests.

The connecting road is a geographic route sketch, not driving navigation; each stop has a real Google Maps link.
