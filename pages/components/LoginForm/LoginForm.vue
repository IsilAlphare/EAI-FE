<template>
  <view class="login-container">
    <view class="login-form">
      <!-- 标题 -->
      <view class="form-header">
        <text class="form-title">手机号登录</text>
        <text class="form-subtitle">输入手机号，获取验证码登录</text>
      </view>

      <!-- 手机号输入 -->
      <view class="input-group">
        <view class="input-wrapper">
          <text class="input-icon">📱</text>
          <input 
            class="input-field" 
            placeholder="请输入11位手机号" 
            type="number" 
			minlength="11"
            maxlength="11"
            v-model="loginForm.phone"
            @input="onPhoneInput"
          />
        </view>
        <view v-if="phoneError" class="error-tip">{{ phoneError }}</view>
      </view>

      <!-- 验证码输入 -->
      <view class="input-group">
        <view class="input-wrapper code-wrapper">
          <text class="input-icon">🔢</text>
          <input 
            class="input-field code-input" 
            placeholder="请输入6位验证码" 
            type="number" 
            maxlength="6"
            v-model="loginForm.smsCode"
          />
          <button 
            class="sms-btn"
            @click="sendSmsCode"
            :disabled="!canSendSms || smsCountdown > 0 || sendingCode"
          >
            <text class="sms-btn-text">
              {{ sendingCode ? '发送中...' : (smsCountdown > 0 ? `${smsCountdown}s` : '获取验证码') }}
            </text>
          </button>
        </view>
        <view v-if="codeError" class="error-tip">{{ codeError }}</view>
      </view>

      <!-- 登录按钮 -->
      <button 
        class="login-btn"
        @click="handleSmsLogin"
        :disabled="!canLogin || isLogging"
      >
        <text class="btn-text">{{ isLogging ? '登录中...' : '登录' }}</text>
      </button>

      <!-- 首次登录提示 -->
      <view class="notice">
        <text class="notice-text">首次登录将自动创建账号</text>
        <!-- <text class="notice-text">登录即表示同意用户协议与隐私政策</text> -->
      </view>

      <!-- 开发测试区域 -->
      <!-- <view v-if="isDev" class="dev-area"> -->
	  <view class="dev-area">
        <text class="dev-title" @click="handleDev">🧪 开发测试</text>
		<text class="dev-tip">学生测试账号：18912345678</text>
		<text class="dev-tip">教师测试账号：18987654321</text>
        <text class="dev-tip">测试验证码：123456</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { request } from '@/utils/request.ts';
import { ref, computed, defineEmits, onMounted } from 'vue'

const emit = defineEmits(['loginSuccess'])

// 响应式数据
const isLogging = ref(false)
const sendingCode = ref(false)
const smsCountdown = ref(0)
const phoneError = ref('')
const codeError = ref('')
const isDev = ref(false)

const loginForm = ref({
  phone: '',
  smsCode: ''
})

// 检测开发环境
onMounted(() => {
  const systemInfo = uni.getSystemInfoSync()
  isDev.value = systemInfo.platform === 'devtools'
})

// 计算属性
const canSendSms = computed(() => {
  return /^1[3-9]\d{9}$/.test(loginForm.value.phone)
})

const canLogin = computed(() => {
  return canSendSms.value && loginForm.value.smsCode.length === 6
})

// 手机号输入处理
const onPhoneInput = (e) => {
  let value = e.detail.value.replace(/\D/g, '')
  if (value.length > 11) {
    value = value.slice(0, 11)
  }
  loginForm.value.phone = value
  
  // 清除错误提示
  phoneError.value = ''
  
  // 实时验证
  if (value.length === 11 && !/^1[3-9]\d{9}$/.test(value)) {
    phoneError.value = '请输入正确的手机号'
  }
}

// 发送短信验证码
const sendSmsCode = async () => {
  if (!canSendSms.value) {
    phoneError.value = '请输入正确的手机号'
    return
  }
  
  sendingCode.value = true
  phoneError.value = ''
  
  try {
    const data = await request({
	  method: 'POST',
	  url: '/auth/sms-code',
	  data: {
		phone: loginForm.value.phone
	  }
	});
    
    uni.showToast({
	  title: '验证码已发送',
	  icon: 'success'
	});
	startCountdown();
	
	console.log('Mock的验证码是:', data.smsCode);
    } catch (error) {
        // request 封装里已经处理了弹窗，这里可以只在控制台打印错误
        console.error('发送验证码失败:', error);
        phoneError.value = error.message || '发送失败，请重试';
      } finally {
        sendingCode.value = false;
      }
    };

// 验证码登录
const handleSmsLogin = async () => {
  if (!canLogin.value) return
  
  isLogging.value = true
  codeError.value = ''
  
  try {
    // 调用登录API
    const resultData = await request({
      method: 'POST',
      url: '/auth/sms-login',
      data: {
        phone: loginForm.value.phone,
        smsCode: loginForm.value.smsCode
      }
    });
    
    // 这里的 resultData 就是Apifox中定义的 data 字段内容
    // { token, userInfo, loginType }
    console.log('登录成功，获取到的数据:', resultData);
    
    // 触发父组件的事件，将整个 resultData 传递过去
    emit('loginSuccess', resultData);
    
  } catch (error) {
    console.error('登录失败:', error);
    codeError.value = error.message || '登录失败，请重试';
  } finally {
    isLogging.value = false;
  }
};

// 倒计时
const startCountdown = () => {
  smsCountdown.value = 60
  const timer = setInterval(() => {
    smsCountdown.value--
    if (smsCountdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

//开发体验：跳过登录，直接首页
const handleDev = () =>{
	uni.navigateTo({
		url: '/pages/index/index'
	})
}

// 暴露方法
defineExpose({
  resetForm: () => {
    loginForm.value = { phone: '', smsCode: '' }
    phoneError.value = ''
    codeError.value = ''
    smsCountdown.value = 0
  }
})
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
}

.login-form {
  width: 100%;
  max-width: 600rpx;
  background: #ffffff;
  border-radius: 24rpx;
  padding: 60rpx 40rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
}

/* 表单头部 */
.form-header {
  text-align: center;
  margin-bottom: 60rpx;
}

.form-title {
  display: block;
  font-size: 48rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 16rpx;
}

.form-subtitle {
  display: block;
  font-size: 28rpx;
  color: #666;
  font-weight: 400;
}

/* 输入框组 */
.input-group {
  margin-bottom: 32rpx;
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: #f8f9fa;
  border-radius: 16rpx;
  padding: 0 24rpx;
  border: 2rpx solid transparent;
  transition: all 0.3s ease;
}

.input-wrapper:focus-within {
  border-color: #98D982;
  background: #ffffff;
  box-shadow: 0 0 0 4rpx rgba(152, 217, 130, 0.15);
}

.input-icon {
  font-size: 32rpx;
  margin-right: 20rpx;
  color: #7BC863;
}

.input-field {
  flex: 1;
  height: 96rpx;
  font-size: 32rpx;
  color: #333;
  background: transparent;
  border: none;
}

.input-field::placeholder {
  color: #999;
}

/* 验证码输入特殊样式 */
.code-wrapper {
  padding-right: 0;
}

.code-input {
  margin-right: 20rpx;
}

.sms-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 24rpx;
  height: 64rpx;
  background: linear-gradient(135deg, #7BC863 0%, #5CB85C 100%);
  border: none;
  border-radius: 12rpx;
  font-size: 24rpx;
  white-space: nowrap;
  transition: all 0.3s ease;
}

.sms-btn:disabled {
  background: #e8e8e8;
}

.sms-btn:disabled .sms-btn-text {
  color: #999;
}

.sms-btn:active:not(:disabled) {
  transform: scale(0.95);
  background: linear-gradient(135deg, #98D982 0%, #7BC863 100%);
}

.sms-btn-text {
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 500;
}

/* 错误提示 */
.error-tip {
  font-size: 24rpx;
  color: #e74c3c;
  margin-top: 8rpx;
  margin-left: 56rpx;
}

/* 登录按钮 */
.login-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 96rpx;
  border-radius: 16rpx;
  background: linear-gradient(135deg, #7BC863 0%, #5CB85C 100%);
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  box-shadow: 0 4rpx 16rpx rgba(152, 217, 130, 0.25);
  transition: all 0.3s ease;
  margin-bottom: 32rpx;
}

.login-btn:active:not(:disabled) {
  transform: translateY(2rpx);
  background: linear-gradient(135deg, #98D982 0%, #7BC863 100%);
  box-shadow: 0 2rpx 8rpx rgba(152, 217, 130, 0.3);
}

.login-btn:disabled {
  opacity: 0.5;
  background: #e8e8e8;
  transform: none;
  box-shadow: none;
}

.login-btn:disabled .btn-text {
  color: #999;
}

.btn-text {
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 500;
}

/* 提示信息 */
.notice {
  text-align: center;
  margin-bottom: 40rpx;
}

.notice-text {
  display: block;
  font-size: 24rpx;
  color: #999;
  line-height: 1.6;
  margin-bottom: 8rpx;
}

/* 开发测试区域 */
.dev-area {
  background: #fff3cd;
  border: 1rpx solid #ffeaa7;
  border-radius: 12rpx;
  padding: 20rpx;
  text-align: center;
  margin-top: 40rpx;
}

.dev-title {
  display: block;
  font-size: 28rpx;
  color: #856404;
  font-weight: bold;
  margin-bottom: 8rpx;
}

.dev-tip {
  display: block;
  font-size: 24rpx;
  color: #856404;
}

/* 响应式调整 */
@media screen and (max-width: 350px) {
  .login-form {
    padding: 40rpx 30rpx;
  }
  
  .form-title {
    font-size: 40rpx;
  }
  
  .input-field {
    font-size: 28rpx;
  }
  
  .sms-btn-text {
    font-size: 20rpx;
  }
}
</style>
