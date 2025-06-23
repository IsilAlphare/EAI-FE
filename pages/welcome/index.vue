<template>
  <view class="welcome-container">
    <!-- 磨砂弥散背景 -->
    <view class="frosted-background">
      <!-- 主背景渐变 -->
      <view class="main-gradient"></view>
      
      <!-- 弥散光斑层 -->
      <view class="diffuse-layer">
        <view class="diffuse-blob blob-orange-1"></view>
        <view class="diffuse-blob blob-blue-1"></view>
        <view class="diffuse-blob blob-green-1"></view>
        <view class="diffuse-blob blob-navy-1"></view>
        <view class="diffuse-blob blob-orange-2"></view>
        <view class="diffuse-blob blob-blue-2"></view>
        <view class="diffuse-blob blob-green-2"></view>
        <view class="diffuse-blob blob-navy-2"></view>
      </view>
      
      <!-- 噪点纹理层 -->
      <view class="noise-layer"></view>
      
      <!-- 毛玻璃覆盖层 -->
      <view class="glass-overlay"></view>
    </view>

    <!-- 主内容区域 -->
    <view class="welcome-content">
      <!-- 上半部分内容 -->
      <view class="content-main">
        <!-- Logo和品牌区域 -->
        <view class="brand-section">
          <!-- SEECODER Logo -->
          <view class="logo-container">
            <image 
              src="/static/seecoderLogo.png" 
              class="brand-logo"
              mode="aspectFit"
              @error="onImageError"
            />
            <!-- Logo占位符 -->
            <view v-if="showPlaceholder" class="logo-placeholder">
              <text class="placeholder-text">SEECODER</text>
            </view>
          </view>
          
          <!-- 品牌文字 -->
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

        <!-- 产品介绍 -->
        <view class="description-section">
          <text class="product-name">EAI智能英语教学平台小助手\n</text>
          <!-- <text class="description-text">
            融合AI技术与专业教学理念 \n
            为英语学习提供智能化解决方案
          </text> -->
        </view>

        <!-- 已登录状态显示 -->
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

      <!-- 底部按钮区域 - 固定在底部 -->
      <view class="bottom-section">
        <!-- 未登录时显示登录按钮 -->
        <button 
          v-if="!isLoggedIn"
          class="login-entry-btn"
          @click="goToLogin"
        >
          <text class="btn-text">登录 / 注册</text>
        </button>

        <!-- 已登录时显示进入应用按钮 -->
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
      url: 'YOUR_API_BASE_URL/login',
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
/* 磨砂弥散背景样式保持不变... */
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
}

/* 背景样式保持之前的代码... */
.main-gradient {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(ellipse at top left, 
    rgba(240, 173, 78, 0.15) 0%,
    rgba(125, 180, 214, 0.12) 25%,
    rgba(92, 184, 92, 0.1) 50%,
    rgba(46, 95, 138, 0.15) 75%,
    rgba(248, 251, 255, 0.95) 100%
  );
}

/* 省略弥散光斑和其他背景样式代码... */

/* 主内容布局调整 */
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
    0 8rpx 32rpx rgba(125, 180, 214, 0.15),
    0 2rpx 8rpx rgba(46, 95, 138, 0.1);
  backdrop-filter: blur(10rpx) saturate(120%);
  border: 1rpx solid rgba(255, 255, 255, 0.4);
}

.logo-placeholder {
  width: 200rpx;
  height: 160rpx;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba(255, 255, 255, 0.4);
  margin: 0 auto;
  backdrop-filter: blur(20rpx) saturate(150%);
  box-shadow: 
    0 8rpx 32rpx rgba(125, 180, 214, 0.15),
    inset 0 1rpx 2rpx rgba(255, 255, 255, 0.3);
}

.placeholder-text {
  font-size: 20rpx;
  color: #999;
  font-weight: 500;
  letter-spacing: 2rpx;
}

/* 品牌文字样式... */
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
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
}

/* SEECODER字母配色 */
.letter-s { color: #F0AD4E; }
.letter-e1 { color: #7DB4D6; }
.letter-e2 { color: #5CB85C; }
.letter-c { color: #2E5F8A; }
.letter-o { color: #F0AD4E; }
.letter-d { color: #7DB4D6; }
.letter-e3 { color: #5CB85C; }
.letter-r { color: #2E5F8A; }

.collaboration-symbol {
  font-size: 24rpx;
  color: #999;
  font-weight: 300;
  margin: 0 8rpx;
}

.brand-nju {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  letter-spacing: 1rpx;
}

/* 描述区域 */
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

/* 已登录状态 */
.logged-in-section {
  margin-bottom: 40rpx;
}

.user-info {
  background: rgba(255, 255, 255, 0.12);
  border-radius: 24rpx;
  padding: 40rpx 30rpx;
  backdrop-filter: blur(40rpx) saturate(180%);
  box-shadow: 
    0 8rpx 32rpx rgba(125, 180, 214, 0.15),
    0 2rpx 8rpx rgba(46, 95, 138, 0.08),
    inset 0 1rpx 2rpx rgba(255, 255, 255, 0.4);
  border: 1rpx solid rgba(255, 255, 255, 0.3);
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
  background: rgba(125, 180, 214, 0.1);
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
  background: rgba(125, 180, 214, 0.1);
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
  width: fit-content;
  margin: 0 auto;
}

/* 底部区域 - 固定在底部 */
.bottom-section {
  padding: 40rpx 0 80rpx;
  margin-top: auto;
}

.login-entry-btn,
.enter-btn {
  width: 100%;
  height: 100rpx;
  border-radius: 50rpx;
  background: linear-gradient(135deg, #7DB4D6 0%, #2E5F8A 100%);
  color: #fff;
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  box-shadow: 
    0 6rpx 24rpx rgba(125, 180, 214, 0.3),
    0 2rpx 8rpx rgba(46, 95, 138, 0.2);
  transition: all 0.3s ease;
  margin-bottom: 40rpx;
}

.login-entry-btn:active,
.enter-btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 4rpx 16rpx rgba(125, 180, 214, 0.4);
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

/* 响应式调整 */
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
