<template>
  <view class="container">
    <NavBar title="签到记录" />
    <view class="content">
      <text class="loading-text">正在加载...</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useUserStore } from '@/store/user';
import NavBar from '../components/NavBar/NavBar.vue';

const userStore = useUserStore();

onMounted(() => {
    const role = userStore.userInfo.role;
    if (role === "TEACHER") { // 教师
        uni.redirectTo({ url: '/pages/record/teacher' });
    } else if (role === "STUDENT") { // 学生
        uni.redirectTo({ url: '/pages/record/student' });
    } else {
        // 未知角色或未登录，兜底到主页
        uni.redirectTo({ url: '/pages/index/index' });
    }
});
</script>

<style scoped>
.container {
  min-height: 100vh;
  background-color: #f5f5f7;
}

.content {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}

.loading-text {
  font-size: 32rpx;
  color: #999;
}
</style>