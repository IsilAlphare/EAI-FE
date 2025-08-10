<template>
  <view class="teacher-container">
    <NavBar ref="navBarRef" title="数字签到设置" :showBack="true"/>
    <view class="content-wrapper" :style="contentWrapperStyle">
      <view class="teacher-card">
        <view class="header-content"><text class="title">数字签到</text></view>
        <view class="code-input-area">
          <text class="area-label">指定4位签到数字</text>
          <view class="code-inputs">
            <input
              v-for="(item, index) in numberCode"
              :key="index"
              v-model="numberCode[index]"
              type="number"
              maxlength="1"
              @input="handleInput(index, $event)"
              @focus="handleFocus(index)"
              @keydown.delete="handleDelete(index, $event)"
              :ref="el => inputRefs[index] = el"
            />
          </view>
          <!-- <button class="random-button" style="color: firebrick;">重要：mock测试时请固定输入 2025</button> -->
          <button class="random-button" @click="generateRandomCode">随机生成</button>
        </view>
        <button class="start-button" :disabled="!isCodeValid || isCreatingCheckin" @click="startNumberCheckin">开始签到</button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import NavBar from '@/pages/components/NavBar/NavBar.vue'
import { useCheckinStore } from '@/store/checkin'
import { useUserStore } from '@/store/user'
import { onLoad } from '@dcloudio/uni-app'

const navBarRef = ref(null)
const navHeight = ref(88)
const contentWrapperStyle = computed(() => ({ paddingTop: `${navHeight.value}px` }))
onMounted(() => {
  watch(() => navBarRef.value?.totalNavHeight, (val) => { if (val) navHeight.value = val }, { immediate: true })
})

const checkinStore = useCheckinStore()
const userStore = useUserStore()

const numberCode = ref<string[]>(['', '', '', ''])
const inputRefs = ref<any[]>([])
const isCodeValid = computed(() => numberCode.value.every(c => c !== '' && !isNaN(Number(c))))
const isCreatingCheckin = ref(false);

const receivedCourseId = ref<string | number | null>(null);
const receivedClassIds = ref<Array<string | number>>([]);
const receivedTeacherId = ref<string | number | null>(null);
const receivedMethod = ref<'qr' | 'number' | null>(null);
const receivedTime = ref<number | null>(null);

onLoad((options: any) => {
  console.log('【number-setup】接收到的URL参数:', options);
  if (options.courseId && options.courseId !== 'null') {
    receivedCourseId.value = isNaN(Number(options.courseId)) ? options.courseId : Number(options.courseId);
  } else {
    receivedCourseId.value = null;
  }
  
  if (options.classIds) {
    receivedClassIds.value = options.classIds.split(',').filter(id => id !== '').map((id: string) => isNaN(Number(id)) ? id : Number(id));
  } else {
    receivedClassIds.value = [];
  }
  
  if (options.teacherId && options.teacherId !== 'null') {
    receivedTeacherId.value = isNaN(Number(options.teacherId)) ? options.teacherId : Number(options.teacherId);
  } else {
    receivedTeacherId.value = null;
  }
  
  if (options.method) {
    receivedMethod.value = options.method;
  } else {
    receivedMethod.value = null;
  }
  
  if (options.time && options.time !== 'null') {
    receivedTime.value = parseInt(options.time, 10);
  } else {
    receivedTime.value = null;
  }
  
  if (receivedTeacherId.value === null || receivedTeacherId.value === undefined || receivedClassIds.value.length === 0 || !receivedMethod.value) {
    uni.showToast({ title: '参数缺失，请重新发起签到', icon: 'none' });
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/checkin/teacher/index' });
    }, 1500);
  }
});


const generateRandomCode = () => {
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += Math.floor(Math.random() * 10)
  }
  numberCode.value = code.split('')
  nextTick(() => {
    if (inputRefs.value[3] && inputRefs.value[3].focus) {
      inputRefs.value[3].focus();
    }
  });
}

const handleInput = (index: number, event: any) => {
  const value = event.detail.value;
  if (value.length > 1) { numberCode.value[index] = value.charAt(0); } else { numberCode.value[index] = value; }
  if (value && index < 3) {
    nextTick(() => {
      if (inputRefs.value[index + 1] && inputRefs.value[index + 1].focus) { inputRefs.value[index + 1].focus(); }
    });
  }
};
const handleDelete = (index: number, event: any) => {
  if (event.key === 'Backspace' && numberCode.value[index] === '' && index > 0) {
    nextTick(() => {
      if (inputRefs.value[index - 1] && inputRefs.value[index - 1].focus) { inputRefs.value[index - 1].focus(); }
    });
  }
};
const handleFocus = (index: number) => {
  nextTick(() => {
    if (inputRefs.value[index] && inputRefs.value[index].select) { inputRefs.value[index].select(); }
  });
};


const startNumberCheckin = async () => {
  if (!isCodeValid.value) {
    uni.showToast({ title: '请输入完整的4位数字签到码', icon: 'none' });
    return;
  }
  const code = numberCode.value.join('');

  const courseId = receivedCourseId.value;
  const classIds = receivedClassIds.value;
  const teacherId = receivedTeacherId.value;
  const time = receivedTime.value;

  if (teacherId === null || teacherId === undefined || classIds.length === 0 || !isCodeValid.value) {
     uni.showToast({ title: '签到信息缺失，请返回重新发起签到', icon: 'none' });
     setTimeout(() => uni.reLaunch({ url: '/pages/checkin/teacher/index' }), 1500);
     return;
  }

  isCreatingCheckin.value = true;
  uni.showLoading({ title: '正在创建...' });

  try {
    await checkinStore.createCheckin({
      method: 'number',
      code: code,
      teacherId: String(teacherId),
      courseId: courseId,
      classIds: classIds,
      time: time,
    });
    
    uni.hideLoading();
    uni.showToast({ title: '签到任务发起成功', icon: 'success' });
    
    uni.reLaunch({ url: '/pages/checkin/teacher/index' });
  } catch (error) {
    uni.hideLoading();
    console.error('发起签到失败:', error);
  } finally {
    isCreatingCheckin.value = false;
  }
};
</script>

<style scoped>
/* ... (CSS 样式部分保持不变) ... */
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