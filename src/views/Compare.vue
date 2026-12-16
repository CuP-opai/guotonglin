<template>
  <SiteHeader />
  <main class="container section">
    <h1>工具对比</h1>
    <p class="page-desc">选择 2 至 4 款工具，浅色行标出差异。</p>
    <el-select
      multiple
      filterable
      v-model="store.state.compare"
      :multiple-limit="4"
      placeholder="输入名称选择工具"
      style="margin: 24px 0"
    >
      <el-option v-for="t in store.visible.value" :key="t.id" :value="t.id" :label="t.name" />
    </el-select>
    <div v-if="items.length > 1" style="overflow: auto">
      <table>
        <thead>
          <tr>
            <th>对比项</th>
            <th v-for="t in items" :key="t.id">
              <router-link :to="'/detail/' + t.id">{{ t.name }} ↗</router-link>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(label, key) in fields"
            :key="key"
            :class="{ diff: new Set(items.map((t) => String(t[key]))).size > 1 }"
          >
            <th>{{ label }}</th>
            <td v-for="t in items" :key="t.id">
              {{ Array.isArray(t[key]) ? t[key].join(' · ') : t[key] }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="empty">还需选择 {{ 2 - items.length }} 款工具</p>
  </main>
</template>
<script setup>
import SiteHeader from '@/components/SiteHeader.vue'
import store from '@/store'
import { computed } from 'vue'
const items = computed(() => store.state.compare.map(store.getTool).filter(Boolean))
const fields = {
  category: '分类',
  price: '收费方式',
  rating: '编辑评分',
  desc: '简介',
  features: '核心功能',
  examples: '适用场景',
  tags: '标签',
}
</script>
<style scoped>
table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}
th,
td {
  padding: 20px;
  min-width: 180px;
  line-height: 1.8;
  border-bottom: 1px solid var(--line);
}
th:first-child {
  min-width: 110px;
}
.diff {
  background: #f1f6ff;
}
thead {
  background: #192846;
  color: white;
}
</style>
