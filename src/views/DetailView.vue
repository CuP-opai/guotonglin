<template>
  <SiteHeader />
  <main v-if="tool">
    <!-- 深色海报 -->
    <section class="detail-hero">
      <div class="container">
        <div>
          <div class="hero-kicker">工具详情 · {{ tool.category }}</div>
          <h1 class="hero-title" style="font-size: 44px">{{ tool.name }}</h1>
          <p class="detail-desc">{{ tool.desc }}</p>
          <div class="detail-meta">
            <div>
              <span>编辑评分</span>
              <b style="color: var(--accent)">★ {{ tool.rating }}</b>
            </div>
            <div>
              <span>收费方式</span>
              <b>{{ tool.price }}</b>
            </div>
            <div>
              <span>所属分类</span>
              <b>{{ tool.category }}</b>
            </div>
          </div>
          <div class="hero-btns">
            <button class="btn btn-primary" @click="toggle">
              {{ subscribed ? '✓ 已订阅' : '加入订阅' }}
            </button>
            <a
              :href="tool.website || '#'"
              target="_blank"
              class="btn btn-ghost"
              style="background: transparent; color: #fff; border-color: rgba(255, 255, 255, 0.3)"
              rel="noopener noreferrer"
              v-if="tool.website"
            >
              访问官网 ↗
            </a>
          </div>
          <div class="detail-switch">
            <button
              v-for="t in related"
              :key="t.id"
              :class="{ active: t.id === tool.id }"
              @click="$router.push(`/detail/${t.id}`)"
            >
              {{ t.name }}
            </button>
          </div>
        </div>
        <div class="hero-visual">
          <img v-if="tool.logo" class="brandimg large" :src="tool.logo" alt="" />
          <div v-else class="big-mark">{{ tool.mark }}</div>
          <div class="float-card top">
            <b>{{ tool.rating }}</b>
            编辑评分
          </div>
          <div class="float-card bottom">
            <b>{{ tool.tags.length }}</b>
            个标签
          </div>
        </div>
      </div>
    </section>

    <section v-if="tool.features.length" class="section">
      <div class="container">
        <div class="section-head">
          <div class="section-kicker">核心能力</div>
          <h2 class="section-title">{{ tool.name }} 能帮你做什么</h2>
        </div>
        <div class="feature-grid">
          <div v-for="(f, i) in tool.features" :key="f" class="feature-card">
            <div class="feature-num">{{ String(i + 1).padStart(2, '0') }}</div>
            <h4>{{ f }}</h4>
          </div>
        </div>
      </div>
    </section>

    <figure class="container" v-if="tool.shot">
      <figcaption>{{ tool.name }} · 官网截图</figcaption>
      <a :href="tool.shot" target="_blank" rel="noopener">
        <img class="shot" loading="lazy" :src="tool.shot" :alt="tool.name + ' 公开页面截图'" />
      </a>
    </figure>
    <!-- 使用示例 -->
    <section v-if="tool.examples.length" class="section section-soft">
      <div class="container">
        <div class="section-head">
          <div class="section-kicker">使用示例</div>
          <h2 class="section-title">这些场景，它都能派上用场</h2>
        </div>
        <div class="example-list">
          <div v-for="(e, i) in tool.examples" :key="e" class="example-item">
            <span class="idx">{{ i + 1 }}</span>
            <span>{{ e }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 标签与订阅 -->
    <section class="section">
      <div
        class="container"
        style="
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          flex-wrap: wrap;
        "
      >
        <div>
          <div class="section-kicker">加入订阅</div>
          <h2 class="section-title">{{ tool.price }}</h2>
          <div class="tool-tags" style="margin-top: 12px">
            <span v-for="t in tool.tags" :key="t" class="tool-tag">{{ t }}</span>
          </div>
        </div>
        <button class="btn btn-primary" @click="toggle">
          {{ subscribed ? '✓ 已订阅，点击取消' : '加入我的订阅清单' }}
        </button>
      </div>
    </section>
    <Reviews :key="tool.id" :id="tool.id" />
  </main>
  <main v-else class="empty" style="padding-top: 120px">
    <div class="big">◌</div>
    <div>没有找到这个工具</div>
    <router-link to="/category" class="btn btn-primary" style="margin-top: 20px">
      返回分类
    </router-link>
  </main>
  <SiteFooter />
</template>

<script setup>
import Reviews from '@/components/Reviews.vue'
import { computed, watch } from 'vue'
import { visit } from '@/atlas'
import { useRoute } from 'vue-router'

import store from '@/store'
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'

const route = useRoute()
const tool = computed(() => store.getTool(route.params.id))
watch(() => route.params.id, visit, { immediate: true })
const subscribed = computed(() => (tool.value ? store.isSubscribed(tool.value.id) : false))
const related = computed(() =>
  store.visible.value
    .filter((t) => t.category === tool.value?.category && t.id !== tool.value?.id)
    .slice(0, 6),
)
async function toggle() {
  await store.toggleSubscribe(tool.value.id)
}
</script>
