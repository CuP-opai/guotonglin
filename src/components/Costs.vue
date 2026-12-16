<template>
  <div class="sheet">
    <h2>订阅支出</h2>
    <p>只统计你在本机填写的人民币月费，空白表示尚未填写。网站订阅仅用于接收更新。</p>
    <div v-for="t in list" class="cost-row" :key="t.id">
      <label :for="'fee' + t.id">{{ t.name }}</label>
      <span>
        ¥
        <input
          :id="'fee' + t.id"
          type="number"
          min="0"
          max="999999"
          step="0.01"
          placeholder="月费"
          :value="fees[t.id]"
          @change="update(t.id, $event.target)"
        />
      </span>
    </div>
    <div class="rail">
      <b>每月 ¥{{ (total / 100).toFixed(2) }}</b>
      <b>预计每年 ¥{{ ((total * 12) / 100).toFixed(2) }}</b>
      <small>已填 {{ list.filter((t) => fees[t.id] != null).length }} / {{ list.length }}</small>
    </div>
    <p v-for="[a, b, tag] in overlaps" :key="a.id + '-' + b.id">
      {{ a.name }} 和 {{ b.name }} 都有「{{ tag }}」标签，可对照实际用量检查是否需要同时付费。
    </p>
  </div>
</template>
<script setup>
import { computed } from 'vue'
import { shelf } from '@/atlas'
import store from '@/store'
const list = store.subscribedTools,
  fees = shelf('fees', {})
function update(id, input) {
  if (input.value === '') {
    delete fees.value[id]
    return
  }
  fees.value[id] = Math.min(999999, Math.max(0, Math.round(input.valueAsNumber * 100) / 100))
  input.value = fees.value[id]
}
const total = computed(() =>
  list.value.reduce((sum, t) => sum + Math.round((fees.value[t.id] || 0) * 100), 0),
)
const overlaps = computed(() =>
  list.value
    .flatMap((a, i) =>
      list.value.slice(i + 1).map((b) => [a, b, a.tags.find((t) => b.tags.includes(t))]),
    )
    .filter(([a, b, tag]) => tag && fees.value[a.id] > 0 && fees.value[b.id] > 0),
)
</script>
<style scoped>
.sheet {
  margin-bottom: 20px;
}
.cost-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--line);
}
.cost-row input {
  width: 125px;
}
</style>
