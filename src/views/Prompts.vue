<template>
  <SiteHeader />
  <main class="container studio">
    <div class="rail">
      <h1>提示词广场</h1>
      <input class="entry" v-model="keyword" type="search" placeholder="搜索场景、提示词" />
    </div>
    <div class="chips">
      <button
        class="filter-tab"
        :class="{ active: filter === f }"
        v-for="f of ['全部', '我的收藏', ...paths.map((p) => p.title)]"
        :key="f"
        @click="filter = f"
      >
        {{ f }}
      </button>
    </div>
    <div class="prompt-grid">
      <article class="sheet" v-for="p of list" :key="p.title">
        <div class="actions">
          <small>{{ p.group }}　/　{{ store.getTool(p.id)?.name || '通用' }}</small>
          <button class="btn btn-ghost btn-sm" @click="toggle(p)">
            {{ saved.includes(p.title) ? '已收藏' : '收藏' }}
          </button>
        </div>
        <h2>{{ p.title }}</h2>
        <p>{{ p.prompt }}</p>
        <div class="actions">
          <button class="btn btn-primary" @click="edit(p)">填写模板</button>
          <button class="btn btn-ghost" @click="copy(p.prompt)">复制</button>
        </div>
      </article>
    </div>
    <p v-if="!list.length">当前没有匹配的模板。</p>
    <el-dialog v-model="show" :title="selected?.title" width="min(560px,94vw)">
      <div v-if="selected" class="sheet">
        <label>
          主题或任务
          <textarea v-model="topic" rows="2" placeholder="例如，校园音乐节的预热海报"></textarea>
        </label>
        <label>
          目标受众
          <input v-model="who" placeholder="例如，大一新生" />
        </label>
        <label>
          输出要求
          <textarea v-model="format" rows="2" placeholder="篇幅、语气、格式…"></textarea>
        </label>
        <p style="white-space: pre-wrap">{{ result }}</p>
        <div class="actions">
          <button class="btn btn-primary" @click="copy(result)">复制提示词</button>
          <router-link :to="{ path: '/flow', query: { q: selected.group + ' ' + topic } }">
            规划完整任务 →
          </router-link>
        </div>
      </div>
    </el-dialog>
  </main>
</template>
<script setup>
import { ref, computed } from 'vue'
import SiteHeader from '@/components/SiteHeader.vue'
import { shelf, copy } from '@/atlas'
import { paths } from '@/recipes'
import store from '@/store'
const saved = shelf('prompts', []),
  filter = ref('全部'),
  keyword = ref(''),
  show = ref(false),
  selected = ref(),
  topic = ref(''),
  who = ref(''),
  format = ref('')
const templates = paths.flatMap((p) =>
  p.steps.map(([id, title, prompt]) => ({ id, title, prompt, group: p.title })),
)
const list = computed(() =>
  templates.filter(
    (p) =>
      (filter.value === '全部' ||
        filter.value === p.group ||
        (filter.value === '我的收藏' && saved.value.includes(p.title))) &&
      [p.group, p.title, p.prompt].join('').includes(keyword.value.trim()),
  ),
)
function toggle(p) {
  saved.value = saved.value.includes(p.title)
    ? saved.value.filter((x) => x !== p.title)
    : [...saved.value, p.title]
}
function edit(p) {
  selected.value = p
  show.value = true
}
const result = computed(() =>
  [
    topic.value && '任务：' + topic.value,
    who.value && '受众：' + who.value,
    selected.value?.prompt,
    format.value && '要求：' + format.value,
  ]
    .filter(Boolean)
    .join('\n'),
)
</script>
<style scoped>
.prompt-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
  gap: 16px;
}
.prompt-grid .sheet {
  margin: 0;
  display: flex;
  flex-direction: column;
}
.sheet small {
  margin-right: auto;
  color: var(--accent);
}
.prompt-grid .actions:first-child {
  margin: 0 0 16px;
}
.prompt-grid .actions:last-child {
  margin: auto 0 0;
}
label input {
  display: block;
  margin: 10px 0;
  width: 100%;
}
</style>
