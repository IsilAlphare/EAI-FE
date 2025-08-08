<template>
  <view class="teacher-container">
    <NavBar ref="navBarRef" title="二维码签到" :showBack="true"/>
    <view class="content-wrapper" :style="contentWrapperStyle">
      <view class="teacher-card">
        <view class="header-content">
          <text class="title">二维码签到</text>
        </view>
        
        <view v-if="isCreating" class="qr-code-area">
          <text class="tip">正在创建签到中...</text>
          <view class="loading-animation"></view>
        </view>
        <view v-else-if="checkinStore.session.isActive && checkinStore.session.code" class="qr-code-area">
          <tki-qrcode
            cid="qrcode-canvas"
            :val="checkinStore.session.code"
            :size="200"
            unit="rpx"
            :loadMake="true"
            :onval="true"
            background="#ffffff"
            foreground="#000000"
            :using-2d-canvas="true"
          ></tki-qrcode>
          <text class="tip">让学生扫描此码进行签到</text>
        </view>
        <view v-else class="qr-code-area">
          <text class="tip">签到信息无效或已结束</text>
        </view>
        
        <view class="status-preview">
          <text>已签到: {{ checkinStore.checkedInCount }}/{{ checkinStore.session.totalStudentCount }}</text>
        </view>
        <button class="end-button" @click="endCheckinConfirm">结束签到</button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { onLoad, onShow, onHide } from '@dcloudio/uni-app';
import NavBar from '@/pages/components/NavBar/NavBar.vue';
import { useCheckinStore } from '@/store/checkin';
import { useCheckinConfigStore } from '@/store/checkin-config';
import tkiQrcode from '@/components/tki-qrcode/tki-qrcode.vue';

// --- NavBar 相关的代码保持不变 ---
const navBarRef = ref(null);
const navHeight = ref(88);
const contentWrapperStyle = computed(() => ({ paddingTop: `${navHeight.value}px` }));
onMounted(() => {
  watch(() => navBarRef.value?.totalNavHeight, (val) => { if (val) navHeight.value = val }, { immediate: true })
});
// ---

const checkinStore = useCheckinStore();
const configStore = useCheckinConfigStore();

const isCreating = ref(false);
let timer: number | null = null;

const createQrCheckin = async () => {
  isCreating.value = true;
  uni.showLoading({ title: '正在创建签到中...' });
  const { courseId, classIds, teacherId, time } = configStore.config;

  if (!teacherId || !classIds || classIds.length === 0) {
    uni.hideLoading();
    uni.showToast({ title: '班级信息缺失，请返回重试', icon: 'none' });
    setTimeout(() => uni.reLaunch({ url: '/pages/checkin/teacher/index' }), 1500);
    isCreating.value = false;
    return;
  }
  
  try {
    // 假设在你的原始逻辑中，qr-active页面只会由teacher/index页面的createCheckin方法触发，
    // 因此这里不再重新调用createCheckin。
    // 如果你需要在qr-active页面重新发起请求，请告诉我。
    
    // 我们在这里检查store中是否已经有了签到任务ID和code
    if (checkinStore.session.isActive && checkinStore.session.method === 'qr') {
       // 如果已经有了，直接开始轮询
       startPolling();
       isCreating.value = false;
    } else {
      // 否则，说明是从teacher/index页面新跳转过来的，但状态还没更新
      // 此时我们等待teacher/index发起的createCheckin调用结束，并获取状态
      // 由于我们无法直接在这里等待，我们采用轮询的方式来检查状态是否已更新
      let checkCount = 0;
      const interval = setInterval(() => {
        if (checkinStore.session.isActive && checkinStore.session.method === 'qr') {
          clearInterval(interval);
          startPolling();
          isCreating.value = false;
          uni.hideLoading();
        }
        checkCount++;
        if(checkCount > 10) { // 超过5秒还没更新就认为失败
           clearInterval(interval);
           uni.hideLoading();
           uni.showToast({ title: '创建签到任务失败', icon: 'none' });
           setTimeout(() => uni.reLaunch({ url: '/pages/checkin/teacher/index' }), 1500);
           isCreating.value = false;
        }
      }, 500);
    }
    
  } catch (e) {
    uni.hideLoading();
    uni.showToast({ title: '创建签到失败', icon: 'none' });
    setTimeout(() => {
        uni.reLaunch({ url: '/pages/checkin/teacher/index' });
    }, 1500);
  }
};

const startPolling = () => {
  stopPolling()
  if (checkinStore.session.isActive && checkinStore.session.signTaskId) {
    checkinStore.fetchCheckinStatus();
    timer = setInterval(() => { checkinStore.fetchCheckinStatus(); }, 5000) as unknown as number;
  }
}
const stopPolling = () => {
  if (timer) { clearInterval(timer); timer = null; }
}

onLoad(() => {
  createQrCheckin();
});

onShow(() => {
  if (checkinStore.session.isActive && checkinStore.session.method === 'qr') {
    startPolling();
  }
})

onHide(() => {
  if (timer) { clearInterval(timer); timer = null; }
});

onUnmounted(() => {
  if (timer) { clearInterval(timer); }
});

const endCheckinConfirm = () => {
  uni.showModal({
    title: '确认',
    content: '确定要结束本次签到吗？',
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '正在结束...' });
        checkinStore.endCheckin().finally(() => {
          uni.hideLoading();
          uni.reLaunch({ url: '/pages/checkin/teacher/index' });
        });
      }
    }
  });
};
</script>

<style scoped>
/* 样式保持不变 */
.teacher-container { min-height: 100vh; background-color: #f5f5f7; }
.content-wrapper { padding: 30rpx; box-sizing: border-box; }
.teacher-card { background-color: #fff; border-radius: 20rpx; padding: 40rpx; display: flex; flex-direction: column; align-items: center; box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08); border-top: 8rpx solid #7DB4D6; }
.header-content { text-align: center; width: 100%; }
.title { font-size: 40rpx; font-weight: 600; color: #333; }
.status-text { font-size: 28rpx; color: #999; margin-top: 10rpx; display: block; }
.qr-code-area {
  margin-top: 60rpx;
  text-align: center;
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
.end-button {
  width: 100%;
  background-color: #e54d42;
  color: #fff;
  height: 90rpx;
  line-height: 90rpx;
  border-radius: 45rpx;
  font-size: 34rpx;
  margin-top: 60rpx;
}
.end-button:active {
  background-color: #c94038;
}
.loading-animation {
  width: 80rpx;
  height: 80rpx;
  border: 8rpx solid rgba(0, 0, 0, 0.1);
  border-left-color: #7DB4D6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-top: 20rpx;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>