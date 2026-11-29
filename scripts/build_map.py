"""Build a local, dependency-free Albers map from Census/us-atlas boundaries."""
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
data = json.loads((ROOT / 'assets/us-states.topo.json').read_text())
sx, sy = data['transform']['scale']
tx, ty = data['transform']['translate']
arcs = []
for arc in data['arcs']:
    x = y = 0
    points = []
    for dx, dy in arc:
        x += dx
        y += dy
        points.append((x * sx + tx, y * sy + ty))
    arcs.append(points)

rad = math.pi / 180
n = (math.sin(29.5 * rad) + math.sin(45.5 * rad)) / 2
c = math.cos(29.5 * rad) ** 2 + 2 * n * math.sin(29.5 * rad)
rho0 = math.sqrt(c - 2 * n * math.sin(38 * rad)) / n


def albers(lon, lat):
    rho = math.sqrt(c - 2 * n * math.sin(lat * rad)) / n
    theta = n * (lon + 96) * rad
    return rho * math.sin(theta), -(rho0 - rho * math.cos(theta))


states = []
for state in data['objects']['states']['geometries']:
    if int(state['id']) in {2, 15, 60, 66, 69, 72, 78}:
        continue
    polygons = state['arcs'] if state['type'] == 'MultiPolygon' else [state['arcs']]
    rings = []
    for polygon in polygons:
        for ring in polygon:
            points = []
            for index in ring:
                arc = arcs[index] if index >= 0 else list(reversed(arcs[~index]))
                points.extend(arc if not points else arc[1:])
            rings.append([albers(*point) for point in points])
    states.append((state['id'], rings))

all_points = [point for _, rings in states for ring in rings for point in ring]
x0 = min(x for x, _ in all_points)
x1 = max(x for x, _ in all_points)
y0 = min(y for _, y in all_points)
y1 = max(y for _, y in all_points)
scale = min(940 / (x1 - x0), 550 / (y1 - y0))
left = (1000 - (x1 - x0) * scale) / 2
top = (620 - (y1 - y0) * scale) / 2


def project(lon, lat):
    x, y = albers(lon, lat)
    return [round(left + (x - x0) * scale, 2), round(top + (y - y0) * scale, 2)]


paths = []
for state_id, rings in states:
    path = ''.join('M' + 'L'.join(f'{left + (x-x0)*scale:.1f},{top + (y-y0)*scale:.1f}' for x, y in ring) + 'Z' for ring in rings)
    fill = '#c5ab91' if state_id in {'04', '32', '49'} else '#e5dccb'
    paths.append(f'<path d="{path}" fill="{fill}"/>')
(ROOT / 'assets/us-map.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 620"><g id="states" stroke="#f7f0e3" stroke-width="1.3" stroke-linejoin="round">' + ''.join(paths) + '</g></svg>')

places = [(-112.0740, 33.4484), (-111.7610, 34.8697), (-112.1401, 36.0544), (-111.3743, 36.8620), (-112.1871, 37.5930), (-113.0263, 37.2982), (-115.1391, 36.1716)]
stops = [project(*point) for point in places]
# A geographic sketch through the stops, not turn-by-turn driving directions.
route = 'M' + 'L'.join(f'{x},{y}' for x, y in stops)
distances = [0]
for a, b in zip(stops, stops[1:]):
    distances.append(distances[-1] + math.dist(a, b))
progress = [round(distance / distances[-1], 6) for distance in distances]
southwest = [project(-120, 41), project(-107, 30)]
view = [min(p[0] for p in southwest), min(p[1] for p in southwest)]
view += [abs(southwest[1][0] - southwest[0][0]), abs(southwest[1][1] - southwest[0][1])]
labels = {name: project(*point) for name, point in {'NEVADA': (-116.8, 38.2), 'UTAH': (-111.4, 39.4), 'ARIZONA': (-112.6, 32.3)}.items()}
(ROOT / 'assets/route-map.json').write_text(json.dumps({'stops': stops, 'path': route, 'progress': progress, 'viewBox': '145 250 160 200', 'labels': labels}, separators=(',', ':')))
print('Built contiguous-US map and route coordinates:', len(states), 'state/DC shapes')
