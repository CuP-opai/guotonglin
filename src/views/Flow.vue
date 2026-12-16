<template>
  <SiteHeader />
  <main class="container studio">
    <div class="rail">
      <h1>工作流规划</h1>
      <router-link to="/prompts" class="btn btn-ghost">提示词广场 ↗</router-link>
    </div>
    <div class="split">
      <div>
        <form class="sheet" @submit.prevent="generate">
          <h2>想完成什么任务？</h2>
          <textarea
            v-model="task"
            :disabled="busy"
            maxlength="240"
            rows="3"
            required
            placeholder="例如，把论文做成一份 10 分钟的答辩 PPT"
          ></textarea>
          <div class="chips">
            <button
              type="button"
              class="filter-tab"
              v-for="p of paths.slice(0, -1)"
              :key="p.title"
              :disabled="busy"
              @click="task = p.title"
            >
              {{ p.title }}
            </button>
          </div>
          <div class="actions">
            <button class="btn btn-primary" :disabled="busy || !task.trim()">
              {{ busy ? '规划中…' : '生成工作流' }}
            </button>
            <label>
              <input type="checkbox" v-model="free" :disabled="busy" />
              仅看有免费选项的工具
            </label>
            <label v-if="store.state.aiReady">
              <input type="checkbox" v-model="ai" :disabled="busy" />
              将任务发给已配置的 AI
            </label>
          </div>
          <small class="subtle">
            按目录收费标签筛选，具体额度以官网为准。需自行前往各工具执行步骤。
          </small>
        </form>
        <section class="sheet" v-if="flow">
          <p>
            {{ flow.title }} · {{ flow.source || '本地模板' }} · 已完成 {{ done }} /
            {{ flow.steps.length }}
          </p>
          <h2>{{ flow.task }}</h2>
          <progress :value="done" :max="flow.steps.length"></progress>
          <article
            class="phase"
            v-for="(s, i) in flow.steps"
            :key="s.key"
            @dragover.prevent
            @drop.prevent="drop(i)"
          >
            <div class="actions">
              <b draggable="true" @dragstart="drag = i" @dragend="drag = -1" style="cursor: grab">
                ⠿　{{ i + 1 }}. {{ s.title }}
              </b>
              <button class="btn btn-ghost btn-sm" :disabled="!i" @click="move(i, i - 1)">
                上移
              </button>
              <button
                class="btn btn-ghost btn-sm"
                :disabled="i === flow.steps.length - 1"
                @click="move(i, i + 1)"
              >
                下移
              </button>
              <label>
                <input type="checkbox" v-model="s.done" />
                完成
              </label>
            </div>
            <div class="actions">
              <select v-model="s.id" aria-label="换工具">
                <option :value="null">选择工具</option>
                <option v-for="t of choices" :key="t.id" :value="t.id">
                  {{ t.name }} · {{ t.price }}
                </option>
              </select>
              <router-link v-if="store.getTool(s.id)" :to="'/detail/' + s.id">查看工具</router-link>
              <a
                v-if="store.getTool(s.id)?.website"
                :href="store.getTool(s.id).website"
                target="_blank"
                rel="noopener"
              >
                访问官网 ↗
              </a>
            </div>
            <p>{{ store.getTool(s.id)?.desc || '原工具不可用，请选择替代工具。' }}</p>
            <textarea rows="3" v-model="s.prompt" aria-label="步骤提示词"></textarea>
            <button class="btn btn-ghost btn-sm" @click="copy(s.prompt)">复制提示词</button>
          </article>
          <div class="actions">
            <button class="btn btn-primary" @click="copy(exportText)">复制完整方案</button>
            <span class="subtle">{{ problem || '自动保存在本机' }}</span>
          </div>
        </section>
      </div>
      <aside class="sheet library">
        <h2>我的工作流</h2>
        <p>当前浏览器最多保留 20 份方案。</p>
        <div v-for="f of saved" :key="f.key" class="history-item">
          <button @click="select(f)" :disabled="busy">
            {{ f.task }}
            <small>{{ f.steps.filter((s) => s.done).length }} / {{ f.steps.length }} 步</small>
          </button>
          <button @click="remove(f)" :disabled="busy" class="btn btn-ghost btn-sm">删除</button>
        </div>
        <p v-if="!saved.length">选择左侧模板，生成第一份计划。</p>
      </aside>
    </div>
  </main>
</template>
<script setup>
import { ref } from 'vue'
import SiteHeader from '@/components/SiteHeader.vue'
import { copy } from '@/atlas'
import { paths } from '@/recipes'
import { useWorkflow } from '@/composables/useWorkflow'
import store from '@/store'

const {
  task,
  free,
  ai,
  busy,
  saved,
  problem,
  flow,
  choices,
  done,
  exportText,
  move,
  select,
  remove,
  generate,
} = useWorkflow()
const drag = ref(-1)
function drop(index) {
  move(drag.value, index)
  drag.value = -1
}
</script>
<style scoped>
.phase {
  border-top: 1px solid var(--line);
  padding: 15px 0;
}
.phase b {
  margin-right: auto;
  color: var(--accent);
}
.library {
  align-self: start;
}
.history-item {
  display: flex;
  align-items: center;
  border-top: 1px solid var(--line);
  gap: 10px;
}
.history-item button:first-child {
  background: none;
  text-align: left;
  flex: 1;
  font-size: 15px;
  font-weight: 600;
  border: 0;
  color: var(--ink);
  padding: 18px 0;
  overflow-wrap: anywhere;
  min-width: 0;
}
.history-item small {
  display: block;
  color: var(--ink-3);
  margin-top: 6px;
}
</style>
