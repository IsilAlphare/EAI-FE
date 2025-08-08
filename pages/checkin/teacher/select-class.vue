<template>
  <view class="teacher-container">
    <NavBar ref="navBarRef" title="选择签到班级" :showBack="true"/>
    <view class="content-wrapper" :style="contentWrapperStyle">
      <view class="teacher-card">
        <view class="header-content">
          <text class="title">选择课程与班级</text>
          <text class="subtitle">请选择一个课程及需要签到的班级</text>
        </view>

        <view class="selection-section">
          <text class="section-label">选择课程</text>
          <picker @change="onCourseChange" :value="selectedCourseIndex" :range="courses" range-key="courseName" :disabled="loadingCourses">
            <view class="picker-item">
              <text v-if="loadingCourses">加载中...</text>
              <text v-else-if="courses.length === 0 && !loadingCourses">暂无课程</text>
              <text v-else>{{ selectedCourse ? selectedCourse.courseName : '请选择课程' }}</text>
              <text class="arrow">></text>
            </view>
          </picker>
          <text v-if="courses.length === 0 && !loadingCourses" class="no-data-tip">暂无可用课程，请联系管理员或创建课程</text>
        </view>

        <view v-if="selectedCourse" class="selection-section">
          <text class="section-label">选择班级 (可多选)</text>
          <view class="class-list">
            <text v-if="loadingClasses" class="loading-tip">班级加载中...</text>
            <text v-else-if="selectedCourseClasses.length === 0 && !loadingClasses" class="no-data-tip">当前课程暂无班级</text>
            <view
              v-for="cls in selectedCourseClasses"
              :key="cls.classId" :class="['class-item', { 'selected': isClassSelected(cls.classId) }]" @click="toggleClassSelection(cls.classId)" >
              <text>{{ cls.className }}</text> <text v-if="isClassSelected(cls.classId)" class="checkbox-icon">✓</text>
            </view>
          </view>
        </view>

        <button
          class="next-button"
          :disabled="!selectedCourse || selectedClassIds.length === 0 || loadingCourses || loadingClasses"
          @click="goToSelectMethod"
        >
          下一步：选择签到方式
        </button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import NavBar from '@/pages/components/NavBar/NavBar.vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'
import { getAllCoursesForTeacherApi, getClassesByCourseIdApi } from '@/api/course-class';

// 【变更】班级数据结构与 api/course-class.ts 中的 ClassBasicInfo 保持一致
interface ClassItem {
  classId: string | number; // 班级ID
  className: string; // 班级名称
}

// 课程数据结构 (与 api/course-class.ts 中的 CourseBasicInfo 保持一致)
interface CourseItem {
  courseId: string | number; // 课程ID
  courseName: string; // 课程名称
  // ... 其他字段可以省略，如果select-class页面不需要展示
}

const navBarRef = ref(null)
const navHeight = ref(88)
const contentWrapperStyle = computed(() => ({ paddingTop: `${navHeight.value}px` }))
onMounted(() => {
  watch(() => navBarRef.value?.totalNavHeight, (val) => { if (val) navHeight.value = val }, { immediate: true })
})

const userStore = useUserStore()

const courses = ref<CourseItem[]>([]); // 存储教师的所有课程
const loadingCourses = ref(false); // 课程加载状态

const selectedCourseIndex = ref<number>(-1);
const selectedCourse = computed<CourseItem | null>(() => {
  return selectedCourseIndex.value !== -1 ? courses.value[selectedCourseIndex.value] : null;
});

const selectedCourseClasses = ref<ClassItem[]>([]); // 存储当前选定课程的班级
const loadingClasses = ref(false); // 班级加载状态

const selectedClassIds = ref<Array<string | number>>([]); // 【变更】存储选中的班级ID，允许string或number

// 课程选择器变化时
const onCourseChange = async (e: any) => {
  const newIndex = parseInt(e.detail.value, 10); // 确保是数字
  if (newIndex === selectedCourseIndex.value) return; // 如果选择的是同一个课程，不做处理

  selectedCourseIndex.value = newIndex;
  selectedClassIds.value = []; // 更换课程时清空已选班级

  const course = selectedCourse.value;
  if (course) {
    loadingClasses.value = true;
    try {
      // 调用 API 获取当前课程的班级列表，传入 course.courseId
      const classes = await getClassesByCourseIdApi(course.courseId);
      selectedCourseClasses.value = classes;
    } catch (error) {
      console.error('获取班级列表失败:', error);
      selectedCourseClasses.value = []; // 清空班级列表
      uni.showToast({ title: '获取班级失败，请稍后重试', icon: 'none' });
    } finally {
      loadingClasses.value = false;
    }
  } else {
    selectedCourseClasses.value = []; // 没有课程被选中，清空班级列表
  }
};

// 判断班级是否被选中
const isClassSelected = (classId: string | number) => { // 【变更】参数类型
  return selectedClassIds.value.includes(classId);
};

// 切换班级选中状态
const toggleClassSelection = (classId: string | number) => { // 【变更】参数类型
  const index = selectedClassIds.value.indexOf(classId);
  if (index > -1) {
    selectedClassIds.value.splice(index, 1); // 取消选中
  } else {
    selectedClassIds.value.push(classId); // 选中
  }
};

// 跳转到选择签到方式页面
const goToSelectMethod = () => {
  if (!selectedCourse.value || selectedClassIds.value.length === 0) {
    uni.showToast({ title: '请选择课程和至少一个班级', icon: 'none' });
    return;
  }

  // 将选定的 courseId 和 classIds 作为查询参数传递给下一个页面
  // 确保 courseId 和 classIds 转换为字符串以便通过 URL 传递
  uni.navigateTo({
    url: `/pages/checkin/teacher/select-method?courseId=${selectedCourse.value.courseId}&classIds=${selectedClassIds.value.join(',')}`
  });
};

// 页面加载时获取教师的所有课程
onLoad(async () => {
  const teacherId = userStore.userInfo.id;
  if (!teacherId) {
    uni.showToast({ title: '未获取到教师ID，请先登录', icon: 'none' });
    setTimeout(() => uni.reLaunch({ url: '/pages/login/index' }), 1500);
    return;
  }

  loadingCourses.value = true;
  try {
    const fetchedCourses = await getAllCoursesForTeacherApi(String(teacherId)); // 确保teacherId是字符串
    courses.value = fetchedCourses;
    // 如果有课程，默认选中第一个课程并加载其班级
    if (courses.value.length > 0) {
      selectedCourseIndex.value = 0; // 默认选中第一个
      // 模拟 picker 的 change 事件，以触发班级加载
      await onCourseChange({ detail: { value: 0 } });
    } else {
      // 如果没有课程，确保班级列表也为空
      selectedCourseClasses.value = [];
    }
  } catch (error) {
    console.error('获取教师课程失败:', error);
    uni.showToast({ title: '获取课程失败，请稍后重试', icon: 'none' });
  } finally {
    loadingCourses.value = false;
  }
});
</script>

<style scoped>
/* 样式与通用样式保持一致，并进行适当调整 */
:root {
  --theme-color: #7DB4D6;
  --theme-color-dark: #2E5F8A;
  --theme-color-shadow: rgba(125, 180, 214, 0.4);
}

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
  padding: 60rpx 40rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-top: 8rpx solid var(--theme-color);
}

.header-content {
  text-align: center;
  width: 100%;
  margin-bottom: 40rpx;
}

.title {
  font-size: 48rpx;
  font-weight: 600;
  color: #333;
}
.subtitle {
  display: block;
  font-size: 28rpx;
  color: #999;
  margin-top: 16rpx;
}

.selection-section {
  width: 100%;
  margin-bottom: 50rpx;
}

.section-label {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 20rpx;
  display: block;
}

.picker-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 25rpx 30rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 12rpx;
  font-size: 32rpx;
  color: #333;
  background-color: #f9f9f9;
}
.picker-item .arrow {
  font-size: 36rpx;
  color: #cccccc;
  font-weight: bold;
}

.class-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  margin-top: 20rpx;
}

.class-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 30rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 12rpx;
  font-size: 30rpx;
  color: #333;
  background-color: #f9f9f9;
  transition: all 0.2s ease-in-out;
  flex-grow: 1;
  min-width: calc(50% - 20rpx);
  box-sizing: border-box;
}

.class-item.selected {
  border-color: var(--theme-color);
  background-color: #eaf6ff;
  color: var(--theme-color);
}

.checkbox-icon {
  font-size: 36rpx;
  color: var(--theme-color);
  margin-left: 20rpx;
}

.next-button {
  background-color: var(--theme-color);
  color: #fff;
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  font-size: 34rpx;
  border-radius: 24rpx;
  margin-top: 60rpx;
  box-shadow: 0 8rpx 20rpx -5rpx var(--theme-color-shadow);
  transition: all 0.2s ease-in-out;
}
.next-button[disabled] {
  background-color: #ccc;
  box-shadow: none;
}
.next-button:active {
  background-color: var(--theme-color-dark);
  transform: scale(0.98);
  box-shadow: 0 4rpx 10rpx -3rpx var(--theme-color-shadow);
}
.next-button::after {
  border: none;
}

/* 提示样式 */
.no-data-tip, .loading-tip {
  display: block;
  text-align: center;
  margin-top: 20rpx;
  font-size: 28rpx;
  color: #999;
}
</style>