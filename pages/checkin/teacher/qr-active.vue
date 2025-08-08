<template>
  <view class="teacher-container">
    <NavBar ref="navBarRef" title="二维码签到" :showBack="true"/>
    <view class="content-wrapper" :style="contentWrapperStyle">
      <view class="teacher-card">
        <view class="header-content">
          <text class="title">二维码签到</text>
        </view>
        <view v-if="checkinStore.session.isActive" class="qr-code-area">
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
          <text class="tip">正在创建签到中...</text>
          <view class="loading-animation"></view>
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
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import NavBar from '@/pages/components/NavBar/NavBar.vue'
import { useCheckinStore } from '@/store/checkin'
import { useUserStore } from '@/store/user'
import { onReady, onShow, onHide, onLoad } from '@dcloudio/uni-app'
import TkiQrcode from '@/components/tki-qrcode/tki-qrcode.vue'
import { getQrCodeContentApi } from '@/api/checkin';
import { useCheckinConfigStore } from '@/store/checkin-config';

const navBarRef = ref(null)
const navHeight = ref(88)
const contentWrapperStyle = computed(() => ({ paddingTop: `${navHeight.value}px` }))
onMounted(() => {
  watch(() => navBarRef.value?.totalNavHeight, (val) => { if (val) navHeight.value = val }, { immediate: true })
})

const checkinStore = useCheckinStore()
const userStore = useUserStore()
const configStore = useCheckinConfigStore();
const timer = ref<number | null>(null)

const startQrCheckin = async () => {
  const { courseId, classIds, teacherId } = configStore.config;

  if (!teacherId || !classIds || classIds.length === 0) {
     uni.showToast({ title: '参数缺失，请重新发起签到', icon: 'none' });
     setTimeout(() => uni.reLaunch({ url: '/pages/checkin/teacher/index' }), 1500);
     return;
  }
  
  uni.showLoading({ title: '正在创建签到...' });

  try {
    await checkinStore.createCheckin({
      method: 'qr',
      teacherId: String(teacherId),
      courseId: courseId,
      classIds: classIds,
      code: null,
    });
    
    uni.hideLoading();
    uni.showToast({ title: '签到任务发起成功', icon: 'success' });
    
    // 如果创建成功，自动开始轮询
    startPolling();
  } catch (error) {
    uni.hideLoading();
    console.error('发起签到失败:', error);
    uni.showToast({ title: '创建签到失败，请稍后重试', icon: 'none' });
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/checkin/teacher/index' });
    }, 1500);
  }
};


const startPolling = () => {
  stopPolling()
  if (checkinStore.session.isActive && checkinStore.session.signTaskId) {
    checkinStore.fetchCheckinStatus()
    timer.value = setInterval(() => { checkinStore.fetchCheckinStatus(); }, 5000) as unknown as number;
  }
}
const stopPolling = () => {
  if (timer.value) { clearInterval(timer.value); timer.value = null; }
}

onLoad((options: any) => {
  // 检查是否有活跃签到，如果有，就直接从 store 恢复状态
  if (checkinStore.session.isActive && checkinStore.session.method === 'qr') {
      startPolling();
  } else {
      // 否则，从配置 store 获取参数，发起新的签到
      const { courseId, classIds, teacherId, method } = configStore.config;

      if (teacherId === null || teacherId === undefined || classIds.length === 0 || method === null) {
          uni.showToast({ title: '参数缺失，请重新发起签到', icon: 'none' });
          setTimeout(() => uni.reLaunch({ url: '/pages/checkin/teacher/index' }), 1500);
          return;
      }
      startQrCheckin();
  }
});

onShow(() => {
  // 页面显示时，如果已有活跃签到，则开启轮询
  if (checkinStore.session.isActive && checkinStore.session.method === 'qr') {
    startPolling();
  }
})

onHide(() => { stopPolling(); })
onUnmounted(() => { stopPolling(); })

const endCheckinConfirm = () => {
  uni.showModal({
    title: '确认',
    content: '确定要结束本次签到吗？',
    success: (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '正在结束...' });
        checkinStore.endCheckin().finally(() => {
          uni.hideLoading();
          if (timer.value) { clearInterval(timer.value); timer.value = null; }
          uni.redirectTo({ url: '/pages/checkin/teacher/index' });
        });
      }
    }
  });
};
</script>

<style scoped>
/* 样式保持不变 */
.teacher-container { min-height: 100vh; background-color: #f5f5f7; }
.content-wrapper { padding: 20rpx 30rpx; box-sizing: border-box; }
.teacher-card { width: 100%; background-color: #fff; border-radius: 20rpx; box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08); padding: 40rpx; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; border-top: 8rpx solid #7DB4D6; }
.header-content { text-align: center; width: 100%; }
.title { font-size: 48rpx; font-weight: 600; }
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
  height: 90rpx;
  line-height: 90rpx;
  background-color: #e54d42;
  color: #fff;
  border-radius: 45rpx;
  margin-top: 60rpx;
  font-size: 34rpx;
  box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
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