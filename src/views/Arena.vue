<template>
  <SiteHeader />
  <main class="container studio">
    <div class="rail">
      <h1>模型竞技场</h1>
      <router-link to="/compare" class="btn btn-ghost">工具参数对比 ↗</router-link>
    </div>
    <section v-if="models.length < 2" class="sheet">
      <h2>等待接入两款模型</h2>
      <p>
        当前有
        {{
          models.length
        }}
        个模型可选。接入后，可让两个模型回答同一道题，先按回答投票，再揭晓模型和用量。
      </p>
      <div class="actions">
        <router-link class="btn btn-primary" to="/compare">先比较工具</router-link>
        <router-link to="/prompts">挑选测试题 →</router-link>
      </div>
    </section>
    <form v-else class="sheet" @submit.prevent="start">
      <div class="actions">
        <select
          v-model="pair[i]"
          v-for="i of [0, 1]"
          :key="i"
          :aria-label="'参赛模型' + (i + 1)"
          :disabled="busy"
        >
          <option v-for="m of models" :key="m">{{ m }}</option>
        </select>
      </div>
      <textarea
        v-model="question"
        required
        maxlength="1200"
        rows="3"
        :disabled="busy"
        placeholder="输入一道题，两款模型将独立回答"
      ></textarea>
      <p>盲测将问题发送给两个所选模型，按服务商计费。投票与用量摘要只保存在本机。</p>
      <button class="btn btn-primary" :disabled="busy || pair[0] === pair[1] || !question.trim()">
        {{ busy ? '等待回答…' : pair[0] === pair[1] ? '请选择不同模型' : '开始盲测' }}
      </button>
    </form>
    <template v-if="round.length">
      <div class="rail">
        <h2>{{ asked }}</h2>
        <button v-if="!busy && !choice" class="btn btn-ghost" @click="vote('skip')">
          直接揭晓
        </button>
      </div>
      <div class="duel">
        <article class="sheet" v-for="(r, i) of round" :key="i">
          <h2>{{ i ? 'B' : 'A' }} {{ choice ? r.model : '' }}</h2>
          <p v-if="choice && r.answer">
            {{ r.elapsed / 1000 }} 秒 · {{ r.tokens ?? '未报告' }} tokens
          </p>
          <p style="white-space: pre-wrap">{{ r.answer || r.error || '正在回答…' }}</p>
          <button
            v-if="!choice && round.every((x) => x.answer)"
            class="btn btn-primary"
            @click="vote(i + 1)"
          >
            更喜欢这个回答
          </button>
          <b v-if="choice === i + 1">本轮优选</b>
        </article>
      </div>
    </template>
    <section v-if="history.length" class="sheet" style="margin-top: 20px">
      <div class="actions">
        <h2>最近 20 轮</h2>
        <button class="btn btn-ghost btn-sm" @click="history = []">清空记录</button>
      </div>
      <p v-for="h of history" :key="h.at">
        {{ new Date(h.at).toLocaleString() }}　{{ h.result }}　{{ h.summary }}
      </p>
    </section>
  </main>
</template>
<script setup>
import SiteHeader from '@/components/SiteHeader.vue'
import { ref } from 'vue'
import store from '@/store'
import { request } from '@/api'
import { shelf } from '@/atlas'
const models = store.state.models || [],
  pair = ref(models.slice(0, 2)),
  question = ref(''),
  asked = ref('')
const round = ref([]),
  choice = ref(null),
  busy = ref(false),
  history = shelf('arena', [])
async function start() {
  if (busy.value || pair.value[0] === pair.value[1] || !question.value.trim()) return
  busy.value = true
  choice.value = null
  asked.value = question.value.trim()
  const order = pair.value.slice()
  if (Math.random() < 0.5) order.reverse()
  round.value = order.map((model) => ({ model }))
  await Promise.all(
    round.value.map(async (r) => {
      try {
        Object.assign(r, await request('duel', { question: asked.value, model: r.model }))
      } catch (e) {
        r.error = e.message
      }
    }),
  )
  busy.value = false
}
function vote(i) {
  choice.value = i
  const summary = round.value
    .map(
      (r) =>
        r.model +
        (r.answer
          ? ' · ' + r.elapsed / 1000 + ' 秒 · ' + (r.tokens ?? '未报告') + ' tokens'
          : ' · 请求失败'),
    )
    .join(' / ')
  history.value = [
    {
      at: Date.now(),
      summary,
      result: i === 'skip' ? '未投票' : '优选 ' + round.value[i - 1].model,
    },
    ...history.value,
  ].slice(0, 20)
}
</script>
<style scoped>
.duel {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
.duel .sheet {
  margin: 0;
}
@media (max-width: 700px) {
  .duel {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
