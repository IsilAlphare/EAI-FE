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
            \n v0.5.0 签到版 \n by XiaoYu LiuLuLin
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

/* 全局容器应用新的静态渐变背景 */
.welcome-container {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  /* 这是您指定的渐变背景 */
  /* 方案一： 浅山青-淡粉 */
  /* background-image: linear-gradient(-225deg, #E3FDF5 0%, #FFE6FA 100%); */
  /* 方案二： 湖蓝绿-淡粉 */
  /* background-image: linear-gradient(-225deg, #2CDBD5 0%, #FFE6FA 100%); */
  /* 方案三： 浅嫩绿- 淡天蓝 -西瓜粉 */
  /* background-image: linear-gradient(to top, #FFAFBD 0%,#D5DEE7 50%, #C9FFBF 100%); */
  /* 方案四： 水湖蓝-淡紫-淡粉 */
  /* background-image: linear-gradient(-225deg, #2cd8d5 0%,#c5c1ff 50%, #ffbac3 100%); */
  background-image: linear-gradient(-225deg, #a8edea 0%, #FFE6FA 100%);
  
}

/* 2. 隐藏原有的、现已不再需要的复杂背景层 */
/* 为了不修改 template，我们在这里用 display:none 隐藏旧的背景元素，
   而不是从 HTML 中删除它。
*/
.frosted-background {
  display: none;
}

/* 原有的 .main-gradient, .diffuse-layer, .glass-overlay,
   以及它们的动画 @keyframes 都已失效，可以安全地从您的旧CSS中删除，
   或者被上面这条 display:none 规则覆盖。
*/


/* --- 元素样式调整 --- */

/* 主内容布局保持不变 */
.welcome-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 2; /* 保持 z-index 以防万一 */
  padding: 0 60rpx;
}

.content-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 0;
}

.brand-section {
  text-align: center;
  margin-bottom: 60rpx;
}

.logo-container {
  margin-bottom: 40rpx;
}

/* 3. 为Logo和占位符应用“模拟玻璃”效果 */
.brand-logo,
.logo-placeholder {
  /* 移除无效的 backdrop-filter，替换为半透明背景 */
  background: rgba(255, 255, 255, 0.45);
  border: 1.5px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.08);
  border-radius: 20rpx;
}

.brand-logo {
  width: 200rpx;
  height: 160rpx;
}

.logo-placeholder {
  width: 200rpx;
  height: 160rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

/* 4. 调整文字颜色以适应新的浅色背景，确保可读性 */
.placeholder-text {
  font-size: 20rpx;
  color: #587169; /* 深色文字 */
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
  /* 在浅色背景上，文字阴影帮助不大，可以移除或减弱 */
  text-shadow: 0 1rpx 2rpx rgba(0, 0, 0, 0.05);
}

/* SEECODER字母配色保持不变，它们在浅色背景上足够清晰 */
.letter-s { color: #F0AD4E; }
.letter-e1 { color: #7DB4D6; }
.letter-e2 { color: #5CB85C; }
.letter-c { color: #2E5F8A; }
.letter-o { color: #F0AD4E; }
.letter-d { color: #7DB4D6; }
.letter-e3 { color: #5CB85C; }
.letter-r { color: #2E5F8A; }

.brand-nju {
  color: #3D5C54; /* 使用深色保证对比度 */
  font-weight: 500;
}

.description-section {
  text-align: center;
  margin-bottom: 60rpx;
}

.product-name {
  font-size: 48rpx;
  color: #3D5C54; /* 深色 */
  font-weight: 600; /* 加粗一点 */
  letter-spacing: 0.5rpx;
  line-height: 1.4;
  margin-bottom: 20rpx;
}

.description-text {
  font-size: 26rpx;
  color: #587169; /* 次要文字，用稍浅的深色 */
  line-height: 1.6;
  font-weight: 400;
  letter-spacing: 0.5rpx;
}

.logged-in-section {
  margin-bottom: 40rpx;
}

/* 5. 为用户信息卡片应用“模拟玻璃”效果 */
.user-info {
  /* 同样，移除 backdrop-filter */
  background: rgba(255, 255, 255, 0.4);
  border-radius: 24rpx;
  padding: 40rpx 30rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.7);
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
  background: rgba(0, 0, 0, 0.05); /* 头像背景用微弱的暗色，避免和玻璃背景融在一起 */
  overflow: hidden;
}

.user-avatar {
  width: 100%;
  height: 100%;
}

.avatar-placeholder {
  font-size: 48rpx;
  color: #fff;
}

.welcome-text {
  display: block;
  font-size: 24rpx;
  color: #587169; /* 深色 */
  margin-bottom: 8rpx;
}

.user-name {
  display: block;
  font-size: 32rpx;
  color: #3D5C54; /* 深色 */
  font-weight: 600;
  margin-bottom: 12rpx;
}

.login-status {
  display: inline-block; /* 改为inline-block */
  font-size: 22rpx;
  color: #3D5C54;
  background: rgba(255, 255, 255, 0.7); /* 更不透明的背景 */
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
  margin: 0 auto;
}

/* 底部区域 */
.bottom-section {
  padding: 40rpx 0 80rpx;
  margin-top: auto;
}

/* 6. 调整按钮样式以匹配新的设计风格 */
.login-entry-btn,
.enter-btn {
  width: 100%;
  height: 100rpx;
  border-radius: 50rpx;
  /* 按钮也使用模拟玻璃效果，但更不透明以示可点击 */
  background: rgba(255, 255, 255, 0.8);
  color: #3D5C54; /* 深色文字 */
  font-size: 32rpx;
  font-weight: 600;
  border: none;
  box-shadow: 0 6rpx 24rpx rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  margin-bottom: 40rpx;
  display:flex; /* 确保文字居中 */
  align-items:center;
  justify-content:center;
}

.login-entry-btn:active,
.enter-btn:active {
  transform: translateY(2rpx) scale(0.98);
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.12);
}

.enter-btn[loading] {
  opacity: 0.7;
}

.btn-text {
  /* .login-entry-btn 已设置flex，此处的flex不再必要 */
  font-size: 32rpx;
  font-weight: 600;
  letter-spacing: 1rpx;
}

.footer {
  text-align: center;
}

.footer-text {
  font-size: 24rpx;
  color: #587169; /* 深色 */
  font-weight: 400; /* 调细一点 */
  letter-spacing: 2rpx;
}
</style>