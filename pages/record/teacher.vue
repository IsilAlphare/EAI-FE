<template>
  <view class="container">
    <NavBar ref="navBarRef" title="教师签到记录" :showBack="true" />
    <view class="content-wrapper" style=" paddingTop: 140px">
      <view class="header">
        <text class="header-title">所有课程与班级</text>
      </view>
      <view class="record-view">
        <text v-if="loading" class="loading-text">正在加载课程...</text>
        <view v-else-if="coursesWithClasses.length > 0" class="course-list">
          <view v-for="course in coursesWithClasses" :key="course.courseId" class="course-item">
            <view class="course-header" @click="toggleExpand(course.courseId)">
              <text class="course-name">{{ course.courseName }}</text>
              <text class="arrow" :class="{ 'expanded': course.expanded }">></text>
            </view>
            <view v-if="course.expanded" class="class-list-container">
              <view v-for="cls in course.classes" :key="cls.classId" class="class-item" @click="navigateToClassDetails(cls.classId)">
                <text class="class-name">{{ cls.className }}</text>
                <text class="arrow">></text>
              </view>
            </view>
          </view>
        </view>
        <view v-else class="empty-text">
          <text>暂无课程</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useUserStore } from '@/store/user'
import { getAllTeacherCoursesApi, getClassesByCourseIdApi } from '@/api/checkin'
import NavBar from '../components/NavBar/NavBar.vue'

const navHeight = ref(88)
const navBarRef = ref(null)

const userStore = useUserStore()
const loading = ref(false)
const coursesWithClasses = ref([])
const expandedCourseId = ref(null)

onMounted(async () => {
    await nextTick()
    navHeight.value = navBarRef.value?.totalNavHeight.value || 88
    watch(() => navBarRef.value?.totalNavHeight.value, (val) => { if (val) navHeight.value = val }, { immediate: true })

    if (userStore.isLoggedIn && userStore.userInfo.role === "TEACHER") {
        loading.value = true
        await fetchTeacherCourses()
        loading.value = false
    }
})

const fetchTeacherCourses = async () => {
    const teacherId = userStore.userInfo.pid
    if (!teacherId) return
    
    try {
        const courses = await getAllTeacherCoursesApi(teacherId)
        coursesWithClasses.value = courses.map(course => ({
            ...course,
            classes: [], // 预留一个空数组来存放班级
            expanded: false // 控制收起展开状态
        }))
    } catch (error) {
        console.error('获取教师课程失败:', error)
        uni.showToast({ title: '获取课程失败', icon: 'none' })
    }
}

const toggleExpand = async (courseId) => {
    const course = coursesWithClasses.value.find(c => c.courseId === courseId)
    if (course) {
        course.expanded = !course.expanded
        if (course.expanded && course.classes.length === 0) {
            // 如果是展开状态，且班级列表为空，则发起请求获取
            try {
                const classes = await getClassesByCourseIdApi(courseId)
                course.classes = classes
            } catch (error) {
                console.error('获取班级列表失败:', error)
                uni.showToast({ title: '获取班级失败', icon: 'none' })
            }
        }
    }
}

const navigateToClassDetails = (classId) => {
    uni.navigateTo({
        url: `/pages/record/teacher-class-details?classId=${classId}`
    })
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background-color: #f5f5f7;
}

.content-wrapper {
  padding: 20rpx 30rpx;
  box-sizing: border-box;
}

.header {
  text-align: center;
  margin-bottom: 40rpx;
}

.header-title {
  font-size: 48rpx;
  font-weight: 500;
  color: #333;
}

.loading-text, .empty-text {
  text-align: center;
  margin-top: 50rpx;
  font-size: 32rpx;
  color: #999;
}

.record-view {
  padding-bottom: 50rpx;
}

.course-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.course-item {
  background-color: #ffffff;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.course-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.course-name {
  font-size: 38rpx;
  font-weight: bold;
  color: #2E5F8A;
}

.class-list-container {
  padding: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.class-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.class-item:last-child {
  border-bottom: none;
}

.class-name {
  font-size: 32rpx;
  color: #333;
}

.arrow {
  font-size: 28rpx;
  color: #999;
  transform: rotate(90deg);
  transition: transform 0.2s ease-in-out;
}

.arrow.expanded {
  transform: rotate(270deg);
}
</style>