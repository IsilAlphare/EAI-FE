<template>
  <view class="teacher-container">
    <NavBar ref="navBarRef" title="二维码签到" :showBack="true"/>
    <view class="content-wrapper" :style="contentWrapperStyle">
      <view class="teacher-card">
        <view class="header-content">
          <text class="title">二维码签到</text>
        </view>
        <view class="qr-code-area">
          <!-- 
            使用 tki-qrcode 组件, 这是一个专门为 uni-app 打造的组件，https://ext.dcloud.net.cn/plugin?id=39
			太不容易了，看到这个插件能生效都要哭了。
			之前试了uqrcodejs，怎么都不行
			weapp-qrcode-vue3，在小红书公司私有npm库中没有
			vue-qr, 为web设计不兼容小程序这种没有window/document挂载的情况
            - ref="qrcodeRef":  用来在脚本中获取组件实例，以备不时之需。
            - cid="qrcode-canvas": 给内部的 canvas 一个唯一的ID，防止冲突。
            - :val="qrVal":     【核心】将二维码的内容绑定到 qrVal 这个响应式变量上。
            - :onval="true":    【核心】当 val 的值变化时，自动重新生成二维码。这让更新变得非常简单。
            - :loadMake="true": 页面加载时，如果 val 有值，就自动生成。
            - :size="400":      二维码的尺寸。
            - unit="rpx":       尺寸的单位是 rpx，符合 uni-app 开发习惯。
           -->
          <tki-qrcode
            v-if="qrVal"
            ref="qrcodeRef"
            cid="qrcode-canvas"
            :val="qrVal"
            :size="180"
            unit="rpx"
            :loadMake="true"
            :onval="true"
            background="#ffffff"
            foreground="#000000"
          />
          <text class="tip">让学生扫描此码进行签到</text>
        </view>
        <view class="status-preview">
            <text>已签到: {{ checkinStore.checkedInCount }}/{{ checkinStore.session.totalStudentCount }}</text>
        </view>
        <button class="update-button" @click="regenerateQrCode">更新二维码</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import NavBar from '@/pages/components/NavBar/NavBar.vue'
import { useCheckinStore } from '@/store/checkin'
import { onReady } from '@dcloudio/uni-app'
// 导入 tki-qrcode 组件。
// 注意：请根据您项目中插件的实际存放路径调整此行代码。
// 如果您的 HBuilderX 使用了 uni_modules 模式，可能无需手动导入，可以先注释掉这行试试。
import TkiQrcode from '@/components/tki-qrcode/tki-qrcode.vue' 

// --- NavBar 相关的代码保持不变 ---
const navBarRef = ref(null)
const navHeight = ref(88)
const contentWrapperStyle = computed(() => ({ paddingTop: `${navHeight.value}px` }))
onMounted(() => {
  watch(() => navBarRef.value?.totalNavHeight, (val) => { 
    if (val) navHeight.value = val 
  }, { immediate: true })
})
// ---

const checkinStore = useCheckinStore()

// 创建一个 ref 来持有二维码组件的实例 (可选，因为 onval=true 已经实现了自动更新)
const qrcodeRef = ref(null)
// 创建一个 ref 来绑定二维码的内容，这是与组件通信的关键
const qrVal = ref('')

// 更新二维码的函数
const regenerateQrCode = () => {
  const newCode = `checkin_qr_${Date.now()}`
  checkinStore.regenerateCode(newCode)
  
  // 核心逻辑：只需要更新这个值，组件就会因为 :onval="true" 而自动重绘
  qrVal.value = newCode
  
  uni.showToast({ title: '二维码已更新', icon: 'success' })
}

// 页面加载完成后设置初始的二维码内容
onReady(() => {
  if (checkinStore.session.isActive && checkinStore.session.code) {
    // 设置初始值，组件会因为 :loadMake="true" 自动生成
    qrVal.value = checkinStore.session.code
  } else {
    uni.showToast({ title: '签到已结束', icon: 'none', duration: 1500, mask: true });
    setTimeout(() => uni.navigateBack(), 1500);
  }
})
</script>

<style scoped>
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
  padding: 40rpx; 
  box-sizing: border-box; 
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  border-top: 8rpx solid #7DB4D6; 
}
.header-content { 
  text-align: center; 
  width: 100%; 
}
.title { 
  font-size: 48rpx; 
  font-weight: 600; 
}
.qr-code-area { 
  margin-top: 60rpx; 
  text-align: center;
  /* 为 tki-qrcode 组件预留空间 */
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
.update-button { 
  width: 100%; 
  height: 90rpx; 
  line-height: 90rpx; 
  background-color: #fff; 
  color: #7DB4D6; 
  border: 1px solid #7DB4D6; 
  border-radius: 45rpx; 
  margin-top: 60rpx; 
  font-size: 32rpx; 
}
.update-button:active { 
  background-color: #f0f8ff; 
}
</style>
