<template>
  <div class="skyline" aria-hidden="true">
    <svg viewBox="0 0 1600 430" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stop-color="#ffb848" />
          <stop offset="1" stop-color="#ffe8ad" />
        </linearGradient>
        <linearGradient v-for="(r, i) in ridges" :key="i" :id="'r' + i" x2="0" y2="1">
          <stop :stop-color="r.top" />
          <stop offset="1" :stop-color="r.bottom" />
        </linearGradient>
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".67"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <g class="terrain" v-for="(r, i) in ridges" :key="i">
        <path :d="r.d" :fill="'url(#r' + i + ')'" />
        <path :d="r.etch" fill="none" stroke="white" stroke-width="1.1" opacity=".27" />
      </g>
      <rect
        width="1600"
        height="430"
        filter="url(#grain)"
        style="mix-blend-mode: soft-light"
        opacity=".42"
      />
    </svg>
  </div>
  <div class="system">
    <svg viewBox="0 0 560 390" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        <ellipse cx="282" cy="188" rx="259" ry="97" transform="rotate(-19 282 188)" />
        <ellipse
          cx="282"
          cy="188"
          rx="203"
          ry="143"
          stroke-dasharray="3 6"
          transform="rotate(24 282 188)"
        />
        <circle cx="282" cy="188" r="111" opacity=".52" />
      </g>
      <circle cx="282" cy="188" r="87" stroke="white" fill="none" opacity=".8" />
      <circle cx="282" cy="188" r="79" class="disc" />
      <g fill="white" transform="translate(282 188)">
        <path d="M0 -51 Q5 -6 47 0 Q5 6 0 51 Q-5 6 -47 0 Q-5 -6 0 -51" />
        <path d="M34 -44 Q35 -32 47 -31 Q35 -30 34 -18 Q33 -30 21 -31 Q33 -32 34 -44" />
      </g>
      <g fill="currentColor">
        <path
          v-for="p in sparks"
          :key="p"
          :transform="p"
          d="M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9"
        />
        <circle cx="85" cy="173" r="3" />
        <circle cx="350" cy="99" r="4" />
        <circle cx="413" cy="244" r="4" />
      </g>
    </svg>
    <router-link class="to-sky" to="/map" aria-label="探索 AI 星图"></router-link>
    <router-link
      v-for="({ tool, x, y, s }, i) of satellites"
      :key="tool.id"
      class="sat"
      :style="{ left: x + '%', top: y + '%', width: s + '%', animationDelay: -i * 0.79 + 's' }"
      :to="'/detail/' + tool.id"
      :aria-label="tool.name"
    >
      <img :src="tool.logo" alt="" />
      <span>{{ tool.name }}</span>
    </router-link>
    <router-link to="/map" class="map-link">
      探索星图
      <span>↗</span>
    </router-link>
  </div>
</template>
<script setup>
import { computed } from 'vue'
import store from '@/store'
const positions = [
  [1, 24, 30, 11],
  [2, 74, 22, 10],
  [11, 90, 44, 10],
  [3, 14, 64, 9],
  [5, 68, 72, 9],
  [6, 36, 79, 8],
]
const satellites = computed(() =>
  positions
    .map(([id, x, y, s]) => ({ tool: store.getTool(id), x, y, s }))
    .filter((p) => p.tool?.logo),
)
const sparks = [
  'translate(44 120)',
  'translate(190 54) scale(.65)',
  'translate(420 158)',
  'translate(528 80) scale(.6)',
  'translate(264 312)',
  'translate(148 225) scale(.6)',
]
// Piecewise mountain profiles with deterministic detail, fixed across renders.
let seed = 137
function noise() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647 - 0.5
}
function ridge(points, top, bottom) {
  const ys = []
  function divide(a, h, b, k) {
    ys[a] = h
    ys[b] = k
    if (b - a <= 1) return
    const mid = (a + b) >> 1,
      m = (h + k) / 2 + noise() * Math.pow(b - a, 0.74) * 1.6
    divide(a, h, mid, m)
    divide(mid, m, b, k)
  }
  points.slice(1).forEach(([x, y], i) => divide(...points[i], x, y))
  let d = 'M0 440',
    etch = ''
  for (let x = 0; x <= 1600; x += 2) {
    const y = ys[x].toFixed(1)
    d += 'L' + x + ' ' + y
    if (noise() > 0.04)
      etch +=
        'M' +
        x +
        ' ' +
        y +
        'l' +
        (-4 - Math.round(32 * (noise() + 0.5))) +
        ' ' +
        Math.round(7 + 38 * (noise() + 0.5))
  }
  return { d: d + 'V440Z', etch, top, bottom }
}
const ridges = [
  ridge(
    [
      [0, 315],
      [190, 382],
      [520, 410],
      [775, 353],
      [890, 301],
      [944, 320],
      [1040, 266],
      [1150, 340],
      [1300, 230],
      [1360, 279],
      [1510, 170],
      [1600, 212],
    ],
    '#91bafa',
    '#edf6ff',
  ),
  ridge(
    [
      [0, 350],
      [130, 384],
      [395, 432],
      [688, 405],
      [870, 352],
      [1020, 378],
      [1210, 292],
      [1280, 328],
      [1440, 253],
      [1510, 291],
      [1600, 227],
    ],
    '#548dee',
    '#c1ddff',
  ),
  ridge(
    [
      [0, 385],
      [210, 440],
      [580, 450],
      [822, 424],
      [1020, 369],
      [1160, 409],
      [1350, 329],
      [1450, 351],
      [1600, 294],
    ],
    '#306ad6',
    '#92bdfb',
  ),
  ridge(
    [
      [0, 410],
      [83, 440],
      [820, 457],
      [1000, 442],
      [1250, 398],
      [1340, 416],
      [1600, 348],
    ],
    '#174fbc',
    '#538bea',
  ),
]
</script>
<style scoped>
.skyline,
.skyline svg,
.system svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.skyline {
  isolation: isolate;
}
.system {
  position: relative;
  width: 100%;
  aspect-ratio: 560/390;
  align-self: center;
  color: #507fce;
}
.system svg {
  color: #5281cc;
}
.disc {
  fill: url(#sun);
}
.sat,
.to-sky {
  position: absolute;
  transform: translate(-50%, -50%);
  aspect-ratio: 1;
}
.to-sky {
  left: 50.4%;
  top: 48%;
  width: 28%;
  border-radius: 50%;
}
.sat {
  display: grid;
  place-items: center;
  background: white;
  border-radius: 29%;
  box-shadow:
    0 7px 20px #204e9f29,
    0 0 0 5px #ffffff45;
  animation: drift 6s ease-in-out infinite;
}
.sat img {
  width: 68%;
  max-height: 75%;
  object-fit: contain;
  transition: transform 0.2s;
}
.sat span {
  position: absolute;
  white-space: nowrap;
  bottom: 110%;
  background: #12274b;
  color: white;
  font-size: 12px;
  border-radius: 6px;
  padding: 4px 9px;
  opacity: 0;
  pointer-events: none;
}
.sat:is(:hover, :focus-visible) {
  z-index: 2;
  animation-play-state: paused;
}
.sat:is(:hover, :focus-visible) img {
  transform: scale(1.12);
}
.sat:is(:hover, :focus-visible) span {
  opacity: 1;
}
.map-link {
  position: absolute;
  right: 2%;
  bottom: 7%;
  padding: 7px 14px;
  border-radius: 30px;
  background: #f8fbffeb;
  color: #1b4ea8;
  font-size: 13px;
  box-shadow: 0 3px 14px #19447a25;
}
.map-link span {
  margin-left: 5px;
}
.dark .skyline {
  filter: brightness(0.54) saturate(1.4);
}
.dark .disc {
  fill: #adcffa;
}
.dark .system svg {
  color: #9fbffc;
}
@keyframes drift {
  50% {
    translate: 0 -6px;
  }
}
@media (max-width: 760px) {
  .system {
    width: min(330px, 90%);
    margin: -10px auto 0;
  }
  .skyline {
    top: auto;
    height: 55%;
  }
  .map-link {
    bottom: 4%;
    right: 0;
    font-size: 12px;
  }
}
</style>
