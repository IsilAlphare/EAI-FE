<template>
  <view class="login-container">
    <!-- 背景色块 -->
    <view class="background-decoration">
      <view class="color-blob blob-1"></view>
      <view class="color-blob blob-2"></view>
      <view class="color-blob blob-3"></view>
      <view class="color-blob blob-4"></view>
    </view>

    <!-- 主内容区域 -->
    <view class="login-content">
      <!-- 返回按钮 -->
      <view class="nav-bar">
        <view class="back-btn" @click="goBack">
          <text class="back-icon">←</text>
        </view>
      </view>

      <!-- 头部区域 -->
      <view class="header-section">
        <image 
          src="/static/seecoderLogo.png" 
          class="mini-logo"
          mode="aspectFit"
        />
        <text class="login-title">登录账户</text>
        <text class="login-subtitle">使用手机号登录EAI智能英语教学平台</text>
      </view>

      <!-- 登录表单 -->
      <view class="form-section">
        <!-- 微信授权步骤 -->
        <view v-if="!wxAuthorized" class="step-container">
          <view class="step-header">
            <text class="step-number">1</text>
            <text class="step-title">微信授权</text>
          </view>
          
          <button 
            class="wx-auth-btn"
            @click="wxLogin"
            :loading="isWxLogging"
            :disabled="isWxLogging"
          >
            <text class="btn-text">
              {{ isWxLogging ? '正在授权...' : '微信授权登录' }}
            </text>
          </button>
          
          <view class="step-tip">
            <text class="tip-text">需要获取您的微信基本信息</text>
          </view>
        </view>

        <!-- 手机号验证步骤 -->
        <view v-if="wxAuthorized" class="step-container">
          <view class="step-header">
            <text class="step-number">2</text>
            <text class="step-title">手机号验证</text>
          </view>

          <!-- 手机号输入 -->
          <view class="input-group">
            <view class="input-wrapper">
              <input 
                v-model="formData.phone"
                type="number"
                placeholder="请输入手机号"
                maxlength="11"
                class="phone-input"
                :class="{ 'input-error': errors.phone }"
                @input="clearError('phone')"
                @blur="validatePhone"
              />
            </view>
            <text v-if="errors.phone" class="error-text">{{ errors.phone }}</text>
          </view>

          <!-- 验证码输入 -->
          <view class="input-group">
            <view class="input-wrapper code-wrapper">
              <input 
                v-model="formData.code"
                type="number"
                placeholder="请输入验证码"
                maxlength="6"
                class="code-input"
                :class="{ 'input-error': errors.code }"
                @input="clearError('code')"
              />
              <button 
                class="send-code-btn"
                @click="sendVerifyCode"
                :disabled="!canSendCode"
                :class="{ 'btn-disabled': !canSendCode }"
              >
                <text class="send-code-text">{{ codeButtonText }}</text>
              </button>
            </view>
            <text v-if="errors.code" class="error-text">{{ errors.code }}</text>
          </view>

          <!-- 登录按钮 -->
          <button 
            class="login-btn"
            @click="handleLogin"
            :loading="isLogging"
            :disabled="!canLogin"
            :class="{ 'btn-disabled': !canLogin }"
          >
            <text class="btn-text">
              {{ isLogging ? '登录中...' : '登录' }}
            </text>
          </button>

          <view class="step-tip">
            <text class="tip-text">验证码将发送至您的手机</text>
          </view>
        </view>

        <!-- 状态提示 -->
        <view v-if="statusMessage" class="status-message" :class="statusMessage.type">
          <text class="status-text">{{ statusMessage.text }}</text>
        </view>
      </view>

      <!-- 底部协议 -->
      <view class="agreement-section">
        <text class="agreement-text">
          登录即表示您同意
          <text class="agreement-link" @click="showAgreement('privacy')">《隐私政策》</text>
          和
          <text class="agreement-link" @click="showAgreement('terms')">《服务条款》</text>
        </text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

// 响应式数据
const wxAuthorized = ref(false)
const isWxLogging = ref(false)
const isLogging = ref(false)
const countdown = ref(0)
const timer = ref(null)
const wxCode = ref('')
const statusMessage = ref(null)

// 表单数据
const formData = ref({
  phone: '',
  code: ''
})

// 表单验证错误
const errors = ref({
  phone: '',
  code: ''
})

// 计算属性
const isValidPhone = computed(() => {
  return /^1[3-9]\d{9}$/.test(formData.value.phone)
})

const canSendCode = computed(() => {
  return isValidPhone.value && countdown.value === 0
})

const codeButtonText = computed(() => {
  return countdown.value > 0 ? `${countdown.value}s` : '发送验证码'
})

const canLogin = computed(() => {
  return isValidPhone.value && formData.value.code.length === 6
})

// 页面加载
onMounted(() => {
  // 检查是否已登录
  if (userStore.isLoggedIn) {
    uni.switchTab({
      url: '/pages/index/index'
    })
  }
})

// 返回上一页
const goBack = () => {
  uni.navigateBack({
    delta: 1,
    fail: () => {
      // 如果没有上一页，跳转到欢迎页
      uni.navigateTo({
        url: '/pages/welcome/index'
      })
    }
  })
}

// 微信登录
const wxLogin = () => {
  isWxLogging.value = true
  clearStatusMessage()

  uni.login({
    provider: 'weixin',
    success: (res) => {
      console.log('微信登录成功:', res)
      wxCode.value = res.code
      wxAuthorized.value = true
      
      showStatusMessage('success', '微信授权成功，请输入手机号完成登录')
    },
    fail: (err) => {
      console.error('微信登录失败:', err)
      showStatusMessage('error', '微信授权失败，请重试')
    },
    complete: () => {
      isWxLogging.value = false
    }
  })
}

// 验证手机号
const validatePhone = () => {
  if (!formData.value.phone) {
    errors.value.phone = '请输入手机号'
  } else if (!isValidPhone.value) {
    errors.value.phone = '请输入正确的手机号格式'
  } else {
    errors.value.phone = ''
  }
}

// 发送验证码
const sendVerifyCode = async () => {
  if (!canSendCode.value) return

  try {
    clearStatusMessage()
    
    // 这里调用后端API发送短信
    const response = await uni.request({
      url: 'https://your-api-domain.com/api/auth/send-sms',
      method: 'POST',
      data: {
        phone: formData.value.phone
      }
    })

    if (response.data.success) {
      showStatusMessage('success', '验证码已发送')
      startCountdown()
    } else {
      showStatusMessage('error', response.data.message || '发送失败，请重试')
    }
  } catch (error) {
    console.error('发送验证码失败:', error)
    showStatusMessage('error', '网络错误，请检查网络连接')
  }
}

// 开始倒计时
const startCountdown = () => {
  countdown.value = 60
  timer.value = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer.value)
    }
  }, 1000)
}

// 登录处理
const handleLogin = async () => {
  if (!canLogin.value) return

  // 验证表单
  validatePhone()
  if (!formData.value.code) {
    errors.value.code = '请输入验证码'
    return
  }

  if (errors.value.phone || errors.value.code) return

  isLogging.value = true
  clearStatusMessage()

  try {
    // 调用登录API
    const response = await uni.request({
      url: 'https://your-api-domain.com/api/auth/login',
      method: 'POST',
      data: {
        wxCode: wxCode.value,
        phone: formData.value.phone,
        smsCode: formData.value.code
      }
    })

    if (response.data.success) {
      // 登录成功
      const { userInfo, token } = response.data.data
      
      // 保存用户信息和token
      userStore.setUserInfo(userInfo)
      uni.setStorageSync('token', token)
      
      showStatusMessage('success', '登录成功！')
      
      // 延迟跳转
      setTimeout(() => {
        uni.switchTab({
          url: '/pages/index/index'
        })
      }, 1500)
    } else {
      showStatusMessage('error', response.data.message || '登录失败，请重试')
    }
  } catch (error) {
    console.error('登录失败:', error)
    showStatusMessage('error', '网络错误，请检查网络连接')
  } finally {
    isLogging.value = false
  }
}

// 清除错误信息
const clearError = (field) => {
  if (errors.value[field]) {
    errors.value[field] = ''
  }
}

// 显示状态消息
const showStatusMessage = (type, text) => {
  statusMessage.value = { type, text }
  
  // 3秒后自动清除（成功消息不自动清除）
  if (type !== 'success') {
    setTimeout(() => {
      clearStatusMessage()
    }, 3000)
  }
}

// 清除状态消息
const clearStatusMessage = () => {
  statusMessage.value = null
}

// 显示协议
const showAgreement = (type) => {
  const urls = {
    privacy: '/pages/agreement/privacy',
    terms: '/pages/agreement/terms'
  }
  
  uni.navigateTo({
    url: urls[type]
  })
}

// 页面卸载时清理定时器
onUnmounted(() => {
  if (timer.value) {
    clearInterval(timer.value)
  }
})
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fbff 0%, #e8f4f8 100%);
  position: relative;
  overflow: hidden;
}

/* 背景色块 */
.background-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 1;
}

.color-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(80rpx);
  opacity: 0.2;
  animation: gentleFloat 25s ease-in-out infinite;
}

.blob-1 {
  width: 200rpx;
  height: 200rpx;
  background: #F0AD4E;
  top: 15%;
  left: -50rpx;
  animation-delay: 0s;
}

.blob-2 {
  width: 150rpx;
  height: 150rpx;
  background: #7DB4D6;
  top: 60%;
  right: -40rpx;
  animation-delay: -8s;
}

.blob-3 {
  width: 120rpx;
  height: 120rpx;
  background: #5CB85C;
  bottom: 30%;
  left: -30rpx;
  animation-delay: -15s;
}

.blob-4 {
  width: 180rpx;
  height: 180rpx;
  background: #2E5F8A;
  bottom: 10%;
  right: -60rpx;
  animation-delay: -5s;
}

@keyframes gentleFloat {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-20rpx) scale(1.1); }
}

/* 主内容 */
.login-content {
  position: relative;
  z-index: 2;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 0 40rpx;
}

/* 导航栏 */
.nav-bar {
  padding-top: 60rpx;
  margin-bottom: 40rpx;
}

.back-btn {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10rpx);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.back-btn:active {
  transform: scale(0.95);
  background: rgba(255, 255, 255, 0.9);
}

.back-icon {
  font-size: 36rpx;
  color: #333;
}

/* 头部区域 */
.header-section {
  text-align: center;
  margin-bottom: 80rpx;
}

.mini-logo {
  width: 120rpx;
  height: 100rpx;
  margin-bottom: 30rpx;
  border-radius: 12rpx;
  box-shadow: 0 6rpx 20rpx rgba(125, 180, 214, 0.15);
}

.login-title {
  display: block;
  font-size: 42rpx;
  font-weight: 600;
  color: #2E5F8A;
  margin-bottom: 16rpx;
}

.login-subtitle {
  font-size: 26rpx;
  color: #666;
  line-height: 1.4;
}

/* 表单区域 */
.form-section {
  flex: 1;
  margin-bottom: 60rpx;
}

.step-container {
  margin-bottom: 60rpx;
}

.step-header {
  display: flex;
  align-items: center;
  margin-bottom: 40rpx;
}

.step-number {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #7DB4D6, #2E5F8A);
  color: #fff;
  font-size: 24rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
}

.step-title {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
}

/* 输入框组 */
.input-group {
  margin-bottom: 40rpx;
}

.input-wrapper {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10rpx);
  border-radius: 16rpx;
  border: 2rpx solid transparent;
  transition: all 0.3s ease;
}

.input-wrapper:focus-within {
  border-color: #7DB4D6;
  background: rgba(255, 255, 255, 0.9);
}

.phone-input,
.code-input {
  width: 100%;
  height: 88rpx;
  padding: 0 30rpx;
  font-size: 30rpx;
  color: #333;
  background: transparent;
  border: none;
}

.code-wrapper {
  display: flex;
  align-items: center;
}

.code-input {
  flex: 1;
}

.send-code-btn {
  width: 160rpx;
  height: 64rpx;
  margin-right: 12rpx;
  border-radius: 32rpx;
  background: linear-gradient(135deg, #7DB4D6, #2E5F8A);
  color: #fff;
  font-size: 24rpx;
  border: none;
  transition: all 0.3s ease;
}

.send-code-btn.btn-disabled {
  background: #ccc;
  color: #999;
}

.send-code-text {
  font-size: 24rpx;
}

.input-error {
  border-color: #ff4757 !important;
}

.error-text {
  font-size: 22rpx;
  color: #ff4757;
  margin-top: 12rpx;
  margin-left: 30rpx;
}

/* 按钮样式 */
.wx-auth-btn,
.login-btn {
  width: 100%;
  height: 96rpx;
  border-radius: 48rpx;
  font-size: 30rpx;
  font-weight: 500;
  border: none;
  transition: all 0.3s ease;
  margin-bottom: 30rpx;
}

.wx-auth-btn {
  background: #07c160;
  color: #fff;
}

.wx-auth-btn:active {
  background: #06ad56;
  transform: scale(0.98);
}

.login-btn {
  background: linear-gradient(135deg, #7DB4D6, #2E5F8A);
  color: #fff;
}

.login-btn:active {
  transform: scale(0.98);
}

.btn-disabled {
  background: #ccc !important;
  color: #999 !important;
}

.btn-text {
  font-size: 30rpx;
  font-weight: 500;
}

/* 提示文字 */
.step-tip {
  text-align: center;
}

.tip-text {
  font-size: 24rpx;
  color: #999;
}

/* 状态消息 */
.status-message {
  padding: 24rpx 30rpx;
  border-radius: 12rpx;
  margin-bottom: 30rpx;
  text-align: center;
}

.status-message.success {
  background: rgba(7, 193, 96, 0.1);
  border: 1rpx solid rgba(7, 193, 96, 0.3);
}

.status-message.error {
  background: rgba(255, 71, 87, 0.1);
  border: 1rpx solid rgba(255, 71, 87, 0.3);
}

.status-text {
  font-size: 26rpx;
}

.status-message.success .status-text {
  color: #07c160;
}

.status-message.error .status-text {
  color: #ff4757;
}

/* 协议区域 */
.agreement-section {
  text-align: center;
  padding-bottom: 60rpx;
}

.agreement-text {
  font-size: 22rpx;
  color: #999;
  line-height: 1.6;
}

.agreement-link {
  color: #7DB4D6;
  text-decoration: underline;
}

/* 响应式调整 */
@media screen and (max-width: 350px) {
  .login-content {
    padding: 0 30rpx;
  }
  
  .login-title {
    font-size: 38rpx;
  }
  
  .mini-logo {
    width: 100rpx;
    height: 80rpx;
  }
}
</style>
