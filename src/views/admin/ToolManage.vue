<template>
  <div class="admin-card">
    <div class="admin-toolbar">
      <el-input v-model="keyword" placeholder="搜索工具名称" clearable />
      <el-select v-model="filterCat" placeholder="全部分类" clearable style="width: 150px">
        <el-option v-for="c in cats" :key="c" :label="c" :value="c" />
      </el-select>
      <el-button
        type="primary"
        style="background: var(--accent); border-color: var(--accent); margin-left: auto"
        @click="openAdd"
      >
        + 新增工具
      </el-button>
    </div>

    <el-table :data="filtered" border style="width: 100%" size="default">
      <el-table-column prop="id" label="ID" width="64" align="center" />
      <el-table-column label="工具名称" min-width="180">
        <template #default="{ row }">
          <div style="display: flex; align-items: center; gap: 10px">
            <span
              class="tool-mark"
              :style="{
                background: row.color || '#534ab7',
                width: '30px',
                height: '30px',
                fontSize: '14px',
                borderRadius: '9px',
              }"
            >
              {{ row.mark }}
            </span>
            <b>{{ row.name }}</b>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="category" label="分类" width="90" />
      <el-table-column prop="price" label="价格" width="110" />
      <el-table-column prop="rating" label="评分" width="80" align="center" />
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === '上架' ? 'success' : 'info'" size="small">
            {{ row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="170" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="openEdit(row)">编辑</el-button>
          <el-button size="small" type="danger" plain @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div style="margin-top: 14px; color: var(--ink-3); font-size: 12px">
      共 {{ filtered.length }} 条记录 · 修改会同步到前台展示
    </div>

    <el-dialog v-model="dialog" :title="editing ? '编辑工具' : '新增工具'" width="min(560px, 94vw)">
      <el-form :model="form" label-width="80px">
        <el-form-item label="工具名称">
          <el-input v-model="form.name" placeholder="例如：Kimi" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.category" style="width: 100%">
            <el-option v-for="c in cats" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="简介">
          <el-input v-model="form.desc" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="标签">
          <el-input v-model="form.tagsText" placeholder="多个标签用空格隔开" />
        </el-form-item>
        <el-form-item label="价格">
          <el-input v-model="form.price" placeholder="免费 / 部分免费 / 付费" />
        </el-form-item>
        <el-form-item label="评分">
          <el-input-number v-model="form.rating" :min="0" :max="5" :step="0.1" :precision="1" />
        </el-form-item>
        <el-form-item label="官网">
          <el-input v-model="form.website" placeholder="https://" />
        </el-form-item>
        <el-form-item label="功能">
          <el-input v-model="form.featuresText" type="textarea" placeholder="每行一项" />
        </el-form-item>
        <el-form-item label="示例">
          <el-input v-model="form.examplesText" type="textarea" placeholder="每行一项" />
        </el-form-item>
        <el-form-item label="首页推荐"><el-switch v-model="form.hot" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio label="上架" />
            <el-radio label="下架" />
          </el-radio-group>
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

const tools = computed(() => store.state.tools)
const cats = computed(() => store.state.categories)
const keyword = ref('')
const filterCat = ref('')
const filtered = computed(() =>
  tools.value.filter((t) => {
    const okKw = !keyword.value || t.name.toLowerCase().includes(keyword.value.toLowerCase())
    const okCat = !filterCat.value || t.category === filterCat.value
    return okKw && okCat
  }),
)

const dialog = ref(false)
const editing = ref(null)
const form = ref(blank())

function blank() {
  return {
    name: '',
    category: cats.value[0] || '',
    website: '',
    featuresText: '',
    examplesText: '',
    hot: false,
    desc: '',
    tagsText: '',
    price: '免费',
    rating: 4.5,
    status: '上架',
  }
}
function openAdd() {
  editing.value = null
  form.value = blank()
  dialog.value = true
}
function openEdit(row) {
  editing.value = row.id
  form.value = {
    website: row.website ?? '',
    featuresText: row.features.join('\n'),
    examplesText: row.examples.join('\n'),
    hot: row.hot,
    name: row.name,
    category: row.category,
    desc: row.desc,
    tagsText: row.tags.join(' '),
    price: row.price,
    rating: row.rating,
    status: row.status,
  }
  dialog.value = true
}
async function save() {
  if (!form.value.name.trim()) return ElMessage.warning('请输入工具名称')
  const data = {
    name: form.value.name.trim(),
    category: form.value.category,
    desc: form.value.desc.trim() || '暂无简介',
    tags: form.value.tagsText.trim().split(/\s+/).filter(Boolean),
    price: form.value.price.trim() || '免费',
    rating: Number(form.value.rating),
    status: form.value.status,
    website: form.value.website.trim(),
    hot: form.value.hot,
    features: form.value.featuresText.split('\n').filter((s) => s.trim()),
    examples: form.value.examplesText.split('\n').filter((s) => s.trim()),
  }
  if (editing.value) {
    if (!(await store.updateTool(editing.value, data))) return
    ElMessage.success('修改成功')
  } else {
    if (!(await store.addTool(data))) return
    ElMessage.success('新增成功')
  }
  dialog.value = false
}
async function remove(row) {
  try {
    await ElMessageBox.confirm(`确定删除「${row.name}」及关联的收藏、订阅和评价吗？`, '提示', {
      type: 'warning',
    })
    if (!(await store.deleteTool(row.id))) return
    ElMessage.success('已删除')
  } catch (e) {
    /* 取消 */
  }
}
</script>
