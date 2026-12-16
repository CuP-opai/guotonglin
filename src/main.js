import store from '@/store'
import { createApp } from 'vue'
import {
  ElButton,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElOption,
  ElRadio,
  ElRadioGroup,
  ElRate,
  ElSelect,
  ElSwitch,
  ElTable,
  ElTableColumn,
  ElTag,
} from 'element-plus'
import 'element-plus/dist/index.css'

import App from './App.vue'
import router from './router'
import './styles/global.css'
import './styles/atlas.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import './styles/theme.css'
import './styles/sky.css'
import { applyTheme } from '@/theme'

const app = createApp(App)

for (const component of [
  ElButton,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElOption,
  ElRadio,
  ElRadioGroup,
  ElRate,
  ElSelect,
  ElSwitch,
  ElTable,
  ElTableColumn,
  ElTag,
])
  app.use(component)
async function start() {
  const root = document.querySelector('#app')
  root.textContent = '正在加载工具目录…'
  if (!(await store.send('load'))) {
    root.innerHTML =
      '<button class="btn btn-primary" style="margin:10vh" onclick="location.reload()">连接失败，点击重试</button>'
    return
  }
  app.use(router)
  app.mount('#app')
}
applyTheme()
start()
