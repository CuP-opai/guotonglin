<template>
  <SiteHeader />
  <main class="container section conversation">
    <h1>工具选型助手</h1>
    <p>
      {{
        store.state.aiReady
          ? 'AI 对话 · 问题和工具目录会发送给配置的模型'
          : '本地关键词推荐 · 配置模型后可使用 AI 对话'
      }}
    </p>
    <div class="chips">
      <button
        v-for="q in ['论文阅读', '代码补全', '海报设计']"
        @click="input = q"
        class="filter-tab"
      >
        {{ q }}
      </button>
    </div>
    <article v-for="m in history" class="review">
      <b>{{ m.role === 'user' ? '我' : '助手' }}</b>
      <p style="white-space: pre-wrap">{{ m.content }}</p>
      <router-link v-for="id in m.ids" class="btn btn-ghost btn-sm" :to="'/detail/' + id">
        {{ store.getTool(id)?.name }} ↗
      </router-link>
    </article>
    <form @submit.prevent="ask">
      <el-input v-model="input" placeholder="描述想完成的任务和预算" maxlength="500" />
      <button class="btn btn-primary" :disabled="busy">{{ busy ? '思考中…' : '发送' }}</button>
      <button type="button" class="btn btn-ghost" :disabled="busy" @click="history = []">
        清空
      </button>
    </form>
  </main>
</template>
<script setup>
import SiteHeader from '@/components/SiteHeader.vue'
import store from '@/store'
import { request } from '@/api'
import { ref } from 'vue'
const history = ref([]),
  input = ref(''),
  busy = ref(false)
async function ask() {
  if (busy.value || !input.value.trim()) return
  busy.value = true
  history.value.push({ role: 'user', content: input.value })
  input.value = ''
  try {
    const r = await request('chat', {
      messages: history.value
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 2500) })),
    })
    history.value.push({ role: 'assistant', content: r.answer, ids: r.ids })
  } catch {
    history.value.push({ role: 'assistant', content: '连接失败，请重新发送' })
  } finally {
    busy.value = false
  }
}
</script>
