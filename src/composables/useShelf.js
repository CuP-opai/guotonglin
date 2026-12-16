import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import store from '@/store'

// 保留原有键名，升级后仍可读取访客和各账号的本地数据。
export function useShelf(
  name,
  initial,
  isValid = (value) =>
    Array.isArray(initial)
      ? Array.isArray(value)
      : value !== null && typeof value === 'object' && !Array.isArray(value),
) {
  const key = computed(() => 'atlas:' + JSON.stringify([store.state.name, name]))
  const problem = ref('')

  function read() {
    problem.value = ''
    try {
      const raw = localStorage.getItem(key.value)
      if (raw === null) return structuredClone(initial)
      const parsed = JSON.parse(raw)
      if (isValid(parsed)) return parsed
    } catch {
      // 读取失败时保留原记录，避免把空的默认值写回去。
    }
    problem.value = '无法读取已存记录，本页的新改动暂不保存'
    ElMessage.warning(problem.value)
    return structuredClone(initial)
  }

  const data = ref(read())
  let switching = false
  let readable = !problem.value
  watch(
    key,
    () => {
      switching = true
      data.value = read()
      readable = !problem.value
      switching = false
    },
    { flush: 'sync' },
  )

  watch(
    data,
    (value) => {
      if (switching || !readable) return
      try {
        localStorage.setItem(key.value, JSON.stringify(value))
        problem.value = ''
      } catch {
        if (!problem.value) ElMessage.warning('浏览器无法保存，请复制重要内容后再离开')
        problem.value = '保存失败，请复制内容后再离开'
      }
    },
    { deep: true, flush: 'sync' },
  )

  return { data, problem }
}

export function shelf(name, initial) {
  return useShelf(name, initial).data
}
