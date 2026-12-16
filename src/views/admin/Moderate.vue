<template>
  <h2>待审核 · {{ rows.length }}</h2>
  <div v-if="!rows.length" class="empty">暂无待审内容</div>
  <article
    class="review"
    v-for="r in rows"
    :key="r.data ? 'submission-' + r.id : 'review-' + r.id + '-' + r.name"
  >
    <b>
      {{ r.name }} · {{ r.data ? '投稿' : '评论' }} ·
      {{ r.data?.name || s.tools.find((t) => t.id === r.id)?.name }}
    </b>
    <p>{{ r.data ? r.data.category + ' · ' + r.data.website : r.stars + ' 星' }}</p>
    <p>{{ r.data?.desc || r.body }}</p>
    <button class="btn btn-primary btn-sm" @click="decide(r, 'approved')">
      {{ r.data ? '通过并上架' : '公开评价' }}
    </button>
    <button class="btn btn-ghost btn-sm" @click="decide(r, 'rejected')">驳回</button>
  </article>
</template>
<script setup>
import { computed } from 'vue'
import store from '@/store'
const s = store.state,
  rows = computed(() => [...s.submissions, ...s.reviews].filter((r) => r.status === 'pending'))
function decide(r, status) {
  store.send('moderate', {
    kind: r.data ? 'submission' : 'review',
    name: r.name,
    time: r.time,
    id: r.id,
    status,
  })
}
</script>
