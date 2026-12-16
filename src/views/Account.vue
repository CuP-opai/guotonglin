<template>
  <SiteHeader />
  <main class="container section">
    <div class="actions">
      <router-link to="/cart">我的订阅与支出</router-link>
      <router-link to="/flow">保存的工作流</router-link>
      <router-link to="/quiz">推荐偏好</router-link>
      <router-link to="/prompts">提示词收藏</router-link>
      <router-link v-if="s.isAdmin" to="/admin/home">后台管理</router-link>
    </div>
    <div v-if="reset" class="login-box" style="margin: auto">
      <h2>找回密码</h2>
      <EmailForm v-if="s.mailReady" purpose="reset" @done="reset = false" />
      <p v-else>尚未配置邮件服务，暂时无法重置密码。</p>
      <button class="btn btn-ghost" @click="reset = false">返回</button>
    </div>
    <form
      v-else-if="!s.name"
      class="login-box"
      style="margin: auto; max-width: 100%"
      @submit.prevent="submit"
    >
      <h2>{{ register ? '创建账号' : '欢迎回来' }}</h2>
      <p>登录后同步收藏、订阅和评价</p>
      <el-input v-model="name" placeholder="用户名" maxlength="32" autocomplete="username" />
      <el-input
        v-model="password"
        type="password"
        show-password
        placeholder="密码，至少 8 位"
        style="margin: 16px 0"
      />
      <EmailForm v-if="register && s.mailReady" purpose="register" ref="mail" />
      <button class="btn btn-primary">{{ register ? '注册并登录' : '登录' }}</button>
      <button class="btn btn-ghost" type="button" @click="register = !register">
        {{ register ? '已有账号' : '注册账号' }}
      </button>
      <button v-if="!register" type="button" class="btn btn-ghost" @click="reset = true">
        忘记密码
      </button>
    </form>
    <template v-else>
      <div class="rail">
        <h1>{{ s.name }} 的工具箱</h1>
        <button class="btn btn-ghost" @click="store.logout()">退出登录</button>
      </div>
      <p class="page-desc">
        收藏 {{ s.favorites.length }} 款 · 订阅 {{ s.subscriptions.length }} 款 · 评价
        {{ s.reviews.filter((r) => r.name === s.name).length }} 条
      </p>
      <p v-if="s.email">已绑定 {{ s.email }}</p>
      <EmailForm v-else-if="s.mailReady" purpose="bind" />
      <p v-else>邮件服务未配置，暂时无法绑定邮箱。</p>
      <Contribute />
      <h2 class="rail">我的收藏</h2>
      <div class="tool-grid">
        <ToolCard
          v-for="t in store.visible.value.filter((t) => s.favorites.includes(t.id))"
          :key="t.id"
          :tool="t"
        />
      </div>
      <router-link v-if="!s.favorites.length" to="/home">还没有收藏，去发现工具 →</router-link>
      <h2 class="rail">我的评价</h2>
      <router-link
        class="review"
        v-for="r in s.reviews.filter((r) => r.name === s.name)"
        :key="r.id"
        :to="'/detail/' + r.id"
      >
        {{ store.getTool(r.id)?.name }} · ★ {{ r.stars }}　{{ r.body }} · {{ labels[r.status] }}
      </router-link>
    </template>
  </main>
</template>
<script setup>
import EmailForm from '@/components/EmailForm.vue'
import Contribute from '@/components/Contribute.vue'
const labels = { pending: '待审核', approved: '已通过', rejected: '未通过' }
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import SiteHeader from '@/components/SiteHeader.vue'
import ToolCard from '@/components/ToolCard.vue'
import store from '@/store'
const reset = ref(false),
  mail = ref(null),
  s = store.state,
  register = ref(false),
  name = ref(''),
  password = ref('')
const router = useRouter(),
  route = useRoute()
async function submit() {
  if (
    await store.send(register.value ? 'register' : 'login', {
      name: name.value,
      password: password.value,
      email: mail.value?.email,
      code: mail.value?.code,
    })
  ) {
    password.value = ''
    if (route.path === '/admin/login') router.replace(s.isAdmin ? '/admin/home' : '/account')
  }
}
</script>
