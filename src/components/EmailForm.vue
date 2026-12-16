<template>
  <div class="fields">
    <el-input v-model="email" placeholder="邮箱地址" type="email" />
    <el-input v-model="code" placeholder="六位验证码" maxlength="6">
      <template #append><el-button @click.prevent="send">发送验证码</el-button></template>
    </el-input>
    <el-input
      v-if="purpose === 'reset'"
      type="password"
      show-password
      v-model="password"
      placeholder="新密码，至少 8 位"
    />
    <el-button v-if="purpose !== 'register'" @click.prevent="confirm">
      {{ purpose === 'bind' ? '绑定邮箱' : '重置密码' }}
    </el-button>
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import store from '@/store'
const props = defineProps({ purpose: String }),
  emit = defineEmits(['done'])
const email = ref(''),
  code = ref(''),
  password = ref('')
defineExpose({ email, code })
async function send() {
  if (await store.send('code', { email: email.value, purpose: props.purpose }))
    ElMessage.success('请查收验证码')
}
async function confirm() {
  if (
    await store.send(props.purpose, {
      purpose: props.purpose,
      email: email.value,
      code: code.value,
      password: password.value,
    })
  ) {
    ElMessage.success('操作成功')
    emit('done')
  }
}
</script>
