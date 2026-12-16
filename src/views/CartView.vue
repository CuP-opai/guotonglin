<template>
  <SiteHeader />
  <main class="section">
    <div class="container">
      <div class="page-head">
        <h1 class="page-title">我的订阅清单</h1>
        <p class="page-desc">已订阅 {{ list.length }} 款工具，登录后可在消息页查看更新</p>
      </div>

      <Costs v-if="list.length" />
      <div v-if="list.length" class="cart-panel">
        <div v-for="t in list" :key="t.id" class="cart-item">
          <div class="tool-mark" :style="{ background: t.color || '#534ab7' }">{{ t.mark }}</div>
          <div class="info">
            <h4>{{ t.name }}</h4>
            <p>{{ t.category }} · {{ t.price }} · ★ {{ t.rating }}</p>
          </div>
          <router-link :to="`/detail/${t.id}`" class="btn btn-ghost btn-sm">查看详情</router-link>
          <button class="btn btn-ghost btn-sm" @click="store.toggleSubscribe(t.id)">移除</button>
        </div>
        <div
          style="
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 20px;
            gap: 12px;
            flex-wrap: wrap;
          "
        >
          <span style="font-size: 13px; color: var(--ink-3)">合计 {{ list.length }} 款工具</span>
          <button class="btn btn-ghost btn-sm" @click="clearAll">清空清单</button>
        </div>
      </div>

      <div v-else class="empty">
        <div class="big">◌</div>
        <div>订阅清单还是空的，去挑几个喜欢的工具吧</div>
        <router-link to="/category" class="btn btn-primary" style="margin-top: 20px">
          去逛逛
        </router-link>
      </div>
    </div>
  </main>
  <SiteFooter />
</template>

<script setup>
import Costs from '@/components/Costs.vue'
import { computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import store from '@/store'
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'

const list = computed(() => store.subscribedTools.value)
async function clearAll() {
  try {
    await ElMessageBox.confirm('确定要清空订阅清单吗？', '提示', { type: 'warning' })
    if (!(await store.send('clear'))) return
    ElMessage.success('已清空')
  } catch (e) {
    /* 取消 */
  }
}
</script>
