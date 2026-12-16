<template>
  <SiteHeader />
  <main class="container studio">
    <div class="rail">
      <h1>帮我选工具</h1>
      <router-link to="/home">返回发现 ↗</router-link>
    </div>
    <div class="split">
      <section class="sheet">
        <h2>你平时想用 AI 做什么？</h2>
        <p>可多选。偏好只保存在本机，首页会优先展示相关工具。</p>
        <div class="chips">
          <button
            v-for="c of store.state.categories"
            :key="c"
            class="filter-tab"
            :class="{ active: interests.includes(c) }"
            @click="toggle(c)"
          >
            {{ c }}
          </button>
        </div>
        <label>
          收费偏好　
          <select v-model="price">
            <option value="">不限</option>
            <option v-for="p of prices" :key="p">{{ p }}</option>
          </select>
        </label>
        <p>最想用到的功能</p>
        <div class="chips">
          <button
            v-for="t of tags"
            :key="t"
            class="filter-tab"
            :class="{ active: need === t }"
            @click="need = need === t ? '' : t"
          >
            {{ t }}
          </button>
        </div>
        <div class="actions">
          <button class="btn btn-ghost" @click="reset">重置选择</button>
          <button class="btn btn-ghost" @click="clearVisits">清空浏览偏好</button>
        </div>
      </section>
      <aside class="sheet">
        <h2>匹配结果</h2>
        <p>按价格筛选，优先匹配指定功能，再参考兴趣和收藏等互动。</p>
        <div v-for="{ tool, reason } of matches" :key="tool.id">
          <router-link :to="'/detail/' + tool.id">
            <b>{{ tool.name }} ↗</b>
          </router-link>
          <p>
            {{ tool.category }} · {{ tool.price }}
            <br />
            {{ need && tool.tags.includes(need) ? '命中功能 · ' + need : reason || tool.desc }}
          </p>
        </div>
        <p v-if="!matches.length">没有符合条件的工具，请调整选择。</p>
        <button v-if="matches.length > 1" class="btn btn-primary" @click="compare">
          用以上结果替换对比清单
        </button>
      </aside>
    </div>
  </main>
</template>
<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import SiteHeader from '@/components/SiteHeader.vue'
import store from '@/store'
import { interests, visits, ranked } from '@/atlas'
const router = useRouter(),
  need = ref(''),
  price = ref('')
const prices = computed(() => [...new Set(store.visible.value.map((t) => t.price))])
const activeCategories = computed(() =>
  store.state.categories.filter((name) => interests.value.includes(name)),
)
const pool = computed(() =>
  ranked.value.filter(({ tool }) => {
    const categoryMatches =
      !activeCategories.value.length || activeCategories.value.includes(tool.category)
    return categoryMatches && (!price.value || price.value === tool.price)
  }),
)
const tags = computed(() => [...new Set(pool.value.flatMap(({ tool }) => tool.tags))])
watch(tags, (available) => {
  if (!available.includes(need.value)) need.value = ''
})

const matches = computed(() => {
  const rankedPool = [...pool.value]
  if (need.value)
    rankedPool.sort(
      (a, b) => Number(b.tool.tags.includes(need.value)) - Number(a.tool.tags.includes(need.value)),
    )
  return rankedPool.slice(0, 4)
})
function toggle(category) {
  const selected = activeCategories.value
  interests.value = selected.includes(category)
    ? selected.filter((item) => item !== category)
    : [...selected, category]
}
function reset() {
  interests.value = []
  price.value = ''
  need.value = ''
}
function clearVisits() {
  visits.value = []
}
function compare() {
  store.state.compare = matches.value.map((x) => x.tool.id)
  router.push('/compare')
}
</script>
