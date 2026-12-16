<template>
  <SiteHeader />
  <main class="container studio">
    <div class="rail">
      <h1>工具排行榜</h1>
      <button class="btn btn-ghost" :disabled="loading" @click="refresh">
        {{ loading ? '更新中…' : '刷新榜单' }}
      </button>
    </div>
    <div class="chips">
      <button
        class="filter-tab"
        :class="{ active: key === k }"
        v-for="(label, k) of labels"
        :key="k"
        @click="key = k"
      >
        {{ label }}
      </button>
    </div>
    <div class="sheet">
      <h2>{{ labels[key] }}</h2>
      <p>{{ notes[key] }} · 仅统计本站上架工具，未产生记录的工具不参与排名。</p>
      <router-link class="line" v-for="(t, i) in items" :key="t.id" :to="'/detail/' + t.id">
        <b>{{ String(i + 1).padStart(2, '0') }}</b>
        <img v-if="t.logo" :src="t.logo" class="brandimg" alt="" />
        <span v-else class="tool-mark">{{ t.mark }}</span>
        <div>
          <strong>{{ t.name }}</strong>
          <small>{{ t.category }} · {{ t.price }}</small>
        </div>
        <progress :value="t.value" :max="items[0].value"></progress>
        <span>{{ formatValue(t) }}</span>
      </router-link>
      <div v-if="!items.length" class="empty">
        榜单还在等第一条记录　
        <router-link class="btn btn-ghost" to="/home">发现工具</router-link>
      </div>
    </div>
  </main>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import SiteHeader from '@/components/SiteHeader.vue'
import store from '@/store'
const labels = {
  total: '人气榜',
  fav: '收藏榜',
  sub: '订阅榜',
  rating: '用户好评榜',
  week: '近七天评价热度',
}
const notes = {
  total: '当前收藏与订阅总次数',
  fav: '当前收藏人数',
  sub: '当前订阅人数',
  rating: '已审核用户平均分，同分按评价人数排序',
  week: '近 7 天提交并通过审核的评价数',
}
const key = ref('total'),
  loading = ref(false)
async function refresh() {
  loading.value = true
  await store.send('load')
  loading.value = false
}
onMounted(refresh)
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

// 每次数据变化时只遍历一次已公开评价，切换榜单复用汇总。
const reviewStats = computed(() => {
  const stats = new Map()
  const cutoff = Date.now() - WEEK_MS
  for (const review of store.state.reviews) {
    if (review.status !== 'approved') continue
    const counts = stats.get(review.id) ?? { n: 0, stars: 0, week: 0 }
    counts.n++
    counts.stars += review.stars
    if (review.time > cutoff) counts.week++
    stats.set(review.id, counts)
  }
  return stats
})

function entry(tool) {
  const { fav = 0, sub = 0 } = store.state.popularity[tool.id] ?? {}
  const { n = 0, stars = 0, week = 0 } = reviewStats.value.get(tool.id) ?? {}
  const metrics = { fav, sub, total: fav + sub, rating: n ? stars / n : 0, week }
  return { ...tool, value: metrics[key.value], n }
}

function formatValue(item) {
  if (key.value === 'rating') return item.value.toFixed(1) + ' ★ · ' + item.n + ' 人'
  const unit = { total: '次', fav: '人', sub: '人', week: '条' }
  return item.value + ' ' + unit[key.value]
}

const items = computed(() =>
  store.visible.value
    .map(entry)
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value || (key.value === 'rating' ? b.n - a.n : 0) || a.id - b.id),
)
</script>
<style scoped>
.line {
  display: grid;
  grid-template-columns: 42px 46px 2fr 3fr 120px;
  gap: 16px;
  align-items: center;
  padding: 18px 0;
  border-top: 1px solid var(--line);
}
.line b {
  font: italic bold 24px Georgia;
  color: var(--accent);
}
.line small {
  display: block;
  margin-top: 5px;
  color: var(--ink-3);
}
.line progress {
  margin: 0;
}
.line span:last-child {
  text-align: right;
  font-size: 14px;
}
.line:hover strong {
  color: var(--accent);
}
@media (max-width: 680px) {
  .line {
    grid-template-columns: 28px 44px 1fr auto;
    gap: 8px;
  }
  .line progress {
    display: none;
  }
}
</style>
