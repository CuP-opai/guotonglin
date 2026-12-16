import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import store from '@/store'
import { shelf } from '@/composables/useShelf'
import { recommend } from '@/domain/recommendation'
export { shelf }
export { similarity } from '@/domain/recommendation'

const HISTORY_LIMIT = 12
export const visits = shelf('visits', [])
export const interests = shelf('interests', [])

export function visit(id) {
  const tool = store.getTool(id)
  if (!tool) return
  const previous = visits.value.filter((item) => item !== tool.id)
  visits.value = [tool.id, ...previous].slice(0, HISTORY_LIMIT)
}

export const ranked = computed(() =>
  recommend(store.visible.value, {
    favorites: store.state.favorites,
    subscriptions: store.state.subscriptions,
    visits: visits.value,
    interests: interests.value.filter((name) => store.state.categories.includes(name)),
  }),
)

export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    ElMessage.success('已复制')
  } catch {
    ElMessage.warning('请选中文字手动复制')
  }
}
