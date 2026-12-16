<template>
  <div>
    <div class="admin-stat-grid">
      <div class="admin-stat">
        <div class="n">{{ tools.length }}</div>
        <div class="l">工具总数</div>
      </div>
      <div class="admin-stat">
        <div class="n">{{ cats.length }}</div>
        <div class="l">分类数量</div>
      </div>
      <div class="admin-stat">
        <div class="n">{{ subs }}</div>
        <div class="l">用户订阅总数</div>
      </div>
      <div class="admin-stat">
        <div class="n" style="color: var(--accent)">{{ onShelf }}</div>
        <div class="l">已上架工具</div>
      </div>
    </div>
    <div
      style="
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
        gap: 18px;
        flex-wrap: wrap;
      "
    >
      <div class="admin-card">
        <h3 style="font-size: 15px; font-weight: 600; margin-bottom: 16px">工具分类占比</h3>
        <div ref="pieEl" style="height: 280px"></div>
      </div>
      <div class="admin-card">
        <h3 style="font-size: 15px; font-weight: 600; margin-bottom: 16px">收藏与订阅最多的工具</h3>
        <div ref="barEl" style="height: 280px"></div>
      </div>
    </div>
    <div class="admin-card" style="margin-top: 18px">
      <h3 style="font-size: 15px; font-weight: 600; margin-bottom: 14px">最近更新</h3>
      <p v-if="!recent.length" class="subtle">暂无工具更新记录</p>
      <div v-for="event in recent" :key="event.id + '-' + event.time" class="update-row">
        <span>{{ event.title }}</span>
        <time>{{ new Date(event.time).toLocaleString() }}</time>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts/core'
import { PieChart, BarChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import store from '@/store'

echarts.use([
  PieChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  CanvasRenderer,
])
const tools = computed(() => store.state.tools)
const cats = computed(() => store.state.categories)
const subs = computed(() => store.state.total)
const onShelf = computed(() => tools.value.filter((t) => t.status === '上架').length)

const recent = computed(() => store.state.notices.slice(0, 5))

const pieEl = ref(null)
const barEl = ref(null)
let pie, bar
const palette = ['#ff6900', '#534ab7', '#1d9e75', '#378add', '#d4537e', '#ba7517']

onMounted(() => {
  const counts = cats.value.map((c) => ({
    name: c,
    value: tools.value.filter((t) => t.category === c).length,
  }))
  pie = echarts.init(pieEl.value)
  pie.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, textStyle: { fontSize: 12 } },
    series: [
      {
        type: 'pie',
        radius: ['42%', '68%'],
        center: ['50%', '44%'],
        itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
        label: { fontSize: 12 },
        data: counts.map((d, i) => ({ ...d, itemStyle: { color: palette[i % palette.length] } })),
      },
    ],
  })
  const popular = store.visible.value
    .map((tool) => {
      const { fav = 0, sub = 0 } = store.state.popularity[tool.id] || {}
      return { name: tool.name, fav, sub, total: fav + sub }
    })
    .filter((tool) => tool.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 6)
  bar = echarts.init(barEl.value)
  bar.setOption({
    tooltip: { trigger: 'axis' },
    title: {
      show: !popular.length,
      text: '暂无收藏或订阅',
      left: 'center',
      top: 'middle',
      textStyle: { fontSize: 14, color: '#8894a9' },
    },
    legend: { show: Boolean(popular.length) },
    grid: { left: 8, right: 24, top: 36, bottom: 10, containLabel: true },
    xAxis: { type: 'value', minInterval: 1, show: Boolean(popular.length) },
    yAxis: {
      type: 'category',
      inverse: true,
      data: popular.map((t) => t.name),
      axisLabel: { width: 92, overflow: 'truncate' },
    },
    series: [
      {
        name: '收藏',
        type: 'bar',
        stack: 'marks',
        itemStyle: { color: '#346cec' },
        data: popular.map((t) => t.fav),
      },
      {
        name: '订阅',
        type: 'bar',
        stack: 'marks',
        itemStyle: { color: '#3bc6a6' },
        data: popular.map((t) => t.sub),
      },
    ],
  })
  window.addEventListener('resize', resize)
})
function resize() {
  pie?.resize()
  bar?.resize()
}
onUnmounted(() => {
  window.removeEventListener('resize', resize)
  pie?.dispose()
  bar?.dispose()
})
</script>

<style scoped>
.update-row {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 13px;
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
}
.update-row time {
  color: var(--ink-3);
}
</style>
