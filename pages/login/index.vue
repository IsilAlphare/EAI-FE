<template>
  <NavBar/>
  <view class="login-page">
    <!-- 登录组件 -->
    <LoginForm 
      ref="loginFormRef"
      @loginSuccess="handleLoginSuccess"
      @register="handleRegister"
      @forgotPassword="handleForgotPassword"
    />
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useUserStore } from '@/store/user'
import LoginForm from '../components/LoginForm/LoginForm.vue'
import { NavBar } from '../components/NavBar/NavBar.vue'

const loginFormRef = ref(null)
const userStore = useUserStore()

// 登录成功处理
const handleLoginSuccess = (result) => {
  console.log('登录成功结果:', result)
  
  // 保存用户信息到store
  userStore.setUserInfo(result.userInfo)
  
  // 保存token
  uni.setStorageSync('token', result.token)
  uni.setStorageSync('loginType', result.loginType)
  
  uni.showToast({
    title: '登录成功',
    icon: 'success'
  })
  
  // 延迟跳转
  setTimeout(() => {
    uni.switchTab({
      url: '/pages/index/index'
    })
  }, 1500)
}

// 注册处理
const handleRegister = () => {
  uni.showToast({
    title: '页面暂未开发',
    icon: 'none'
  })
}

// 忘记密码处理
const handleForgotPassword = () => {
  uni.showToast({
    title: '页面暂未开发',
    icon: 'none'
  })
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: #ffffff;
}
</style>
