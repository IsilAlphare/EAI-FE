<template>
  <view class="welcome-container">
    <view class="frosted-background">
      <view class="main-gradient"></view>
      
      <view class="diffuse-layer">
        <view class="diffuse-blob blob-cyan-wave-1"></view>
        <view class="diffuse-blob blob-white-wave-1"></view>
        <view class="diffuse-blob blob-cyan-wave-2"></view>
        <view class="diffuse-blob blob-white-wave-2"></view>
        <view class="diffuse-blob blob-cyan-wave-3"></view>
      </view>
      
      <view class="glass-overlay"></view>
    </view>

    <view class="welcome-content">
      <view class="content-main">
        <view class="brand-section">
          <view class="logo-container">
            <image 
              src="/static/seecoderLogo.png" 
              class="brand-logo"
              mode="aspectFit"
              @error="onImageError"
            />
            <view v-if="showPlaceholder" class="logo-placeholder">
              <text class="placeholder-text">SEECODER</text>
            </view>
          </view>
          
          <view class="brand-text">
            <view class="collaboration-line">
              <view class="seecoder-letters">
                <text class="letter letter-s">S</text>
                <text class="letter letter-e1">E</text>
                <text class="letter letter-e2">E</text>
                <text class="letter letter-c">C</text>
                <text class="letter letter-o">O</text>
                <text class="letter letter-d">D</text>
                <text class="letter letter-e3">E</text>
                <text class="letter letter-r">R</text>
              </view>
              <text class="collaboration-symbol">×</text>
              <text class="brand-nju">南京大学外语院</text>
            </view>
          </view>
        </view>

        <view class="description-section">
          <text class="product-name">EAI智能英语教学平台小助手内测版\n</text>
          <text class="description-text">
            \n v0.3.0 本地登录&课堂签到版 \n by XiaoYu LiuLuLin
          </text>
        </view>

        <view class="logged-in-section" v-if="isLoggedIn">
          <view class="user-info">
            <view class="avatar">
              <image 
                v-if="userInfo.avatar" 
                :src="userInfo.avatar" 
                class="user-avatar"
                mode="aspectFill"
              />
              <text v-else class="avatar-placeholder">👤</text>
            </view>
            <text class="welcome-text">欢迎回来</text>
            <text class="user-name">{{ userInfo.nickName || userInfo.phone }}</text>
            <text class="login-status">
              {{ userInfo.isWechatBound ? '已绑定微信' : '手机号登录' }}
            </text>
          </view>
        </view>
      </view>

      <view class="bottom-section">
        <button 
          v-if="!isLoggedIn"
          class="login-entry-btn"
          @click="goToLogin"
        >
          <text class="btn-text">登录 / 注册</text>
        </button>

        <button 
          v-else
          class="enter-btn"
          @click="enterApp"
          :loading="isEntering"
        >
          <text class="btn-text">{{ isEntering ? '启动中...' : '开始使用' }}</text>
        </button>
        
        <view class="footer">
          <text class="footer-text">智能教学 · 个性学习</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// 响应式数据
const isEntering = ref(false)
const showPlaceholder = ref(false)
const isLoggedIn = ref(false)

// 用户信息
const userInfo = ref({
  phone: '',
  nickName: '',
  avatar: '',
  isWechatBound: false
})

// 页面加载时检查登录状态
onMounted(() => {
  checkAutoLogin()
})

// 检查自动登录
const checkAutoLogin = async () => {
  try {
    // 检查本地存储的登录信息
    const savedLoginInfo = uni.getStorageSync('userLoginInfo')
    if (savedLoginInfo && savedLoginInfo.rememberMe) {
      await performAutoLogin(savedLoginInfo)
      return
    }

    // 检查微信登录状态
    const wechatUserInfo = uni.getStorageSync('wechatUserInfo')
    if (wechatUserInfo && wechatUserInfo.isWechatBound) {
      await checkWechatLogin()
      return
    }

    // 检查当前用户信息
    const currentUser = uni.getStorageSync('currentUser')
    if (currentUser && currentUser.phone) {
      setUserLoggedIn(currentUser)
    }
  } catch (error) {
    console.error('自动登录检查失败:', error)
  }
}

// 执行自动登录
const performAutoLogin = async (loginInfo) => {
  try {
    const result = await callLoginAPI({
      type: 'phone',
      phone: loginInfo.phone,
      password: loginInfo.password
    })
    
    if (result.success) {
      setUserLoggedIn(result.userInfo)
    }
  } catch (error) {
    console.error('自动登录失败:', error)
    // 清除无效的登录信息
    uni.removeStorageSync('userLoginInfo')
  }
}

// 检查微信登录
const checkWechatLogin = async () => {
  try {
    const loginRes = await uni.login()
    const code = loginRes.code
    
    const result = await callLoginAPI({
      type: 'wechat',
      code: code
    })
    
    if (result.success) {
      setUserLoggedIn(result.userInfo)
    }
  } catch (error) {
    console.error('微信登录检查失败:', error)
  }
}

// 设置用户登录状态
const setUserLoggedIn = (userData) => {
  isLoggedIn.value = true
  userInfo.value = {
    phone: userData.phone,
    nickName: userData.nickName || '',
    avatar: userData.avatar || '',
    isWechatBound: userData.isWechatBound || false
  }
  
  // 保存用户信息
  uni.setStorageSync('currentUser', userInfo.value)
}

// 图片加载错误处理
const onImageError = () => {
  showPlaceholder.value = true
}

// 跳转到登录页面
const goToLogin = () => {
  uni.navigateTo({
    url: '/pages/login/index'
  })
}

// 进入应用
const enterApp = () => {
  if (isEntering.value) return
  
  isEntering.value = true
  
  setTimeout(() => {
    uni.switchTab({
      url: '/pages/index/index',
      success: () => {
        console.log('跳转成功')
      },
      fail: (err) => {
        console.error('跳转失败:', err)
        uni.navigateTo({
          url: '/pages/index/index'
        })
      }
    })
  }, 1000)
}

// API调用函数
const callLoginAPI = async (params) => {
  return new Promise((resolve, reject) => {
    uni.request({
      url: 'YOUR_API_BASE_URL/login', // 请替换为你的实际登录API地址
      method: 'POST',
      data: params,
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data)
        } else {
          reject(new Error('网络请求失败'))
        }
      },
      fail: (err) => {
        reject(err)
      }
    })
  })
}
</script>

<style scoped>
/* 定义主题色变量，方便维护 */
:root {
  --theme-blue-light: #7DB4D6; /* 浅蓝色 */
  --theme-blue-dark: #2E5F8A; /* 深蓝色 */
  --theme-cyan-light: #A0D9E7; /* 浅青蓝色 */
  --theme-white-translucent: rgba(255, 255, 255, 0.1); /* 极浅透明白 */
}

.welcome-container {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.frosted-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
  /* 基础磨砂效果，更明亮、更通透 */
  backdrop-filter: blur(25rpx) saturate(200%) brightness(150%); /* 进一步降低模糊，增加饱和度和亮度 */
  -webkit-backdrop-filter: blur(25rpx) saturate(200%) brightness(150%);
  background-color: rgba(255, 255, 255, 0.08); /* 提升白色背景透明度，增加明亮度 */
}

/* 主背景渐变 - 模拟远景山峦或广阔水面，边缘更清晰 */
.main-gradient {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(
      ellipse 200% 80% at 50% 10%, /* 更扁平的椭圆，中心偏上，暗示山顶或天空 */
      rgba(160, 217, 231, 0.45) 0%, /* 浅青蓝色，透明度提升 */
      rgba(255, 255, 255, 0.35) 40%, /* 浅白色，透明度提升 */
      transparent 100%
    ),
    linear-gradient(
      to bottom,
      rgba(160, 217, 231, 0.2) 0%, /* 浅青蓝色，模拟天空或远处水面 */
      rgba(255, 255, 255, 0.1) 50%, /* 浅白色 */
      transparent 100%
    );
  opacity: 1;
  filter: blur(80rpx); /* 降低模糊度，让形态更明显 */
  transform: scale(1.8); /* 适当缩小，让色块更集中 */
  pointer-events: none;
  animation: gradient-flow 60s infinite alternate ease-in-out; /* 动画更慢，更舒缓 */
}

@keyframes gradient-flow {
  0% { transform: scale(1.8) translate(0%, 0%); }
  25% { transform: scale(1.85) translate(-3%, 3%); }
  50% { transform: scale(1.8) translate(0%, 0%); }
  75% { transform: scale(1.85) translate(3%, -3%); }
  100% { transform: scale(1.8) translate(0%, 0%); }
}

/* 弥散光斑层 - 模拟近处水流波纹或山丘，增加层次和流动感 */
.diffuse-layer {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  filter: blur(40rpx); /* 大幅降低模糊度，边缘更清晰 */
  opacity: 0.7; /* 整体透明度提升，让色块更明显 */
  pointer-events: none;
}

.diffuse-blob {
  position: absolute;
  border-radius: 50%; /* 保持圆形，但尺寸扁平化来模拟波浪上的光斑 */
  animation: blob-river-flow 45s infinite linear; /* 新动画，模拟河流的持续流动 */
  will-change: transform;
}

/* 光斑颜色和大小调整，颜色凸显，模拟山川水流形态 */
.blob-cyan-wave-1 {
  background: rgba(160, 217, 231, 0.5); /* 浅青蓝色，透明度提升 */
  width: 900rpx; 
  height: 400rpx; /* 扁平化，模拟水面波纹或山丘底部 */
  top: 15%;
  left: -25%; 
  animation-delay: 0s;
}

.blob-white-wave-1 {
  background: rgba(255, 255, 255, 0.4); /* 浅白色，透明度提升 */
  width: 1000rpx;
  height: 450rpx;
  top: 35%;
  left: 10%;
  animation-delay: 10s;
}

.blob-cyan-wave-2 {
  background: rgba(160, 217, 231, 0.48); /* 浅青蓝色，透明度提升 */
  width: 850rpx;
  height: 380rpx;
  top: 55%;
  left: -15%;
  animation-delay: 20s;
}

.blob-white-wave-2 {
  background: rgba(255, 255, 255, 0.38); /* 浅白色，透明度提升 */
  width: 950rpx;
  height: 420rpx;
  top: 70%;
  left: 20%;
  animation-delay: 30s;
}

.blob-cyan-wave-3 {
  background: rgba(160, 217, 231, 0.4); /* 浅青蓝色，透明度提升 */
  width: 700rpx;
  height: 300rpx;
  top: 85%;
  left: -5%;
  animation-delay: 40s;
}

@keyframes blob-river-flow {
  0% { transform: translate(0, 0) scaleX(1) scaleY(1); }
  25% { transform: translate(100rpx, -30rpx) scaleX(1.03) scaleY(0.97); } /* 更明显的横向和垂直位移 */
  50% { transform: translate(200rpx, 0) scaleX(1) scaleY(1); }
  75% { transform: translate(300rpx, 30rpx) scaleX(1.03) scaleY(0.97); }
  100% { transform: translate(400rpx, 0) scaleX(1) scaleY(1); } /* 整体向右移动更多，模拟水流 */
}

/* 噪点纹理层已移除，保持干净 */

/* 毛玻璃覆盖层 - 更轻柔，主要由 backdrop-filter 贡献效果 */
.glass-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.03); /* 略微增加透明度 */
  backdrop-filter: blur(18rpx) saturate(120%) brightness(115%); /* 略微增加模糊，保持通透和明亮 */
  -webkit-backdrop-filter: blur(18rpx) saturate(120%) brightness(115%);
  pointer-events: none;
}

/* 主内容布局调整 - 保持不变 */
.welcome-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 2;
  padding: 0 60rpx;
}

.content-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 0;
}

/* 品牌区域样式保持不变... */
.brand-section {
  text-align: center;
  margin-bottom: 60rpx;
}

.logo-container {
  margin-bottom: 40rpx;
}

.brand-logo {
  width: 200rpx;
  height: 160rpx;
  border-radius: 20rpx;
  box-shadow: 
    0 8rpx 32rpx rgba(160, 217, 231, 0.2), /* 阴影颜色调整 */
    0 2rpx 8rpx rgba(46, 95, 138, 0.1); 
  backdrop-filter: blur(15rpx) saturate(130%); /* 配合背景调整 */
  border: 1rpx solid rgba(255, 255, 255, 0.5); /* 边框更透明 */
}

.logo-placeholder {
  width: 200rpx;
  height: 160rpx;
  background: rgba(255, 255, 255, 0.2); /* 更透明 */
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba(255, 255, 255, 0.5); /* 边框更透明 */
  margin: 0 auto;
  backdrop-filter: blur(25rpx) saturate(150%); /* 配合背景调整 */
  box-shadow: 
    0 8rpx 32rpx rgba(160, 217, 231, 0.2),
    inset 0 1rpx 2rpx rgba(255, 255, 255, 0.4);
}

.placeholder-text {
  font-size: 20rpx;
  color: #999;
  font-weight: 500;
  letter-spacing: 2rpx;
}

.brand-text {
  margin-bottom: 0;
}

.collaboration-line {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12rpx;
}

.seecoder-letters {
  display: flex;
  align-items: center;
  gap: 2rpx;
}

.letter {
  font-size: 32rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.08); /* 阴影更淡 */
}

/* SEECODER字母配色 - 保持不变 */
.letter-s { color: #F0AD4E; }
.letter-e1 { color: #7DB4D6; }
.letter-e2 { color: #5CB85C; }
.letter-c { color: #2E5F8A; }
.letter-o { color: #F0AD4E; }
.letter-d { color: #7DB4D6; }
.letter-e3 { color: #5CB85C; }
.letter-r { color: #2E5F8A; }

/* 描述区域 - 保持不变 */
.description-section {
  text-align: center;
  margin-bottom: 60rpx;
}

.product-name {
  font-size: 48rpx;
  color: #666;
  font-weight: 400;
  letter-spacing: 0.5rpx;
  line-height: 1.4;
  margin-bottom: 20rpx;
}

.description-text {
  font-size: 26rpx;
  color: #5a6c7d;
  line-height: 1.6;
  font-weight: 300;
  letter-spacing: 0.5rpx;
}

/* 已登录状态 - 保持不变 */
.logged-in-section {
  margin-bottom: 40rpx;
}

.user-info {
  background: rgba(255, 255, 255, 0.12); /* 更透明 */
  border-radius: 24rpx;
  padding: 40rpx 30rpx;
  backdrop-filter: blur(50rpx) saturate(200%) brightness(140%); /* 配合背景调整 */
  box-shadow: 
    0 8rpx 32rpx rgba(160, 217, 231, 0.15),
    0 2rpx 8rpx rgba(46, 95, 138, 0.08),
    inset 0 1rpx 2rpx rgba(255, 255, 255, 0.4);
  border: 1rpx solid rgba(255, 255, 255, 0.4); /* 边框更透明 */
  text-align: center;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  margin: 0 auto 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(160, 217, 231, 0.15); /* 更透明 */
  overflow: hidden;
}

.user-avatar {
  width: 100%;
  height: 100%;
}

.avatar-placeholder {
  font-size: 48rpx;
  color: #7DB4D6;
}

.welcome-text {
  display: block;
  font-size: 24rpx;
  color: #999;
  margin-bottom: 8rpx;
}

.user-name {
  display: block;
  font-size: 32rpx;
  color: #333;
  font-weight: 500;
  margin-bottom: 12rpx;
}

.login-status {
  display: block;
  font-size: 22rpx;
  color: #7DB4D6;
  background: rgba(160, 217, 231, 0.15); /* 更透明 */
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
  width: fit-content;
  margin: 0 auto;
}

/* 底部区域 - 固定在底部 - 保持不变 */
.bottom-section {
  padding: 40rpx 0 80rpx;
  margin-top: auto;
}

.login-entry-btn,
.enter-btn {
  width: 100%;
  height: 100rpx;
  border-radius: 50rpx;
  background: linear-gradient(135deg, var(--theme-blue-light) 0%, var(--theme-blue-dark) 100%);
  color: #fff;
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  box-shadow: 
    0 6rpx 24rpx rgba(160, 217, 231, 0.35), /* 阴影颜色调整 */
    0 2rpx 8rpx rgba(46, 95, 138, 0.2); 
  transition: all 0.3s ease;
  margin-bottom: 40rpx;
}

.login-entry-btn:active,
.enter-btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 4rpx 16rpx rgba(160, 217, 231, 0.45);
}

.enter-btn:disabled {
  opacity: 0.5;
  background: #ccc;
  transform: none;
}

.enter-btn[loading] {
  opacity: 0.7;
}

.btn-text {
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 32rpx;
  font-weight: 500;
  letter-spacing: 1rpx;
}

.footer {
  text-align: center;
}

.footer-text {
  font-size: 24rpx;
  color: #999;
  font-weight: 300;
  letter-spacing: 2rpx;
}

/* 响应式调整 - 保持不变 */
@media screen and (max-width: 350px) {
  .welcome-content {
    padding: 0 40rpx;
  }
  
  .letter {
    font-size: 28rpx;
  }
  
  .brand-nju {
    font-size: 24rpx;
  }
  
  .brand-logo,
  .logo-placeholder {
    width: 180rpx;
    height: 140rpx;
  }
}
</style>