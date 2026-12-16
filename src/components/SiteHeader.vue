<template>
  <header class="site-header">
    <div class="container inner">
      <router-link to="/home" class="brand">
        <svg width="35" height="35" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M20 0Q22 17 39 20Q22 23 20 40Q17 23 1 20Q17 17 20 0" fill="var(--accent)" />
          <ellipse
            cx="20"
            cy="20"
            rx="21"
            ry="8"
            transform="rotate(-38 20 20)"
            stroke="var(--accent)"
            stroke-width="2"
            fill="none"
          />
          <circle cx="33" cy="7" r="4" fill="#ffb333" />
        </svg>
        AI 工具集市
      </router-link>
      <nav class="nav-links" aria-label="站点导航">
        <router-link v-for="[to, label] in links" :key="to" :to="'/' + to">{{ label }}</router-link>
      </nav>
      <div class="header-actions">
        <router-link class="icon-btn" title="工具对比" aria-label="工具对比" to="/compare">
          <Switch />
          <sup v-if="store.state.compare.length">{{ store.state.compare.length }}</sup>
        </router-link>
        <router-link class="icon-btn" title="消息" aria-label="消息" to="/message">
          <Bell />
        </router-link>
        <button class="icon-btn" @click="toggle" aria-label="切换深色模式" title="切换主题">
          <Sunny v-if="dark" />
          <Moon v-else />
        </button>
        <router-link to="/account" class="btn btn-primary">
          {{ store.state.name ? '我的工具箱' : '登录 / 注册' }}
        </router-link>
      </div>
    </div>
  </header>
</template>
<script setup>
import { ref } from 'vue'
import { toggleTheme } from '@/theme'
import { Moon, Sunny, Bell, Switch } from '@element-plus/icons-vue'
import store from '@/store'
const links = [
  ['home', '发现'],
  ['map', 'AI 星图'],
  ['flow', '工作流'],
  ['prompts', '提示词'],
  ['trends', '排行榜'],
  ['arena', '竞技场'],
  ['assistant', '智能助手'],
]
const dark = ref(document.documentElement.classList.contains('dark'))
function toggle() {
  dark.value = toggleTheme()
}
</script>
