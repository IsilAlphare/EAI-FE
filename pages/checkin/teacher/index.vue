<template>
  <view class="teacher-container">
    <NavBar ref="navBarRef" title="课堂签到" />
    <view class="content-wrapper" :style="contentWrapperStyle">
      <view class="teacher-card">
        <view class="header-content">
          <text class="title">课堂签到</text>
          <view class="greeting-wrapper">
            <text class="greeting">{{ greetingText }}</text>
          </view>
          <text class="timestamp">{{ formattedCurrentTime }}</text>
        </view>

        <view v-if="checkinStore.session.isActive" class="checkin-active-view">
          <view class="checkin-info-entry" @click="reEnterActiveSession">
            <view v-if="checkinStore.session.method === 'number'" class="number-display">
              <text class="entry-label">数字签到码</text>
              <text class="entry-value">{{ checkinStore.session.code }}</text>
            </view>
            <view v-else class="qr-display">
              <image src="/static/icon/qrcode.png" class="qr-icon"></image>
              <text class="entry-label">查看二维码</text>
            </view>
            <text class="arrow">></text>
          </view>
          
          <view class="countdown-display" v-if="checkinStore.remainingTime !== null">
            <text class="countdown-label">剩余时间：</text>
            <text class="countdown-value">{{ checkinStore.formattedRemainingTime }}</text>
          </view>
          
          <view class="checkin-status">
            <view class="status-item">
              <!-- <text class="label" style="color: firebrick;">mock测试时切换账号 请去个人中心手动登出，不要重新编译</text> -->
            </view>
            <view class="status-item">
              <text class="label">签到人数: {{ checkinStore.checkedInCount }}/{{ checkinStore.session.totalStudentCount }}</text>
            </view>
            <view class="status-item">
              <text class="label">已签到 ({{ checkinStore.checkedInCount }})</text>
              <view v-if="checkinStore.checkedInCount > 0" class="student-list">
                <text v-for="s in checkinStore.session.checkedInStudents" :key="s.studentId">{{ s.studentName }}</text>
              </view>
              <view v-else class="student-list-empty">
                <text>暂无学生签到</text>
              </view>
            </view>
          </view>
          <button class="end-button" @click="endCheckinConfirm">结束签到</button>
        </view>

        <view v-else class="checkin-setup-form">
          <view class="form-item">
            <text class="item-label">签到方式 <text class="required-star">*</text></text>
            <view class="method-buttons">
              <button
                v-for="(method, index) in checkinMethods"
                :key="index"
                :class="['method-button', { 'active': selectedMethodIndex === index, 'disabled': index === 0 }]"
                @click="onMethodChange(index)"
              >
                {{ method }}
              </button>
            </view>
          </view>

          <view class="form-item">
            <text class="item-label">选择课程 (可选)</text>
            <picker @change="onCourseChange" :value="selectedCourseIndex" :range="courses" range-key="courseName" :disabled="loadingCourses">
              <view class="picker-display-box">
                <text v-if="loadingCourses">加载中...</text>
                <text v-else-if="courses.length === 0 && !loadingCourses">暂无课程</text>
                <text v-else>{{ selectedCourse ? selectedCourse.courseName : '请选择课程' }}</text>
                <text class="arrow">></text>
              </view>
            </picker>
            <text v-if="courses.length === 0 && !loadingCourses" class="tip-text">暂无可用课程，或不选择</text>
          </view>

          <view v-if="selectedCourse || courses.length === 0" class="form-item">
            <text class="item-label">选择班级 <text class="required-star">*</text></text>
            <view class="class-selection-container">
              <text v-if="loadingClasses" class="tip-text">班级加载中...</text>
              <text v-if="(selectedCourseClasses.length === 0 && selectedCourse) || (courses.length > 0 && selectedCourseClasses.length === 0)" class="tip-text">当前课程暂无班级</text>
              <text v-else-if="courses.length === 0 && !loadingCourses" class="tip-text">请先加载课程或使用默认班级</text>
              <view class="class-grid">
                <view
                  v-for="cls in selectedCourseClasses"
                  :key="cls.classId"
                  :class="['class-checkbox', { 'checked': isClassSelected(cls.classId) }]"
                  @click="toggleClassSelection(cls.classId)"
                >
                  <text>{{ cls.className }}</text>
                </view>
              </view>
            </view>
            <text v-if="selectedClassIds.length > 0" class="selected-summary">已选: {{ selectedClassNames.join(', ') }}</text>
          </view>
          
          <view class="form-item">
            <text class="item-label">签到时长 (可选)</text>
            <picker @change="onDurationChange" :value="selectedDurationIndex" :range="checkinDurations">
              <view class="picker-display-box">
                <text>{{ checkinDurations[selectedDurationIndex] }}</text>
                <text class="arrow">></text>
              </view>
            </picker>
          </view>

          <button
            class="start-checkin-button"
            :disabled="!isFormValid || isNavigating"
            @click="navigateToSetup"
          >
            <text>{{ isNavigating ? '准备跳转...' : '确定开始签到' }}</text>
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import NavBar from '@/pages/components/NavBar/NavBar.vue';
import { useCheckinStore } from '@/store/checkin';
import { useUserStore } from '@/store/user';
import { getAllCoursesForTeacherApi, getClassesByCourseIdApi } from '@/api/course-class';
import { onShow, onHide, onLoad } from '@dcloudio/uni-app';

// NavBar 相关
const navBarRef = ref<InstanceType<typeof NavBar> | null>(null);
const navHeight = ref(88);
const contentWrapperStyle = computed(() => ({ paddingTop: `${navHeight.value}px` }));
onMounted(() => {
  watch(() => navBarRef.value?.totalNavHeight, (val) => { if (val) navHeight.value = val }, { immediate: true })
});

// Store 实例
const checkinStore = useCheckinStore();
const userStore = useUserStore();

// --- 顶部状态显示相关 ---
const greetingText = computed(() => checkinStore.session.isActive ? '签到进行中...' : '准备开始上课啦～');
const formattedCurrentTime = computed(() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}年${month}月${day}日 ${hours}:${minutes}`;
});
const reEnterActiveSession = () => {
  if (!checkinStore.session.isActive) return;
  if (checkinStore.session.method === 'number') {
    uni.navigateTo({ url: '/pages/checkin/teacher/number-setup' });
  } else {
    uni.navigateTo({ url: '/pages/checkin/teacher/qr-active' });
  }
};
const endCheckinConfirm = () => {
  uni.showModal({
    title: '确认',
    content: '确定要结束本次签到吗？',
    success: (res) => {
      if (res.confirm) {
        if (!checkinStore.session.teacherId) {
            const currentTeacherId = userStore.userInfo.id;
            if (currentTeacherId) {
                checkinStore.session.teacherId = String(currentTeacherId);
            } else {
                uni.showToast({ title: '无法获取教师ID，请确保已登录', icon: 'none' });
                return;
            }
        }
        uni.showLoading({ title: '正在结束...' });
        checkinStore.endCheckin().finally(() => {
          uni.hideLoading();
        });
      }
    }
  });
};

// --- 签到发起表单相关 ---
interface ClassItem { classId: string | number; className: string; }
interface CourseItem { courseId: string | number; courseName: string; }

const courses = ref<CourseItem[]>([]);
const loadingCourses = ref(false);
const selectedCourseIndex = ref<number>(-1);
const selectedCourse = computed<CourseItem | null>(() => {
  return selectedCourseIndex.value !== -1 ? courses.value[selectedCourseIndex.value] : null;
});

const selectedCourseClasses = ref<ClassItem[]>([]);
const loadingClasses = ref(false);
const selectedClassIds = ref<Array<string | number>>([]);
const selectedClassNames = computed(() => {
  return selectedClassIds.value.map(id => {
    const cls = selectedCourseClasses.value.find(c => c.classId === id);
    return cls ? cls.className : '';
  }).filter(name => name !== '');
});


const checkinDurations = ref<string[]>(['不限时长', '5分钟', '10分钟', '15分钟', '20分钟', '30分钟']);
const selectedDurationIndex = ref<number>(0);

const checkinMethods = ref<string[]>(['二维码签到', '数字签到']);
const selectedMethodIndex = ref<number>(0);

const isNavigating = ref(false);

const isClassSelected = (classId: string | number) => {
  return selectedClassIds.value.includes(classId);
};

const isFormValid = computed(() => {
  return (
    selectedClassIds.value.length > 0 &&
    selectedMethodIndex.value !== -1
  );
});

const fetchCoursesAndClasses = async () => {
  const teacherPid = userStore.userInfo.pid;
  if (!teacherPid) {
    uni.showToast({ title: '未获取到教师PID，请先登录', icon: 'none' });
    setTimeout(() => uni.reLaunch({ url: '/pages/login/index' }), 1500);
    return;
  }

  loadingCourses.value = true;
  try {
    const fetchedCourses = await getAllCoursesForTeacherApi(String(teacherPid));
    courses.value = fetchedCourses;
  } catch (error) {
    console.error('获取教师课程失败:', error);
    uni.showToast({ title: '获取课程失败，请稍后重试', icon: 'none' });
  } finally {
    loadingCourses.value = false;
  }
};

const onCourseChange = async (e: any) => {
  const newIndex = parseInt(e.detail.value, 10);
  if (newIndex >= 0 && newIndex < courses.value.length) {
    selectedCourseIndex.value = newIndex;
    selectedClassIds.value = [];

    const course = selectedCourse.value;
    if (course) {
      loadingClasses.value = true;
      try {
        const classes = await getClassesByCourseIdApi(course.courseId);
        selectedCourseClasses.value = classes;
      } catch (error) {
        console.error('获取班级列表失败:', error);
        selectedCourseClasses.value = [];
        uni.showToast({ title: '获取班级失败，请稍后重试', icon: 'none' });
      } finally {
        loadingClasses.value = false;
      }
    } else {
      selectedCourseClasses.value = [];
    }
  } else {
    selectedCourseIndex.value = -1;
    selectedCourseClasses.value = [];
    selectedClassIds.value = [];
  }
};

const toggleClassSelection = (classId: string | number) => {
  if (!selectedCourse.value && courses.value.length > 0) {
      uni.showToast({title: '请先选择课程', icon: 'none'});
      return;
  }
  if (selectedCourseClasses.value.length === 0 && !loadingClasses.value) {
      uni.showToast({title: '当前课程暂无班级可供选择', icon: 'none'});
      return;
  }

  const index = selectedClassIds.value.indexOf(classId);
  if (index > -1) {
    selectedClassIds.value.splice(index, 1);
  } else {
    selectedClassIds.value.push(classId);
  }
};

const onDurationChange = (e: any) => {
  selectedDurationIndex.value = parseInt(e.detail.value, 10);
};

const onMethodChange = (index: number) => {
	if (index === 0) { // 检查是否点击了二维码签到按钮
	    uni.showToast({ title: '二维码签到暂时无法使用', icon: 'none' });
	    return;
	  }
  selectedMethodIndex.value = index;
};

// 【核心修改】只负责导航，不提交签到
const navigateToSetup = () => {
  if (!isFormValid.value) {
    uni.showToast({ title: '请选择班级和签到方式', icon: 'none' });
    return;
  }
  
  isNavigating.value = true;
  uni.showLoading({ title: '跳转中...' });

  const methodType = checkinMethods.value[selectedMethodIndex.value] === '数字签到' ? 'number' : 'qr';
  const courseId = selectedCourse.value ? selectedCourse.value.courseId : null;
  const classIds = selectedClassIds.value.map(id => String(id));
  const teacherId = userStore.userInfo.pid;
  
  // 【新增】获取签到时长
  const timeInMinutes = selectedDurationIndex.value === 0 ? null : parseInt(checkinDurations.value[selectedDurationIndex.value], 10);

  const params = {
      courseId: courseId,
      classIds: classIds.join(','),
      teacherId: teacherId,
      method: methodType,
      time: timeInMinutes
  };

  const targetUrl = methodType === 'number'
      ? `/pages/checkin/teacher/number-setup?courseId=${params.courseId}&classIds=${params.classIds}&teacherId=${params.teacherId}&time=${params.time}&method=${params.method}`
      : `/pages/checkin/teacher/qr-active?courseId=${params.courseId}&classIds=${params.classIds}&teacherId=${params.teacherId}&time=${params.time}&method=${params.method}`; 
  console.log('【前端】准备跳转的URL:', targetUrl);
  console.log('【前端】传递的参数对象:', params);
  
  uni.navigateTo({
    url: targetUrl,
    success: () => {
      uni.hideLoading();
      isNavigating.value = false;
    },
    fail: (err) => {
      console.error('跳转失败:', err);
      uni.hideLoading();
      isNavigating.value = false;
      uni.showToast({ title: '跳转失败，请稍后重试', icon: 'none' });
    }
  });
};


// --- 生命周期钩子和轮询管理 ---
const timer = ref<number | null>(null);

onLoad(() => {
  if (!checkinStore.session.isActive) {
      fetchCoursesAndClasses();
  }
});

onShow(() => {
  checkinStore.loadSessionFromStorage();
  const currentTeacherPid = userStore.userInfo.pid;

  if (checkinStore.session.isActive && checkinStore.session.signTaskId) {
    if (!checkinStore.session.teacherId && currentTeacherPid) {
        checkinStore.session.teacherId = String(currentTeacherPid);
    }
    if (checkinStore.session.teacherId === String(currentTeacherPid)) {
        checkinStore.fetchCheckinStatus();
        if (timer.value) { clearInterval(timer.value); }
        timer.value = setInterval(() => { checkinStore.fetchCheckinStatus(); }, 5000) as unknown as number;
    } else {
        checkinStore.clearSession();
        if (timer.value) { clearInterval(timer.value); }
        uni.showToast({ title: '签到会话无效或已过期，请重新发起', icon: 'none' });
    }
  } else {
    if (timer.value) { clearInterval(timer.value); }
  }
});

onHide(() => {
  if (timer.value) { clearInterval(timer.value); timer.value = null; }
  checkinStore.saveSessionToStorage();
});

onUnmounted(() => {
  if (timer.value) { clearInterval(timer.value); }
  checkinStore.saveSessionToStorage();
});

const onBack = () => uni.navigateBack();
</script>

<style scoped>
/* ... (CSS 样式部分保持不变) ... */
.teacher-container { min-height: 100vh; background-color: #f5f5f7; }
.content-wrapper { padding: 20rpx 30rpx; box-sizing: border-box; }
.teacher-card { width: 100%; background-color: #fff; border-radius: 20rpx; box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08); padding: 40rpx; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; border-top: 8rpx solid #7DB4D6; }
.header-content {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 20rpx;
}
.title { font-size: 48rpx; font-weight: 600; color: #333; }
.greeting-wrapper { display: inline-flex; padding: 8rpx 20rpx; border-radius: 30rpx; background-color: #EBF5FA; }
.greeting-wrapper .greeting { color: #7DB4D6; font-size: 26rpx; font-weight: 500; }
.timestamp { font-size: 28rpx; color: #999; }
.checkin-active-view { width: 100%; margin-top: 40rpx; display: flex; flex-direction: column; }
.checkin-info-entry { background-color: #f0f8ff; border: 1px solid #d6e8f5; border-radius: 16rpx; padding: 30rpx; display: flex; justify-content: space-between; align-items: center; cursor: pointer; transition: background-color 0.2s; }
.checkin-info-entry:active { background-color: #e6f2fa; }
.entry-label { color: #555; font-size: 28rpx; }
.entry-value { color: #007aff; font-size: 48rpx; font-weight: bold; letter-spacing: 8rpx; margin-top: 10rpx; display: block; }
.number-display, .qr-display { flex: 1; }
.qr-display { display: flex; align-items: center; gap: 20rpx; }
.qr-icon { width: 60rpx; height: 60rpx; }
.qr-display .entry-label { font-size: 34rpx; font-weight: 500; color: #333; }
.checkin-status { width: 100%; margin-top: 40rpx; text-align: left; padding-top: 30rpx; border-top: 1rpx solid #f0f0f0; }
.status-item { margin-bottom: 30rpx; }
.student-list, .student-list-empty { max-height: 200rpx; overflow-y: auto; background-color: #f9f9f9; padding: 20rpx; border-radius: 8rpx; margin-top: 10rpx; display: flex; flex-wrap: wrap; gap: 15rpx; }
.student-list-empty { justify-content: center; align-items: center; color: #999; font-size: 26rpx; }
.student-list text { background: #e9e9e9; padding: 8rpx 12rpx; border-radius: 6rpx; font-size: 26rpx; color: #555; }
.end-button { background-color: #e54d42; color: #fff; margin-top: 20rpx; width: 100%; height: 80rpx; line-height: 80rpx; font-size: 30rpx; }
.checkin-setup-form { width: 100%; margin-top: 40rpx; }
.form-item { margin-bottom: 30rpx; }
.item-label { font-size: 30rpx; color: #333; font-weight: bold; margin-bottom: 15rpx; display: block; }
.required-star { color: #e54d42; margin-left: 5rpx; }
.picker-display-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 25rpx 30rpx;
  border: 1rpx solid #e0e0e0;
  border-radius: 12rpx;
  font-size: 32rpx;
  color: #333;
  background-color: #f9f9f9;
}
.picker-display-box .arrow { font-size: 36rpx; color: #cccccc; font-weight: bold; }
.tip-text { font-size: 26rpx; color: #999; margin-top: 10rpx; display: block; }
.tip-error { color: #e54d42; }
.class-selection-container {
  border: 1rpx solid #e0e0e0;
  border-radius: 12rpx;
  background-color: #f9f9f9;
  padding: 20rpx;
}
.class-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
}
.class-checkbox {
  flex: 1 1 calc(50% - 15rpx);
  max-width: calc(50% - 15rpx);
  box-sizing: border-box;
  padding: 20rpx;
  border: 1rpx solid #dcdcdc;
  border-radius: 10rpx;
  background-color: #fff;
  text-align: center;
  font-size: 28rpx;
  color: #555;
  transition: all 0.2s;
}
.class-checkbox.checked {
  border-color: #7DB4D6;
  background-color: #eaf6ff;
  color: #7DB4D6;
  font-weight: bold;
}
.selected-summary { font-size: 26rpx; color: #666; margin-top: 15rpx; display: block; }
.method-buttons {
  display: flex;
  gap: 20rpx;
}
.method-button {
  flex: 1;
  padding: 25rpx;
  border: 1rpx solid #dcdcdc;
  border-radius: 12rpx;
  background-color: #fff;
  font-size: 30rpx;
  color: #555;
  transition: all 0.2s;
  line-height: 1;
}
.method-button.active {
  border-color: #7DB4D6;
  background-color: #eaf6ff;
  color: #7DB4D6;
  font-weight: bold;
}
.method-button::after { border: none; }
.code-inputs {
  display: flex;
  gap: 20rpx;
  justify-content: center;
}
.code-inputs input {
  width: 100rpx;
  height: 120rpx;
  border: 1px solid #ccc;
  border-radius: 12rpx;
  text-align: center;
  font-size: 48rpx;
  font-weight: bold;
}
.start-checkin-button {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  background-color: #7DB4D6;
  color: #fff;
  border-radius: 45rpx;
  margin-top: 60rpx;
  font-size: 34rpx;
  box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}
.start-checkin-button:active {
  background-color: #6fa5c6;
  transform: translateY(2rpx);
}
.start-checkin-button[disabled] {
  background-color: #ccc;
  box-shadow: none;
}
.start-checkin-button[loading] {
  opacity: 0.7;
}

/* 倒计时样式 */
.countdown-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  padding: 20rpx;
  background-color: #eaf6ff;
  border-radius: 16rpx;
  margin-top: 30rpx;
  border: 1rpx solid #7DB4D6;
}
.countdown-label {
  font-size: 28rpx;
  color: #555;
}
.countdown-value {
  font-size: 40rpx;
  font-weight: bold;
  color: #e54d42;
  font-family: 'Courier New', Courier, monospace;
}
</style>