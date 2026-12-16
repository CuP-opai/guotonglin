<template>
  <SiteHeader />
  <main class="section">
    <div class="container" style="max-width: 820px">
      <div class="page-head">
        <h1 class="page-title">消息通知</h1>
        <p class="page-desc">工具上新与订阅提醒</p>
      </div>
      <div class="cart-panel">
        <div v-for="n in notices" :key="n.id + '-' + n.time" class="notice-item">
          <span class="notice-dot"></span>
          <div>
            <h4>{{ n.title }}</h4>
            <span>{{ new Date(n.time).toLocaleString() }}</span>
          </div>
        </div>
      </div>
      <p v-if="!notices.length" class="empty">暂无更新</p>
    </div>
  </main>
  <SiteFooter />
</template>

<script setup>
import { computed } from 'vue'
import store from '@/store'
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
const notices = computed(() =>
  store.state.notices.filter((n) => n.title.endsWith('新上线') || store.isSubscribed(n.id)),
)
</script>
