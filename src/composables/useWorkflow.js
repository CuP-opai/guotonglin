import { computed, ref, watch, onScopeDispose } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import store from '@/store'
import { request } from '@/api'
import { plan } from '@/recipes'
import { useShelf } from './useShelf'

const MAX_SAVED = 20
const MAX_TASK_LENGTH = 240
const isFree = (tool) => tool.price.includes('免费')

function validHistory(list) {
  return (
    Array.isArray(list) &&
    list.every(
      (flow) =>
        typeof flow?.task === 'string' &&
        Array.isArray(flow.steps) &&
        flow.steps.every((step) => typeof step?.prompt === 'string'),
    )
  )
}

function prepareFlow(draft, freeOnly) {
  const key = Date.now()
  const steps = draft.steps.map((step, index) => {
    const tool = store.getTool(step.id)
    let id = tool?.id ?? null
    if (tool && freeOnly && !isFree(tool)) {
      id =
        store.visible.value.find(
          (candidate) => candidate.category === tool.category && isFree(candidate),
        )?.id ?? null
    }
    return { ...step, id, key: key + '-' + index, done: false }
  })
  return { ...draft, steps, key, free: freeOnly }
}

export function useWorkflow() {
  let disposed = false
  onScopeDispose(() => {
    disposed = true
  })
  const route = useRoute()
  const router = useRouter()
  const { data: saved, problem } = useShelf('flows', [], validHistory)
  const task = ref('')
  const free = ref(false)
  const ai = ref(false)
  const busy = ref(false)
  const activeKey = ref(null)

  const flow = computed(() => saved.value.find((item) => item.key === activeKey.value))
  const choices = computed(() =>
    store.visible.value.filter((tool) => !flow.value?.free || isFree(tool)),
  )
  const done = computed(() => flow.value?.steps.filter((step) => step.done).length ?? 0)
  const exportText = computed(() => {
    if (!flow.value) return ''
    const lines = flow.value.steps.map((step, index) => {
      const tool = store.getTool(step.id)?.name || '待选工具'
      return [String(index + 1) + '. ' + step.title + ' · ' + tool, step.prompt].join('\n')
    })
    return [flow.value.task, ...lines].join('\n\n')
  })

  function select(item) {
    activeKey.value = item?.key ?? null
    task.value = item?.task ?? ''
    free.value = Boolean(item?.free)
    // 用稳定的记录编号替换任务参数，刷新、返回页面时只恢复进度。
    const query = item ? { id: String(item.key) } : {}
    if (route.path === '/flow' && (route.query.q != null || route.query.id !== query.id)) {
      router.replace({ path: '/flow', query })
    }
  }

  function move(from, to) {
    const steps = flow.value?.steps
    if (!steps?.[from] || !steps[to] || from === to) return
    const ordered = [...steps]
    const [step] = ordered.splice(from, 1)
    ordered.splice(to, 0, step)
    flow.value.steps = ordered
  }

  async function remove(item) {
    try {
      await ElMessageBox.confirm('删除这份工作流和进度？', '删除工作流')
    } catch {
      return
    }
    saved.value = saved.value.filter((entry) => entry.key !== item.key)
    if (item.key === activeKey.value) select(saved.value[0])
  }

  async function generate() {
    const goal = task.value.trim()
    if (busy.value || !goal) return
    const freeOnly = free.value
    let draft = plan(goal)
    if (ai.value && store.state.aiReady) {
      busy.value = true
      try {
        draft = await request('plan', { task: goal, free: freeOnly })
      } catch {
        ElMessage.warning('模型未返回有效方案，已使用本地模板')
      } finally {
        busy.value = false
      }
    }
    if (disposed || route.path !== '/flow') return
    const item = prepareFlow(draft, freeOnly)
    saved.value = [item, ...saved.value].slice(0, MAX_SAVED)
    select(item)
  }

  function restore() {
    if (route.path !== '/flow') return
    const query = route.query
    const goal = typeof query.q === 'string' ? query.q.trim().slice(0, MAX_TASK_LENGTH) : ''
    if (goal) {
      const previous = saved.value.find((item) => item.task === goal && !item.free)
      if (previous) return select(previous)
      task.value = goal
      free.value = false
      ai.value = false
      return generate()
    }
    select(saved.value.find((item) => String(item.key) === query.id) ?? saved.value[0])
  }
  watch(() => route.fullPath, restore, { immediate: true })

  return {
    task,
    free,
    ai,
    busy,
    saved,
    problem,
    flow,
    choices,
    done,
    exportText,
    move,
    select,
    remove,
    generate,
  }
}
