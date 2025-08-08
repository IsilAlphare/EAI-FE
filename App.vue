<script setup>
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app';
import { useUserStore } from '@/store/user';
import { useCheckinStore } from '@/store/checkin';

onLaunch(() => {
  console.log('App Launch');
  const userStore = useUserStore();
  const checkinStore = useCheckinStore();

  // 【在App启动时，手动加载并恢复状态
  userStore.loadUserFromStorage();
  checkinStore.loadSessionFromStorage();
  
  // 可以在这里进一步判断是否已登录，然后决定跳转到哪里
  // if (userStore.isLoggedIn) {
  //     console.log('已登录，准备进入应用主页');
  // }
});
onShow(() => {
  console.log('App Show');
});
onHide(() => {
  console.log('App Hide');
});
</script>
<style></style>