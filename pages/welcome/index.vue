<template>
  <view class="welcome-container">
    <!-- 简洁背景色块 -->
    <view class="background-decoration">
      <view class="color-blob blob-1"></view>
      <view class="color-blob blob-2"></view>
      <view class="color-blob blob-3"></view>
      <view class="color-blob blob-4"></view>
      <view class="color-blob blob-5"></view>
    </view>

    <!-- 主内容区域 -->
    <view class="welcome-content">
      <!-- 顶部空间 -->
      <view class="top-spacer"></view>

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

      <!-- 产品介绍 - 垂直居中区域 -->
      <view class="description-section">
        <text class="product-name">EAI智能英语教学平台小助手</text>
        <text class="description-text">
          融合AI技术与专业教学理念 \n
          为英语学习提供智能化解决方案
        </text>
      </view>

      <!-- 底部按钮 -->
      <view class="bottom-section">
        <button 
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

const isEntering = ref(false)
const showPlaceholder = ref(false)

// 图片加载错误处理
const onImageError = () => {
  console.log('Logo加载失败，显示占位符')
  showPlaceholder.value = true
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
</script>

<style scoped>
.welcome-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fbff 0%, #e8f4f8 100%);
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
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
  filter: blur(60rpx);
  opacity: 0.3;
  animation: gentleFloat 20s ease-in-out infinite;
}

.blob-1 {
  width: 300rpx;
  height: 300rpx;
  background: #F0AD4E;
  top: 10%;
  left: -50rpx;
  animation-delay: 0s;
}

.blob-2 {
  width: 250rpx;
  height: 250rpx;
  background: #7DB4D6;
  top: 30%;
  right: -80rpx;
  animation-delay: -5s;
}

.blob-3 {
  width: 200rpx;
  height: 200rpx;
  background: #5CB85C;
  bottom: 40%;
  left: -40rpx;
  animation-delay: -10s;
}

.blob-4 {
  width: 280rpx;
  height: 280rpx;
  background: #2E5F8A;
  bottom: 10%;
  right: -60rpx;
  animation-delay: -15s;
}

.blob-5 {
  width: 180rpx;
  height: 180rpx;
  background: #F0AD4E;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation-delay: -8s;
}

@keyframes gentleFloat {
  0%, 100% {
    transform: translateY(0) translateX(0) scale(1);
  }
  25% {
    transform: translateY(-30rpx) translateX(20rpx) scale(1.1);
  }
  50% {
    transform: translateY(-10rpx) translateX(-15rpx) scale(0.9);
  }
  75% {
    transform: translateY(20rpx) translateX(10rpx) scale(1.05);
  }
}

/* 主内容 */
.welcome-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 2;
  padding: 0 60rpx;
}

.top-spacer {
  height: 8vh;
}

/* 品牌区域 */
.brand-section {
  text-align: center;
  margin-bottom: 40rpx;
}

.logo-container {
  margin-bottom: 60rpx;
}

.brand-logo {
  width: 280rpx;
  height: 220rpx;
  border-radius: 20rpx;
  box-shadow: 0 12rpx 60rpx rgba(125, 180, 214, 0.15);
  backdrop-filter: blur(10rpx);
  border: 1rpx solid rgba(255, 255, 255, 0.3);
}

.logo-placeholder {
  width: 280rpx;
  height: 220rpx;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba(255, 255, 255, 0.3);
  margin: 0 auto;
  backdrop-filter: blur(20rpx);
  box-shadow: 0 12rpx 60rpx rgba(125, 180, 214, 0.15);
}

.placeholder-text {
  font-size: 24rpx;
  color: #999;
  font-weight: 500;
  letter-spacing: 2rpx;
}

/* 品牌文字 */
.brand-text {
  margin-bottom: 0;
}

.collaboration-line {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 16rpx;
}

.seecoder-letters {
  display: flex;
  align-items: center;
  gap: 2rpx;
}

.letter {
  font-size: 40rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
}

/* SEECODER字母配色 */
.letter-s { color: #F0AD4E; }  /* 橙色 */
.letter-e1 { color: #7DB4D6; } /* 浅蓝色 */
.letter-e2 { color: #5CB85C; } /* 绿色 */
.letter-c { color: #2E5F8A; }  /* 深蓝色 */
.letter-o { color: #F0AD4E; }  /* 橙色 */
.letter-d { color: #7DB4D6; } /* 浅蓝色 */
.letter-e3 { color: #5CB85C; } /* 绿色 */
.letter-r { color: #2E5F8A; }  /* 深蓝色 */

.collaboration-symbol {
  font-size: 28rpx;
  color: #999;
  font-weight: 300;
  margin: 0 12rpx;
}

.brand-nju {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  letter-spacing: 1rpx;
}

/* 描述区域 - 垂直居中 */
.description-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  /* justify-content: center; */
  align-items: center;
  text-align: center;
  gap: 30rpx;
  margin-bottom: 60rpx;
}

.product-name {
  margin-top: 30%;
  font-size: 48rpx;
  color: #666;
  font-weight: 400;
  letter-spacing: 0.5rpx;
  line-height: 1.4;
}

.description-text {
  margin-top: 10%;
  font-size: 32rpx;
  color: #5a6c7d;
  line-height: 1.6;
  font-weight: 300;
  letter-spacing: 0.5rpx;
}

/* 底部区域 */
.bottom-section {
  padding-bottom: 80rpx;
}

.enter-btn {
  width: 100%;
  height: 100rpx;
  border-radius: 50rpx;
  background: linear-gradient(135deg, #7DB4D6 0%, #2E5F8A 100%);
  color: #fff;
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  box-shadow: 0 6rpx 24rpx rgba(125, 180, 214, 0.3);
  transition: all 0.3s ease;
  margin-bottom: 40rpx;
}

.enter-btn:active {
  transform: translateY(1rpx);
  box-shadow: 0 4rpx 16rpx rgba(125, 180, 214, 0.4);
}

.enter-btn[loading] {
  opacity: 0.7;
}

.btn-text {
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
    font-size: 36rpx;
  }
  
  .brand-nju {
    font-size: 32rpx;
  }
  
  .brand-logo,
  .logo-placeholder {
    width: 240rpx;
    height: 190rpx;
  }
  
  .description-text {
    font-size: 28rpx;
  }
}
</style>
