<template>
  <view class="navbar-container" :style="{ height: totalHeight + 'px' }">
    <!-- 状态栏占位 -->
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>
    
    <!-- 胶囊区域占位 -->
    <view class="capsule-area" :style="{ height: capsuleAreaHeight + 'px' }">
		<text v-if="!isHomePage" class="back" @click="goHome"> 返回 </text>
	</view>
    
    <!-- 导航栏内容 - 显示在胶囊下方 -->
    <view class="navbar-content">
      <view class="navbar-left">
		<img 
		class="logo"
		src="https://sns-poki-1251524319.cos.ap-shanghai.myqcloud.com/slytherin/58f02e08e90c48b182ad0d6d1b517437.png" alt="logo" />
        <!-- 彩色SEECODER标题 -->
		<view class="title-container">
		  <text class="title-letter letter-s">S</text>
		  <text class="title-letter letter-e1">E</text>
		  <text class="title-letter letter-e2">E</text>
		  <text class="title-letter letter-c">C</text>
		  <text class="title-letter letter-o">O</text>
		  <text class="title-letter letter-d">D</text>
		  <text class="title-letter letter-e3">E</text>
		  <text class="title-letter letter-r">R</text>
		</view>
      </view>
      <view class="date">{{ currentDate }}</view>
    </view>
    
    <!-- 底部分割线 -->
    <view class="navbar-border"></view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'

// 响应式数据
const currentDate = ref('')
const statusBarHeight = ref(0)
const capsuleAreaHeight = ref(44) // 胶囊区域高度
const contentHeight = ref(50) // 内容区域高度
const totalHeight = ref(100) // 总高度
const isHomePage = ref(false)

// 获取当前日期
const getCurrentDate = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const day = now.getDate()
  currentDate.value = `${year}年${month}月${day}日`
}

// 获取系统信息和胶囊信息
const getSystemInfo = () => {
  const systemInfo = uni.getSystemInfoSync()
  statusBarHeight.value = systemInfo.statusBarHeight || 0
  
  // 获取胶囊按钮信息（仅微信小程序有效）
  // #ifdef MP-WEIXIN
  if (uni.getMenuButtonBoundingClientRect) {
    const menuButtonInfo = uni.getMenuButtonBoundingClientRect()
    console.log('胶囊按钮信息:', menuButtonInfo)
    
    // 胶囊区域高度 = 胶囊底部位置 - 状态栏高度
    capsuleAreaHeight.value = menuButtonInfo.bottom - statusBarHeight.value
    // 内容区域高度保持固定
    contentHeight.value = 50
    // 总高度 = 状态栏 + 胶囊区域 + 内容区域 + 边框
    totalHeight.value = statusBarHeight.value + capsuleAreaHeight.value + contentHeight.value + 2
  } else {
    // 非微信小程序的默认高度
    capsuleAreaHeight.value = 44
    contentHeight.value = 50
    totalHeight.value = statusBarHeight.value + capsuleAreaHeight.value + contentHeight.value + 2
  }
  // #endif
  
  // #ifndef MP-WEIXIN
  // 其他平台的默认高度
  capsuleAreaHeight.value = 44
  contentHeight.value = 50
  totalHeight.value = statusBarHeight.value + capsuleAreaHeight.value + contentHeight.value + 2
  // #endif
}
// 1. 检查当前页面是否为首页
const checkIfHomePage = () => {
  const pages = getCurrentPages()
  // 如果页面栈不存在或为空，则默认为首页
  if (!pages || pages.length === 0) {
    isHomePage.value = true
    return
  }
  // 获取当前页面实例
  const currentPage = pages[pages.length - 1]
  // 判断当前页面的路由是否为首页路径
  // 请确保你的首页路径是 'pages/index/index'
  isHomePage.value = currentPage.route === 'pages/index/index'
}

// 2. 修改点击事件，统一返回首页
const goHome = () => {
  uni.reLaunch({
    url: '/pages/index/index'
  })
}

onMounted(() => {
  getCurrentDate()
  getSystemInfo()
  checkIfHomePage()
})

// 暴露总高度给父组件使用
defineExpose({
  totalNavHeight: totalHeight
})
</script>

<style scoped>
.navbar-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 999;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  border-bottom-left-radius: 30rpx;
  border-bottom-right-radius: 30rpx;
  overflow: hidden; /* 防止子元素溢出圆角 */
}

.status-bar {
  background-color: #ffffff;
  flex-shrink: 0;
}

.capsule-area {
  display: flex;
  align-items: center;
  background-color: #ffffff;
  flex-shrink: 0;
  /* 这个区域为胶囊按钮预留空间 */
}
.back {
  font-size: 36rpx;
  color: #999999;
  font-weight: bold;
  margin-left: 28rpx;
}

.navbar-content {
  height: 50px;
  padding: 0 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #ffffff;
  flex-shrink: 0;
}

.navbar-border {
  height: 2rpx;
  background-color: #e0e0e0;
  border-bottom-left-radius: 20rpx;
  border-bottom-right-radius: 20rpx;
  /* flex-shrink: 0; */
  /* overflow: hidden; */
}

.navbar-left {
  display: flex;
  align-items: center;
}

.logo {
  width: 64rpx;
  height: 64rpx;
  border-radius: 6rpx;
  margin-right: 12rpx;
  background-color: #f5f5f5; /* 加载时的背景色 */
}

/* 彩色标题样式 */
.title-container {
  display: flex;
  align-items: center;
}

.title-letter {
  font-size: 30rpx;
  font-weight: 600;
  line-height: 1;
}

/* 每个字母的颜色 */
.letter-s {
  color: #F39C12; /* 橙色 */
}

.letter-e1 {
  color: #5DADE2; /* 浅蓝色 */
}

.letter-e2 {
  color: #58D68D; /* 绿色 */
}

.letter-c {
  color: #3498DB; /* 深蓝色 */
}

.letter-o {
  color: #F39C12; /* 橙色 */
}

.letter-d {
  color: #5DADE2; /* 浅蓝色 */
}

.letter-e3 {
  color: #58D68D; /* 绿色 */
}

.letter-r {
  color: #3498DB; /* 深蓝色 */
}

.date {
  font-size: 26rpx;
  color: #666666;
}
</style>
