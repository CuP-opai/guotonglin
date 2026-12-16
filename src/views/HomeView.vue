<template>
  <SiteHeader />
  <main>
    <section class="horizon">
      <div class="container panorama">
        <Skyline />
        <div class="lead">
          <div class="eyebrow">
            <span></span>
            AI TOOL ATLAS　/　收录 {{ store.visible.value.length }} 款工具
          </div>
          <h1>
            发现你的
            <em>AI 工具</em>
          </h1>
          <p>从一个想法出发，找到工具，规划每一步。</p>
          <form class="finder" @submit.prevent="go">
            <Search />
            <input
              ref="field"
              type="search"
              maxlength="240"
              v-model="keyword"
              aria-label="搜索工具或输入任务"
              :placeholder="
                planning ? '描述任务，例如「把毕业论文做成答辩 PPT」' : '搜索工具、功能或场景…'
              "
            />
            <kbd v-if="!keyword">/</kbd>
            <button class="btn btn-primary">
              {{ planning ? '生成方案' : '搜索' }}
              <Right />
            </button>
          </form>
          <div class="hints">
            <button class="mode" @click="planning = !planning">
              <MagicStick />
              {{ planning ? '返回搜索' : '规划任务' }}
            </button>
            <button
              v-for="k in planning
                ? ['论文答辩', '活动海报', '开发网站']
                : ['论文', '海报', 'PPT', '编程']"
              :key="k"
              @click="useSuggestion(k)"
            >
              {{ k }}
            </button>
          </div>
        </div>
      </div>
    </section>
    <section class="container discover" id="results">
      <div class="rail">
        <h2>
          {{ keyword && !planning ? '搜索结果' : '探索工具' }}
          <small>{{ filtered.length }}</small>
        </h2>
        <div class="sorters">
          <router-link to="/quiz" class="test-link">
            <Compass />
            帮我选工具
          </router-link>
          <select v-model="price" aria-label="收费方式">
            <option value="">全部价格</option>
            <option v-for="p in prices" :key="p">{{ p }}</option>
          </select>
          <select v-model="sort" aria-label="排序">
            <option>为你推荐</option>
            <option>精选优先</option>
            <option>评分最高</option>
            <option>最新收录</option>
          </select>
        </div>
      </div>
      <div class="chips categories">
        <button
          v-for="c in ['全部', ...store.state.categories]"
          :key="c"
          class="filter-tab"
          :class="{ active: cat === c }"
          @click="cat = c"
        >
          <component :is="icons[c] || Collection" />
          {{ c }}
        </button>
        <router-link to="/category" class="more">分类浏览 ↗</router-link>
      </div>
      <div v-if="keyword && !planning" class="query-bar">
        “{{ keyword }}”
        <button class="btn btn-ghost btn-sm" @click="keyword = ''">清除 ×</button>
        <router-link :to="{ path: '/flow', query: { q: keyword } }">用它规划工作流 →</router-link>
      </div>
      <div class="tool-grid">
        <ToolCard
          v-for="{ tool, reason } in filtered.slice(0, limit)"
          :key="tool.id"
          :tool="tool"
          :reason="sort === '为你推荐' ? reason : ''"
        />
      </div>
      <div class="empty" v-if="!filtered.length">
        没有匹配的工具　
        <button class="btn btn-ghost" @click="clearFilters">清空筛选</button>
      </div>
      <button
        v-if="filtered.length > limit"
        class="btn btn-ghost"
        style="display: flex; margin: 28px auto"
        @click="limit += 12"
      >
        加载更多 ↓
      </button>
      <router-link class="tray" v-if="store.state.compare.length" to="/compare">
        已选 {{ store.state.compare.length }} / 4　查看对比 →
      </router-link>
    </section>
  </main>
  <SiteFooter />
</template>
<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Search,
  Right,
  MagicStick,
  Compass,
  Grid,
  EditPen,
  Picture,
  Monitor,
  Reading,
  Briefcase,
  Collection,
} from '@element-plus/icons-vue'
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import Skyline from '@/components/Skyline.vue'
import ToolCard from '@/components/ToolCard.vue'
import store from '@/store'
import { ranked } from '@/atlas'
import { searchTools } from '@/domain/search'
const icons = {
  全部: Grid,
  写作: EditPen,
  绘图: Picture,
  编程: Monitor,
  学习: Reading,
  办公: Briefcase,
}
const price = ref(''),
  sort = ref('为你推荐'),
  cat = ref('全部'),
  keyword = ref(''),
  limit = ref(12),
  planning = ref(false),
  field = ref()
const router = useRouter()
const prices = computed(() => [...new Set(store.visible.value.map((t) => t.price))])
watch([price, sort, cat, keyword, planning], () => (limit.value = 12))
const filtered = computed(() => {
  const hits = new Set(
    searchTools(store.visible.value, {
      category: cat.value,
      price: price.value,
      keyword: planning.value ? '' : keyword.value,
    }).map((tool) => tool.id),
  )
  const matches = ranked.value.filter(({ tool }) => hits.has(tool.id))
  if (sort.value === '为你推荐') return matches
  return matches.sort(({ tool: left }, { tool: right }) => {
    if (sort.value === '最新收录') return right.id - left.id
    if (sort.value === '精选优先' && Boolean(right.hot) !== Boolean(left.hot))
      return right.hot ? 1 : -1
    return right.rating - left.rating || left.id - right.id
  })
})
function clearFilters() {
  keyword.value = ''
  cat.value = '全部'
  price.value = ''
}

function useSuggestion(suggestion) {
  clearFilters()
  keyword.value = suggestion
  go()
}

function go() {
  if (planning.value) return router.push({ path: '/flow', query: { q: keyword.value.trim() } })
  document.querySelector('#results').scrollIntoView()
}
function shortcut(e) {
  if (
    e.key === '/' &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !e.target.matches('input,textarea,[contenteditable]')
  ) {
    e.preventDefault()
    field.value.focus()
  }
}
onMounted(() => window.addEventListener('keydown', shortcut))
onUnmounted(() => window.removeEventListener('keydown', shortcut))
</script>
