<template>
  <div class="admin-card">
    <div class="admin-toolbar">
      <h3 style="font-size: 15px; font-weight: 600; margin-right: auto">
        分类列表（{{ cats.length }}）
      </h3>
      <el-button
        type="primary"
        style="background: var(--accent); border-color: var(--accent)"
        @click="openAdd"
      >
        + 新增分类
      </el-button>
    </div>
    <el-table :data="cats" border style="width: 100%">
      <el-table-column type="index" label="序号" width="80" align="center" />
      <el-table-column prop="name" label="分类名称" min-width="160" />
      <el-table-column label="工具数量" min-width="140">
        <template #default="{ row }">{{ row.count }} 款</template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button size="small" @click="openEdit(row)">编辑</el-button>
          <el-button size="small" type="danger" plain @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialog" :title="editing ? '编辑分类' : '新增分类'" width="min(420px, 94vw)">
      <el-form label-width="80px">
        <el-form-item label="分类名称">
          <el-input v-model="form.name" maxlength="30" placeholder="例如：生活" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog = false">取消</el-button>
        <el-button
          type="primary"
          style="background: var(--accent); border-color: var(--accent)"
          @click="save"
        >
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import store from '@/store'

// 接口返回名称列表，表格和编辑弹窗需要带名称、数量的行对象。
const cats = computed(() => {
  const counts = new Map()
  for (const tool of store.state.tools) {
    counts.set(tool.category, (counts.get(tool.category) ?? 0) + 1)
  }
  return store.state.categories.map((name) => ({ name, count: counts.get(name) ?? 0 }))
})

const dialog = ref(false)
const editing = ref(null)
const form = ref({ name: '' })

function openAdd() {
  editing.value = null
  form.value = { name: '' }
  dialog.value = true
}
function openEdit(row) {
  editing.value = row.name
  form.value = { name: row.name }
  dialog.value = true
}
async function save() {
  const name = form.value.name.trim()
  if (!name) return ElMessage.warning('请输入分类名称')
  if (editing.value && editing.value !== name) {
    if (!(await store.renameCategory(editing.value, name))) return
    ElMessage.success('修改成功')
  } else if (!editing.value) {
    if (!(await store.addCategory(name))) return
    ElMessage.success('新增成功')
  }
  dialog.value = false
}
async function remove(row) {
  if (row.count > 0) return ElMessage.warning('该分类下还有工具，请先修改或删除工具')
  try {
    await ElMessageBox.confirm(`确定删除「${row.name}」分类吗？`, '提示', { type: 'warning' })
    if (!(await store.deleteCategory(row.name))) return
    ElMessage.success('已删除')
  } catch (e) {
    /* 取消 */
  }
}
</script>
