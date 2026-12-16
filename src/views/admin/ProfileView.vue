<template>
  <div class="cart-panel">
    <h2>{{ store.state.name }} · 管理员</h2>
    <p class="rail">目录版本 {{ store.state.version }}　共 {{ store.state.tools.length }} 款工具</p>
    <button class="btn btn-primary" @click="download">导出工具目录 JSON</button>
  </div>
</template>
<script setup>
import store from '@/store'
function download() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(store.state.tools, null, 2)], { type: 'application/json' }),
  )
  a.download = 'catalog.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
</script>
