<template>
  <article class="tool-card" @click="$router.push('/detail/' + tool.id)">
    <div class="top">
      <img v-if="tool.logo" class="brandimg" :src="tool.logo" alt="" />
      <div v-else class="tool-mark" :style="{ background: tool.color }">{{ tool.mark }}</div>
      <div>
        <h3>
          <router-link :to="'/detail/' + tool.id" @click.stop>{{ tool.name }}</router-link>
        </h3>
        <div class="cat">
          <span class="stars" title="编辑评分">★</span>
          {{ tool.rating }}　·　{{ tool.price }}
        </div>
      </div>
      <button
        class="icon-btn save"
        :aria-label="saved ? '取消收藏' : '收藏'"
        :aria-pressed="saved"
        :title="saved ? '取消收藏' : '收藏'"
        @click.stop="store.favorite(tool.id)"
      >
        <svg
          viewBox="0 0 24 24"
          :fill="saved ? 'currentColor' : 'none'"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linejoin="round"
        >
          <path d="M5 5Q5 3 7 3H17Q19 3 19 5V21L12 16L5 21Z" />
        </svg>
      </button>
    </div>
    <p class="desc">{{ tool.desc }}</p>
    <div class="tool-tags">
      <span class="tool-tag">{{ tool.category }}</span>
      <span
        class="tool-tag"
        v-for="t in tool.tags.filter((x) => x !== tool.category).slice(0, 2)"
        :key="t"
      >
        {{ t }}
      </span>
    </div>
    <small class="reason" v-if="reason">{{ reason }}</small>
    <div class="bottom">
      <button
        :class="{ chosen: store.state.compare.includes(tool.id) }"
        @click.stop="store.compare(tool.id)"
      >
        <Switch />
        {{ store.state.compare.includes(tool.id) ? '移出对比' : '对比' }}
      </button>
      <button
        :class="{ chosen: store.isSubscribed(tool.id) }"
        @click.stop="store.toggleSubscribe(tool.id)"
      >
        <Plus v-if="!store.isSubscribed(tool.id)" />
        <Check v-else />
        {{ store.isSubscribed(tool.id) ? '已订阅' : '订阅' }}
      </button>
      <router-link :to="'/detail/' + tool.id" @click.stop aria-label="查看详情">
        <TopRight />
      </router-link>
    </div>
  </article>
</template>
<script setup>
import { computed } from 'vue'
import { Plus, Check, Switch, TopRight } from '@element-plus/icons-vue'
import store from '@/store'
const props = defineProps({ tool: Object, reason: String })
const saved = computed(() => store.state.favorites.includes(props.tool.id))
</script>
