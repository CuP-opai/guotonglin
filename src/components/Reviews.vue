<template>
  <section class="container section">
    <h2>用户评价 · {{ rows.length }} 条</h2>
    <form v-if="store.state.name" @submit.prevent="publish">
      <p v-if="myReview" class="subtle">
        我的评价 · {{ reviewStatus[myReview.status] }}。重新提交后需再次审核。
      </p>
      <el-rate v-model="stars" aria-label="选择评分" />
      <el-input
        v-model="body"
        type="textarea"
        maxlength="500"
        show-word-limit
        placeholder="分享实际使用感受"
      />
      <button
        :disabled="saving || !stars || !body.trim()"
        class="btn btn-primary btn-sm"
        style="margin-top: 12px"
      >
        {{ saving ? '提交中…' : '保存我的评价' }}
      </button>
    </form>
    <router-link v-else to="/account">登录后写评价 →</router-link>
    <div v-for="r in rows" :key="r.name" class="review">
      <b>{{ r.name }} · ★ {{ r.stars }}</b>
      　{{ new Date(r.time).toLocaleDateString() }}
      <p>{{ r.body }}</p>
    </div>
  </section>
</template>
<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import store from '@/store'
const props = defineProps({ id: Number })
const reviewStatus = { pending: '待审核', approved: '已公开', rejected: '已驳回，可修改' }
const reviews = computed(() => store.state.reviews.filter((review) => review.id === props.id))
const rows = computed(() => reviews.value.filter((review) => review.status === 'approved'))
const myReview = computed(() => reviews.value.find((review) => review.name === store.state.name))
const stars = ref(myReview.value?.stars ?? 0)
const body = ref(myReview.value?.body ?? '')
const saving = ref(false)

async function publish() {
  if (saving.value || !stars.value || !body.value.trim()) return
  saving.value = true
  try {
    const saved = await store.send('review', {
      id: props.id,
      body: body.value.trim(),
      stars: stars.value,
    })
    if (saved) ElMessage.success('评价已提交，审核后公开')
  } finally {
    saving.value = false
  }
}
</script>
