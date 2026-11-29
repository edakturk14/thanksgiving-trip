const copyButton = document.querySelector('#copy-itinerary');
const status = document.querySelector('#share-status');
const fallback = document.querySelector('#copy-fallback');
const itineraryText = document.querySelector('#itinerary-text');

document.querySelector('.guide-actions').hidden = false;

// Build the share text from the visible guide, so maps and tips stay in sync.
function itinerary() {
  const stops = Array.from(document.querySelectorAll('.stop-poster'), stop => {
    const heading = stop.querySelector('h3');
    const day = heading.querySelector('span').textContent;
    const place = heading.firstChild.textContent.trim();
    const summary = stop.querySelector('.stop-summary').textContent;
    const activities = Array.from(stop.querySelectorAll('.stop-activities li'), item => `- ${item.textContent}`).join('\n');
    return `${day} · ${place}\n${stop.querySelector('a').href}\n${summary}\n${activities}\nVisitor info: ${stop.querySelector('.visitor-info').href}`;
  });
  const tips = Array.from(document.querySelectorAll('.tips-list li'), tip =>
    `${tip.querySelector('h3').textContent}: ${tip.querySelector('p').textContent}`);
  return `THANKSGIVING TRIP\nPhoenix to Las Vegas · 10 days\n\n${stops.join('\n\n')}\n\nTIPS & TRICKS\n${tips.join('\n\n')}`;
}

copyButton.addEventListener('click', async () => {
  const text = itinerary();
  try {
    await navigator.clipboard.writeText(text);
    fallback.hidden = true;
    status.textContent = 'Copied. Paste it into a message to your friends.';
  } catch {
    // Clipboard permissions vary by browser and preview host. Manual copy works too.
    itineraryText.value = text;
    fallback.hidden = false;
    itineraryText.focus();
    itineraryText.select();
    status.textContent = 'Select and copy the itinerary below.';
  }
});


const stories = Array.from(document.querySelectorAll('.stop-poster'));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const narrowMap = window.matchMedia('(max-width: 700px)');
const jump = document.querySelector('#jump-stop');
const zoom = document.querySelector('#map-zoom');
const map = document.querySelector('#route-map');
const road = document.querySelector('#route-traveled');
const car = document.querySelector('#route-car');
const mapCard = document.querySelector('.map-card');
const readingButton = document.querySelector('#map-reading');
let fullUS = false;
// Let phone readers enjoy the paintings; the full map stays one tap away.
let readingMode = true;

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        reveal.unobserve(entry.target);
      }
    });
  }, {threshold: .06, rootMargin: '0px 0px -4% 0px'});
  stories.forEach(story => reveal.observe(story));
  document.documentElement.classList.add('motion-ready');
}

fetch('assets/route-map.json').then(response => {
  if (!response.ok) throw new Error('Map coordinates unavailable');
  return response.json();
}).then(route => {
  const length = road.getTotalLength();
  const pins = Array.from(document.querySelectorAll('[data-pin]'));
  let frame = 0;
  let selected = -1;

  road.style.strokeDasharray = String(length);
  zoom.hidden = false;
  readingButton.hidden = false;
  document.querySelector('.map-jump').hidden = false;

  function syncMapOffset() {
    const offset = narrowMap.matches ? Math.ceil(mapCard.getBoundingClientRect().height) + 16 : 32;
    document.documentElement.style.setProperty('--map-offset', `${offset}px`);
  }

  function setReadingView() {
    const compact = narrowMap.matches && readingMode;
    mapCard.classList.toggle('is-reading', compact);
    readingButton.setAttribute('aria-expanded', String(!compact));
    readingButton.textContent = compact ? 'Show map' : 'Hide map';
    syncMapOffset();
  }

  function setView() {
    map.setAttribute('viewBox', fullUS ? '0 0 1000 620' : narrowMap.matches ? '160 285 118 132' : route.viewBox);
    map.classList.toggle('us-view', fullUS);
    zoom.setAttribute('aria-pressed', String(fullUS));
    zoom.innerHTML = fullUS ? 'Route view <span aria-hidden="true">↙</span>' : 'US view <span aria-hidden="true">↗</span>';
    setReadingView();
  }

  function paint() {
    frame = 0;
    const covered = narrowMap.matches
      ? Math.max(0, Math.min(window.innerHeight, mapCard.getBoundingClientRect().bottom)) : 0;
    const readingHeight = window.innerHeight - covered;
    const focus = covered + readingHeight * .53;
    const positions = stories.map(story => {
      const bounds = story.getBoundingClientRect();
      return bounds.top + Math.min(bounds.height * .45, readingHeight * .26);
    });
    let current = 0;
    for (let i = 1; i < positions.length; i++) if (positions[i] <= focus) current = i;
    const nextPosition = positions[current + 1];
    const fraction = nextPosition && !reducedMotion.matches
      ? Math.max(0, Math.min(1, (focus - positions[current]) / (nextPosition - positions[current])))
      : 0;
    const progress = current === stories.length - 1 ? 1
      : route.progress[current] + (route.progress[current + 1] - route.progress[current]) * fraction;
    const point = road.getPointAtLength(progress * length);
    const ahead = road.getPointAtLength(Math.min(length, progress * length + .6));
    const behind = road.getPointAtLength(Math.max(0, progress * length - .6));
    const angle = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180 / Math.PI;
    car.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle}) scale(${fullUS ? 3 : 1})`);
    road.style.strokeDashoffset = String(length * (1 - progress));
    if (document.activeElement !== jump) jump.value = String(current);
    if (current !== selected) {
      selected = current;
      const heading = stories[current].querySelector('h3');
      document.querySelector('#map-place').textContent = heading.firstChild.textContent.trim();
      document.querySelector('#map-day').textContent = heading.querySelector('span').textContent;
      document.querySelectorAll('.plan-stops a').forEach((link, i) => {
        if (i === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      pins.forEach((pin, i) => pin.classList.toggle('is-past', i <= current));
      document.querySelectorAll('.tips-list li').forEach(tip => {
        tip.classList.toggle('is-relevant', tip.dataset.near.split(',').includes(String(current)));
      });
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  zoom.addEventListener('click', () => { fullUS = !fullUS; setView(); schedule(); });
  readingButton.addEventListener('click', () => {
    readingMode = !readingMode;
    setReadingView();
    schedule();
  });
  function jumpToStop() {
    const story = stories[Number(jump.value)];
    story.classList.add('in-view');
    story.scrollIntoView({behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start'});
    return story;
  }
  jump.addEventListener('change', jumpToStop);
  jump.addEventListener('blur', schedule);
  // Native select arrows must keep working; hand off focus only when leaving it.
  jump.addEventListener('keydown', event => {
    if (event.key === 'Tab' && !event.shiftKey) {
      event.preventDefault();
      jumpToStop().querySelector('.stop-header a').focus({preventScroll: true});
    }
  });
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', () => { setView(); schedule(); }, {passive: true});
  reducedMotion.addEventListener('change', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(syncMapOffset).observe(mapCard);
  if (document.fonts) document.fonts.ready.then(syncMapOffset);
  setView();
  paint();
  // Sticky phone-map clearance is reliable only after enhancement succeeds.
  document.documentElement.classList.add('map-ready');
}).catch(() => {
  // The full route, all seven map links and the static map remain usable.
});
