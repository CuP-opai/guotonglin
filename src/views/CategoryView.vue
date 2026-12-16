<template>
  <SiteHeader />
  <main class="section">
    <div class="container">
      <div class="page-head">
        <h1 class="page-title">工具分类</h1>
        <p class="page-desc">共 {{ filtered.length }} 款工具，点击卡片查看详情</p>
      </div>

      <div class="filter-tabs" style="justify-content: flex-start">
        <button
          class="filter-tab"
          :class="{ active: activeCat === '全部' }"
          @click="setCat('全部')"
        >
          全部
        </button>
        <button
          v-for="c in cats"
          :key="c"
          class="filter-tab"
          :class="{ active: activeCat === c }"
          @click="setCat(c)"
        >
          {{ c }}
        </button>
      </div>

      <div class="admin-toolbar" style="margin-bottom: 22px">
        <el-input
          v-model="keyword"
          placeholder="搜索工具名称或标签"
          clearable
          style="width: 280px"
        />
        <el-select v-model="sort" style="width: 150px">
          <el-option label="默认排序" value="default" />
          <el-option label="评分最高" value="rating" />
          <el-option label="名称 A-Z" value="name" />
        </el-select>
        <span style="color: var(--ink-3); font-size: 13px">共 {{ filtered.length }} 条结果</span>
      </div>

      <div class="tool-grid">
        <ToolCard v-for="t in filtered" :key="t.id" :tool="t" />
      </div>
      <div v-if="!filtered.length" class="empty">
        <div class="big">◌</div>
        <div>该分类下暂时没有工具</div>
      </div>
    </div>
  </main>
  <SiteFooter />
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import store from '@/store'
import { searchTools } from '@/domain/search'
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import ToolCard from '@/components/ToolCard.vue'

const route = useRoute()
const router = useRouter()
const cats = computed(() => store.state.categories)
const activeCat = ref(route.query.cat || '全部')
const keyword = ref('')
const sort = ref('default')

watch(
  () => route.query.cat,
  (v) => {
    activeCat.value = v || '全部'
  },
)
function setCat(c) {
  activeCat.value = c
  router.replace({ path: '/category', query: c === '全部' ? {} : { cat: c } })
}

const filtered = computed(() => {
  let list = searchTools(store.visible.value, { category: activeCat.value, keyword: keyword.value })
  if (sort.value === 'rating') list = [...list].sort((a, b) => b.rating - a.rating)
  if (sort.value === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
  return list
})
</script>
