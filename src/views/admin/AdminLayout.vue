<template>
  <div class="admin-layout">
    <aside class="admin-side">
      <div class="brand">
        <span class="logo">A</span>
        <span>后台管理</span>
      </div>
      <nav class="admin-menu">
        <router-link to="/admin/moderate" :class="{ active: is('admin-moderate') }">
          ◎
          <span>内容审核</span>
        </router-link>
        <router-link to="/admin/home" :class="{ active: is('admin-home') }">
          ▦
          <span>数据概览</span>
        </router-link>
        <router-link to="/admin/categories" :class="{ active: is('admin-categories') }">
          ▤
          <span>分类管理</span>
        </router-link>
        <router-link to="/admin/tools" :class="{ active: is('admin-tools') }">
          ◈
          <span>工具管理</span>
        </router-link>
        <router-link to="/admin/profile" :class="{ active: is('admin-profile') }">
          ◉
          <span>个人中心</span>
        </router-link>
      </nav>
      <div class="logout">
        <button @click="logout">退出登录</button>
      </div>
    </aside>
    <div class="admin-main">
      <div class="admin-top">
        <h2>{{ title }}</h2>
        <div
          style="
            display: flex;
            align-items: center;
            gap: 14px;
            font-size: 13px;
            color: var(--ink-2);
          "
        >
          <router-link to="/home" style="color: var(--ink-3)">查看前台 ↗</router-link>
          <span>管理员</span>
        </div>
      </div>
      <div class="admin-body"><router-view /></div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import store from '@/store'

const route = useRoute()
const router = useRouter()
const is = (name) => route.name === name
const title = computed(
  () =>
    ({
      'admin-moderate': '内容审核',
      'admin-home': '数据概览',
      'admin-categories': '分类管理',
      'admin-tools': '工具管理',
      'admin-profile': '个人中心',
    })[route.name] || '管理后台',
)
async function logout() {
  if (!(await store.logout())) return
  router.push('/admin/login')
}
</script>
