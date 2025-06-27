<template>
  <view class="container">
    <!-- 使用全局导航栏组件 -->
    <NavBar ref="navBarRef" />
    
    <!-- 主体内容容器 -->
    <view class="content-wrapper" :style="{ paddingTop: navHeight + 'px' }">
      <!-- 平台标题 -->
      <view class="platform-title">
        EAI英语教学小助手
      </view>
      
      <!-- 头像区域 -->
        <view class="avatar-section">
          <view 
            class="avatar-circle"
            :style="avatarConfig.style"
            @click="goToProfile"
          >
            <!-- 如果有自定义头像则显示图片 -->
            <image 
              v-if="!avatarConfig.isDefault" 
              :src="avatarConfig.src" 
              class="avatar-image"
            />
            <!-- 默认头像显示文字 -->
            <text v-else class="avatar-text">
              {{ avatarConfig.text }}
            </text>
          </view>
          <text class="user-name">{{ displayName }}</text>
        </view>
      
      <!-- 菜单列表 -->
      <view class="menu-list">
        <view class="menu-item" @click="navigateTo('/pages/checkin/index')">
          <text class="menu-text">课堂签到</text>
          <text class="arrow">></text>
        </view>
        <view class="menu-item" @click="navigateTo('/pages/homework/index')">
          <text class="menu-text">我的作业</text>
          <text class="arrow">></text>
        </view>
        <view class="menu-item" @click="navigateTo('/pages/profile/index')">
          <text class="menu-text">个人中心</text>
          <text class="arrow">></text>
        </view>
        <view class="menu-item" @click="openAboutModal">
          <text class="menu-text">关于我们</text>
          <text class="arrow">></text>
        </view>
      </view>
    </view>
	<!-- 关于我们弹窗 -->
	<AboutModal 
	  v-model:visible="aboutModalVisible" 
	  @close="onAboutModalClose"
	/>
  </view>
</template>

<script setup>
import { ref, onMounted, nextTick, computed, watch } from 'vue'
import NavBar from '../components/NavBar/NavBar.vue'
import AboutModal from '../components/About/AboutModal/AboutModal.vue'
import { useUserStore } from '@/store/user'
import { getUserAvatarConfig } from '@/utils/defaultUtils'

// 导航栏高度
const navHeight = ref(135)
const navBarRef = ref(null)

// 弹窗控制
const aboutModalVisible = ref(false)


const navigateTo = (url) => {
  // 判断目标 URL 是否是签到页面的入口
  if (url === '/pages/checkin/index') {
    // 根据用户角色决定真正的目标页面
    const targetUrl = userStore.userInfo.role === 'TEACHER' 
      ? '/pages/checkin/teacher/index' // 教师端签到主页
      : '/pages/checkin/index';       // 学生端签到主页

    console.log(`角色: ${userStore.userInfo.role}, 导航到: ${targetUrl}`);

    uni.navigateTo({
      url: targetUrl,
      fail: (err) => {
        console.error('导航失败:', err);
        uni.showToast({
          title: '页面跳转失败',
          icon: 'none'
        })
      }
    });

  } else {
    // 对于其他非签到页面，保持原来的逻辑
    uni.navigateTo({
      url: url,
      fail: () => {
        uni.showToast({
          title: '页面暂未开发',
          icon: 'none'
        })
      }
    });
  }
}

// 打开关于我们弹窗
const openAboutModal = () => {
  aboutModalVisible.value = true
  console.log('点击')
  console.log(aboutModalVisible.value)
}

// 关闭关于我们弹窗
const onAboutModalClose = () => {
  console.log('关于我们弹窗已关闭')
}

// 使用用户store
const userStore = useUserStore()

// 计算头像配置
const avatarConfig = computed(() => {
  return getUserAvatarConfig(userStore.userInfo)
})

// 显示的用户名称
const displayName = computed(() => {
  if (userStore.userInfo.name) {
    return userStore.userInfo.name
  }
  if (userStore.userInfo.englishName) {
    return userStore.userInfo.englishName
  }
  if (userStore.userInfo.officialEmail) {
    return userStore.userInfo.officialEmail.split('@')[0]
  }
  return 'SEECODER'
})

// 跳转到个人中心
const goToProfile = () => {
  uni.navigateTo({
    url: '/pages/profile/index'
  })
}

// 测试uniCloud连接
// const testUniCloud = async () => {
//   try {
//     console.log('测试uniCloud连接...')
    
//     const result = await uniCloud.callFunction({
//       name: 'smsLogin',
//       data: {
//         action: 'test',
//         message: 'hello'
//       }
//     })
    
//     console.log('连接成功:', result)
//     uni.showToast({
//       title: '连接成功',
//       icon: 'success'
//     })
    
//   } catch (error) {
//     console.error('连接失败:', error)
//     uni.showToast({
//       title: '连接失败: ' + error.message,
//       icon: 'none',
//       duration: 3000
//     })
//   }
// }


onMounted(
 async () => {
   await nextTick()
   navHeight.value = navBarRef.value.totalNavHeight.value || 135
   testUniCloud()
   watch(
       () => navBarRef.value?.totalNavHeight.value,
       (val) => { if (val) navHeight.value = val },
       { immediate: true }
     )
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  background-color: #f5f5f7;
}

.content-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  margin: 0;
  background-color: #ffffff;
}

/* 平台标题 */
.platform-title {
  background-color: transparent;
  color: #333333;
  padding: 40rpx 40rpx 60rpx 40rpx;
  font-size: 48rpx;
  font-weight: 600;
  text-align: center;
  margin: 0;
  border: none;
}

/* 头像区域 */
.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 80rpx;
  padding: 0 40rpx;
}

.avatar-circle {
  width: 200rpx;
  height: 200rpx;
  border-radius: 50%;
  border: 6rpx solid #e5e5e5;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 30rpx;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
}

.avatar-circle:active {
  transform: scale(0.95);
}

.avatar-image {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-text {
  font-size: 80rpx;
  font-weight: 600;
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
}

.user-name {
  font-size: 36rpx;
  font-weight: 500;
  color: #333;
  text-align: center;
}

/* 菜单列表 */
.menu-list {
  background-color: #ffffff;
  border-top: 2rpx solid #e0e0e0;
  border-top-left-radius: 30rpx;   /* 左上角圆角 */
  border-top-right-radius: 30rpx;  /* 右上角圆角 */
  flex: 1;
  overflow: hidden;
}

.menu-item {
  padding: 40rpx 40rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1rpx solid #e0e0e0;
  transition: background-color 0.2s ease;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:active {
  background-color: #f8f8f8;
}

.menu-text {
  font-size: 32rpx;
  color: #333333;
}

.arrow {
  font-size: 36rpx;
  color: #999999;
  font-weight: bold;
}

/* 底部导航 */
.bottom-nav {
  background-color: #ffffff;
  padding: 30rpx;
  text-align: center;
  border-top: 2rpx solid #000000;
  margin-top: auto;
}

.nav-text {
  font-size: 30rpx;
  color: #333333;
  font-weight: 500;
}
</style>
