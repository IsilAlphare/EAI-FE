<template>
  <view class="teacher-container">
    <NavBar ref="navBarRef" title="数字签到设置" :showBack="true"/>
    <view class="content-wrapper" :style="contentWrapperStyle">
      <view class="teacher-card">
        <view class="header-content"><text class="title">数字签到</text></view>
        <view class="code-input-area">
          <text class="area-label">指定4位签到数字</text>
          <view class="code-inputs">
            <input v-for="(item, index) in numberCode" :key="index" v-model="numberCode[index]" type="number" maxlength="1"/>
          </view>
		  <button class="random-button" style="color: firebrick;" >重要：mock测试时请固定输入 2025</button>
          <button class="random-button" @click="generateRandomCode">随机生成</button>
        </view>
        <button class="start-button" :disabled="!isCodeValid" @click="startNumberCheckin">开始签到</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import NavBar from '@/pages/components/NavBar/NavBar.vue'
import { useCheckinStore } from '@/store/checkin'

const navBarRef = ref(null)
const navHeight = ref(88)
const contentWrapperStyle = computed(() => ({ paddingTop: `${navHeight.value}px` }))
onMounted(() => {
  watch(() => navBarRef.value?.totalNavHeight, (val) => { if (val) navHeight.value = val }, { immediate: true })
})

const checkinStore = useCheckinStore()
const numberCode = ref(['', '', '', ''])
const isCodeValid = computed(() => numberCode.value.every(c => c !== '' && !isNaN(c)))

const generateRandomCode = () => {
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += Math.floor(Math.random() * 10)
  }
  numberCode.value = code.split('')
}

// 【改造】startNumberCheckin 函数
const startNumberCheckin = () => {
  if (!isCodeValid.value) return;
  const code = numberCode.value.join('');

  uni.showLoading({ title: '正在创建...' });

  // 调用改造后的 action，传入 method 和 code
  checkinStore.createCheckin({ method: 'number', code: code })
    .then(() => {
      // 创建成功后，签到信息已存入 store，返回教师主页显示
      uni.reLaunch({ url: '/pages/checkin/teacher/index' });
    })
    .catch(() => {
      // 失败提示由 request.ts 自动处理
    })
    .finally(() => {
      uni.hideLoading();
    });
}
</script>

<style scoped>
.teacher-container { min-height: 100vh; background-color: #f5f5f7; }
.content-wrapper { padding: 20rpx 30rpx; box-sizing: border-box; }
.teacher-card { width: 100%; background-color: #fff; border-radius: 20rpx; box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08); padding: 40rpx; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; border-top: 8rpx solid #7DB4D6; }
.header-content { text-align: center; width: 100%; }
.title { font-size: 48rpx; font-weight: 600; }
.code-input-area { margin-top: 80rpx; text-align: center; }
.area-label { font-size: 28rpx; color: #999; }
.code-inputs { display: flex; gap: 20rpx; margin-top: 30rpx; justify-content: center; }
.code-inputs input { width: 100rpx; height: 120rpx; border: 1px solid #ccc; border-radius: 12rpx; text-align: center; font-size: 48rpx; font-weight: bold; }
.random-button { background-color: transparent; color: #7DB4D6; border: none; margin-top: 40rpx; font-size: 28rpx; padding: 0; line-height: 1.5; }
.random-button::after { border: none; }
.start-button { width: 100%; height: 90rpx; line-height: 90rpx; background-color: #7DB4D6; color: #fff; border-radius: 45rpx; margin-top: 80rpx; font-size: 32rpx; }
.start-button[disabled] { background-color: #ccc; }
</style>
