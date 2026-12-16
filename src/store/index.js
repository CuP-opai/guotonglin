import { reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { request } from '@/api'

const state = reactive({
  tools: [],
  categories: [],
  subscriptions: [],
  favorites: [],
  reviews: [],
  notices: [],
  compare: [],
  name: '',
  isAdmin: false,
  submissions: [],
  popularity: {},
  models: [],
})
const visible = computed(() => state.tools.filter((t) => t.status === '上架'))
let queue = Promise.resolve()
function send(action, data = {}) {
  // 保留发起编辑时的版本，队列中的其他改动不能跳过版本检查。
  const payload = { version: state.version, ...data }
  queue = queue.then(async () => {
    try {
      const snapshot = await request(action, payload)
      if (snapshot.name !== state.name) state.compare = []
      // 旧版服务用 isLoggedIn 表示管理员身份。
      state.isAdmin = snapshot.isAdmin ?? snapshot.isLoggedIn ?? false
      Object.assign(state, snapshot)
      state.compare = state.compare.filter((id) => visible.value.some((t) => t.id === id))
      return true
    } catch (e) {
      ElMessage.error(e.message)
      return false
    }
  })
  return queue
}
export default {
  state,
  visible,
  send,
  subscribedIds: computed(() => state.subscriptions),
  subscribedTools: computed(() => visible.value.filter((t) => state.subscriptions.includes(t.id))),
  isSubscribed: (id) => state.subscriptions.includes(id),
  getTool: (id) => visible.value.find((t) => t.id === Number(id)),
  toggleSubscribe: (id) => send('sub', { id, on: !state.subscriptions.includes(id) }),
  favorite: (id) => send('fav', { id, on: !state.favorites.includes(id) }),
  compare(id) {
    const i = state.compare.indexOf(id)
    if (i >= 0) state.compare.splice(i, 1)
    else if (state.compare.length < 4) state.compare.push(id)
    else ElMessage.warning('最多同时对比四款工具')
  },
  addTool: (data) => send('save', { data }),
  updateTool: (id, data) => send('save', { id, data }),
  deleteTool: (id) => send('delete', { id }),
  addCategory: (category) => send('add', { category }),
  deleteCategory: (category) => send('removeCategory', { category }),
  renameCategory: (old, category) => send('rename', { old, category }),
  logout: () => send('logout'),
}
