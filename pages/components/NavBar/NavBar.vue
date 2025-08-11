<template>
  <view class="navbar-container" :style="{ height: totalHeight + 'px' }">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>
    
    <view class="capsule-area" :style="{ height: capsuleAreaHeight + 'px' }">
      <text v-if="showBack" class="back" @click="goBack"> 返回 </text>
    </view>
    
    <view class="navbar-content">
      <view class="navbar-left">
        <img 
        class="logo"
        src="https://sns-poki-1251524319.cos.ap-shanghai.myqcloud.com/slytherin/58f02e08e90c48b182ad0d6d1b517437.png" alt="logo" />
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
    
    <view class="navbar-border"></view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, defineExpose, nextTick } from 'vue'

// 响应式数据
const currentDate = ref('')
const statusBarHeight = ref(0)
const capsuleAreaHeight = ref(44)
const contentHeight = ref(50)
const totalHeight = ref(100)
const showBack = ref(false) // 【关键修改】控制返回按钮的显示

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
    capsuleAreaHeight.value = menuButtonInfo.bottom - statusBarHeight.value
    contentHeight.value = 50
    totalHeight.value = statusBarHeight.value + capsuleAreaHeight.value + contentHeight.value + 2
  } else {
    capsuleAreaHeight.value = 44
    contentHeight.value = 50
    totalHeight.value = statusBarHeight.value + capsuleAreaHeight.value + contentHeight.value + 2
  }
  // #endif
  
  // #ifndef MP-WEIXIN
  capsuleAreaHeight.value = 44
  contentHeight.value = 50
  totalHeight.value = statusBarHeight.value + capsuleAreaHeight.value + contentHeight.value + 2
  // #endif
}

// 【关键修改】检查是否需要显示返回按钮
const checkShowBack = () => {
    // 不需要返回按钮的页面路径列表
    const noBackButtonPages = [
        'pages/index/index',
        'pages/login/index',
        'pages/welcome/index'
    ];
    
    const pages = getCurrentPages();
    if (pages && pages.length > 0) {
        const currentPage = pages[pages.length - 1];
        // 如果当前页面不是页面栈的第一个，且不在不显示按钮的列表中
        showBack.value = pages.length > 0 && !noBackButtonPages.includes(currentPage.route);
    } else {
        showBack.value = false;
    }
};

// 【关键修改】返回上一个页面的函数
const goBack = () => {
    // 使用 uni.navigateBack 返回上一个页面
    uni.navigateBack({
        delta: 1,
        fail: () => {
            // 如果返回失败（如页面栈只有一页），则回到首页
            uni.reLaunch({
                url: '/pages/index/index'
            });
        }
    });
};

onMounted(() => {
  getCurrentDate()
  getSystemInfo()
  nextTick(() => {
    checkShowBack();
  });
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
  overflow: hidden;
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
  background-color: #f5f5f5;
}

.title-container {
  display: flex;
  align-items: center;
}

.title-letter {
  font-size: 30rpx;
  font-weight: 600;
  line-height: 1;
}

.letter-s {
  color: #F39C12;
}

.letter-e1 {
  color: #5DADE2;
}

.letter-e2 {
  color: #58D68D;
}

.letter-c {
  color: #3498DB;
}

.letter-o {
  color: #F39C12;
}

.letter-d {
  color: #5DADE2;
}

.letter-e3 {
  color: #58D68D;
}

.letter-r {
  color: #3498DB;
}

.date {
  font-size: 26rpx;
  color: #666666;
}
</style>