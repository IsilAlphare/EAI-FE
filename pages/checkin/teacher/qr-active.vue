<template>
  <view class="teacher-container">
    <NavBar ref="navBarRef" title="二维码签到" :showBack="true"/>
    <view class="content-wrapper" :style="contentWrapperStyle">
      <view class="teacher-card">
        <view class="header-content">
          <text class="title">二维码签到</text>
        </view>
        <view class="qr-code-area">
          <tki-qrcode
            v-if="qrVal"
            cid="qrcode-canvas"
            :val="qrVal"
            :size="180"
            unit="rpx"
            :loadMake="true"
            :onval="true"
            background="#ffffff"
            foreground="#000000"
          />
          <text v-else class="tip">正在生成二维码...</text>
          <text class="tip">让学生扫描此码进行签到</text>
        </view>
        <view class="status-preview">
            <!-- 【无变化】数据源依然是 store -->
            <text>已签到: {{ checkinStore.checkedInCount }}/{{ checkinStore.session.totalStudentCount }}</text>
        </view>
        <button class="update-button" @click="goBackToIndex">查看签到详情</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue' // 【新增】onUnmounted
import NavBar from '@/pages/components/NavBar/NavBar.vue'
import { useCheckinStore } from '@/store/checkin'
import { onReady, onShow, onHide } from '@dcloudio/uni-app' // 【新增】onShow, onHide
import TkiQrcode from '@/components/tki-qrcode/tki-qrcode.vue'

// --- NavBar 相关的代码保持不变 ---
const navBarRef = ref(null)
const navHeight = ref(88)
const contentWrapperStyle = computed(() => ({ paddingTop: `${navHeight.value}px` }))
onMounted(() => {
  watch(() => navBarRef.value?.totalNavHeight, (val) => { if (val) navHeight.value = val }, { immediate: true })
})
// ---

const checkinStore = useCheckinStore()
const qrVal = ref('')
const timer = ref(null) // 【新增】轮询定时器

// 【改造】不再需要 regenerateQrCode 函数

const goBackToIndex = () => {
    // 使用 reLaunch 确保主页能正确刷新并开始轮询
    uni.reLaunch({ url: '/pages/checkin/teacher/index' })
}

// 【新增】开始轮询获取签到状态
const startPolling = () => {
  stopPolling() // 先停止旧的，防止重复
  checkinStore.fetchCheckinStatus() // 立即获取一次
  timer.value = setInterval(() => {
    checkinStore.fetchCheckinStatus()
  }, 5000) // 每5秒一次
}

// 【新增】停止轮询
const stopPolling = () => {
  if (timer.value) {
    clearInterval(timer.value)
    timer.value = null
  }
}

// 【改造】onReady, 页面准备好时设置二维码
onReady(() => {
  // 从 store 中获取二维码内容
  const qrCodeContent = checkinStore.session.code
  if (checkinStore.session.isActive && qrCodeContent) {
    qrVal.value = qrCodeContent
  } else {
    // 如果 store 中没有签到信息，说明是异常进入，提示并返回
    uni.showToast({ title: '签到信息无效', icon: 'none', duration: 1500, mask: true });
    setTimeout(() => uni.navigateBack(), 1500);
  }
})

// 【新增】页面显示时开始轮询，隐藏时停止
onShow(() => {
    if (checkinStore.session.isActive) {
        startPolling()
    }
})

onHide(() => {
    stopPolling()
})

// 【新增】组件卸载时也要确保清除定时器
onUnmounted(() => {
    stopPolling()
})

</script>


<style scoped>
.teacher-container { 
  min-height: 100vh; 
  background-color: #f5f5f7; 
}
.content-wrapper { 
  padding: 20rpx 30rpx; 
  box-sizing: border-box; 
}
.teacher-card { 
  width: 100%; 
  background-color: #fff; 
  border-radius: 20rpx; 
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08); 
  padding: 40rpx; 
  box-sizing: border-box; 
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  border-top: 8rpx solid #7DB4D6; 
}
.header-content { 
  text-align: center; 
  width: 100%; 
}
.title { 
  font-size: 48rpx; 
  font-weight: 600; 
}
.qr-code-area { 
  margin-top: 60rpx; 
  text-align: center;
  /* 为 tki-qrcode 组件预留空间 */
  width: 400rpx;
  height: 400rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.qr-code-area .tip { 
  display: block; 
  margin-top: 20rpx; 
  color: #999; 
  font-size: 26rpx; 
}
.status-preview { 
  margin-top: 40rpx; 
  background: #f5f5f7; 
  padding: 15rpx 30rpx; 
  border-radius: 30rpx; 
  color: #666; 
  font-size: 28rpx; 
}
.update-button { 
  width: 100%; 
  height: 90rpx; 
  line-height: 90rpx; 
  background-color: #fff; 
  color: #7DB4D6; 
  border: 1px solid #7DB4D6; 
  border-radius: 45rpx; 
  margin-top: 60rpx; 
  font-size: 32rpx; 
}
.update-button:active { 
  background-color: #f0f8ff; 
}
</style>
