<template>
  <h2 class="rail">提交新工具</h2>
  <form class="fields" @submit.prevent="submit">
    <el-input v-model="form.title" placeholder="产品名称" required />
    <el-input v-model="form.website" type="url" placeholder="https:// 官网" required />
    <el-select v-model="form.category" placeholder="选择分类">
      <el-option v-for="c in s.categories" :key="c" :value="c" :label="c" />
    </el-select>
    <el-input
      v-model="form.desc"
      type="textarea"
      placeholder="介绍产品的主要用途"
      maxlength="800"
    />
    <button class="btn btn-primary" :disabled="submitting">
      {{ submitting ? '提交中…' : '提交审核' }}
    </button>
  </form>
  <p v-for="r in s.submissions.filter((x) => x.name === s.name)" :key="r.id" class="review">
    {{ r.data.name }} · {{ labels[r.status] }}
  </p>
</template>
<script setup>
import { ref } from 'vue'
import store from '@/store'
import { ElMessage } from 'element-plus'
const s = store.state,
  form = ref({}),
  labels = { pending: '待审核', approved: '已通过', rejected: '未通过' }
const submitting = ref(false)
async function submit() {
  if (submitting.value) return
  if (!form.value.category || !form.value.desc?.trim())
    return ElMessage.warning('请选择分类并填写工具介绍')
  submitting.value = true
  try {
    if (await store.send('submit', form.value)) {
      form.value = {}
      ElMessage.success('已提交审核')
    }
  } finally {
    submitting.value = false
  }
}
</script>
