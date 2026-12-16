<template>
  <SiteHeader />
  <main class="container studio">
    <div class="rail">
      <h1>AI 星图</h1>
      <div class="sorters">
        <select v-model="focus" aria-label="中心工具">
          <option v-for="t of tools" :value="t.id" :key="t.id">{{ t.name }}</option>
        </select>
        <button class="btn btn-ghost" @click="reset">重置视图</button>
      </div>
    </div>
    <div class="split" v-if="current">
      <div class="universe">
        <div ref="canvas" class="chart"></div>
        <div class="legend">
          <span>● 同类工具</span>
          <span>● 相似功能</span>
          <span>● 协同使用</span>
        </div>
      </div>
      <aside class="sheet">
        <img v-if="current.logo" class="brandimg" :src="current.logo" alt="" />
        <h2>{{ current.name }}</h2>
        <p>{{ current.desc }}</p>
        <div class="actions">
          <router-link class="btn btn-primary" :to="'/detail/' + focus">查看详情</router-link>
          <button class="btn btn-ghost" @click="store.compare(focus)">
            {{ store.state.compare.includes(focus) ? '移出对比' : '加入对比' }}
          </button>
          <router-link v-if="store.state.compare.length" to="/compare">
            查看对比 ({{ store.state.compare.length }})
          </router-link>
        </div>
        <h3>关联工具</h3>
        <button v-for="item of peers" class="peer" :key="item.t.id" @click="focus = item.t.id">
          <b>{{ item.t.name }}</b>
          <small>{{ item.why }} →</small>
        </button>
        <p v-if="!peers.length">还没有关联工具</p>
      </aside>
    </div>
    <p v-else>暂无上架工具</p>
  </main>
</template>
<script setup>
import { computed, ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as echarts from 'echarts/core'
import { GraphChart } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'
import SiteHeader from '@/components/SiteHeader.vue'
import store from '@/store'
import { similarity } from '@/atlas'
import { paths } from '@/recipes'
echarts.use([GraphChart, CanvasRenderer])
const tools = store.visible,
  focus = ref(tools.value.find((t) => t.id === 1)?.id ?? tools.value[0]?.id),
  canvas = ref()
const current = computed(() => store.getTool(focus.value))
const peers = computed(() => {
  const t = current.value
  if (!t) return []
  const paired = new Set()
  for (const { steps } of paths)
    steps.forEach(([id], i) => {
      if (t.id === id) {
        paired.add(steps[i - 1]?.[0])
        paired.add(steps[i + 1]?.[0])
      }
    })
  return tools.value
    .filter((x) => x.id !== t.id)
    .map((x) => {
      const tag = x.tags.find((k) => t.tags.includes(k))
      let type = -1
      if (paired.has(x.id)) type = 2
      else if (tag) type = 1
      else if (x.category === t.category) type = 0
      const workflowBonus = type === 2 ? 0.42 : 0
      return {
        t: x,
        type,
        why: ['同类', tag, '协同'][type],
        weight: similarity(t, x) + workflowBonus,
      }
    })
    .filter((x) => x.type >= 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 9)
})
let chart, observer
function reset() {
  if (!chart || !current.value) return
  const colors = ['#83b4ff', '#6fe5f3', '#ffbf69']
  const nodes = [{ t: current.value }, ...peers.value].map(({ t, type }, i) => {
    const angle = (2 * Math.PI * (i - 1)) / Math.max(1, peers.value.length) - 0.5
    const color = i ? colors[type] : '#fff'
    return {
      id: String(t.id),
      name: t.name,
      x: i ? Math.cos(angle) * 200 : 0,
      y: i ? Math.sin(angle) * 180 : 0,
      symbolSize: i ? 42 : 65,
      symbol: t.logo ? 'image://' + t.logo : 'circle',
      itemStyle: { color, shadowBlur: 16, shadowColor: color },
      label: {
        show: true,
        position: 'bottom',
        color: '#fff',
        fontSize: i ? 12 : 16,
        backgroundColor: '#132851cd',
        padding: 4,
        borderRadius: 5,
      },
    }
  })
  const links = peers.value.map(({ t, type }) => ({
    source: String(focus.value),
    target: String(t.id),
    lineStyle: { color: colors[type], width: 2, opacity: 0.85, curveness: 0.12 },
  }))
  chart.setOption(
    {
      series: [
        {
          type: 'graph',
          roam: true,
          draggable: true,
          layout: 'none',
          left: '18%',
          right: '18%',
          top: '13%',
          bottom: '19%',
          data: nodes,
          links,
          scaleLimit: { min: 0.6, max: 3 },
          emphasis: { focus: 'adjacency' },
        },
      ],
    },
    true,
  )
}
onMounted(() => {
  if (!canvas.value) return
  chart = echarts.init(canvas.value)
  chart.on('click', (p) => {
    if (p.dataType === 'node') focus.value = Number(p.data.id)
  })
  observer = new ResizeObserver(() => chart.resize())
  observer.observe(canvas.value)
  reset()
})
watch(focus, reset)
onBeforeUnmount(() => {
  observer?.disconnect()
  chart?.dispose()
})
</script>
<style scoped>
.universe {
  position: relative;
  border-radius: 24px;
  background:
    radial-gradient(#86bcfd50 0.8px, transparent 1px) 0 0/23px 23px,
    radial-gradient(ellipse, #224684, #091932);
  min-height: 530px;
}
.chart {
  position: absolute;
  inset: 0;
}
.legend {
  position: absolute;
  bottom: 18px;
  width: 100%;
  text-align: center;
  color: #83b4ff;
  font-size: 13px;
  pointer-events: none;
}
.legend span + span {
  color: #6fe5f3;
  margin-left: 18px;
}
.legend span:last-child {
  color: #ffbf69;
}
.peer {
  display: flex;
  justify-content: space-between;
  color: var(--ink);
  background: none;
  border: none;
  border-bottom: 1px solid var(--line);
  width: 100%;
  padding: 11px 0;
}
.peer:hover,
.peer small {
  color: var(--accent);
}
aside h2,
aside h3 {
  margin-top: 16px;
}
@media (max-width: 640px) {
  .universe {
    min-height: 410px;
  }
}
</style>
