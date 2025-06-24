<style scoped>
/* 定义新的淡蓝色主题色变量 */
:root {
  --theme-color: #A8D8F0; /* 【核心修改】新的、更淡的主题色 */
  --theme-color-dark: #97c2d9; /* 新的点击加深色 */
  --theme-color-shadow: rgba(168, 216, 240, 0.45); /* 新的阴影颜色 */
  --theme-text-color: #3d708a; /* 【新增】在淡色背景上使用的深色文字，保证可读性 */
  --card-border-color: #7DB4D6; /* 卡片顶部边框依然使用原始的深色，形成对比 */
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
  border-top: 8rpx solid var(--card-border-color); /* 顶部边框使用原始深色，保持视觉重点 */
}

.header-content {
  text-align: center;
  width: 100%;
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

.method-selection {
  display: flex;
  flex-direction: column;
  gap: 40rpx;
  width: 100%;
  margin-top: 80rpx;
}

/* --- 按钮美化核心区域 --- */
.method-button {
  display: flex;
  align-items: center;
  gap: 30rpx;
  
  width: 100%;
  padding: 40rpx;
  border-radius: 24rpx;
  text-align: left;
  line-height: 1.5;
  
  /* 【核心修改】使用新的淡蓝色作为背景 */
  background-color: var(--theme-color);
  border: none;
  
  box-shadow: 0 8rpx 20rpx -5rpx var(--theme-color-shadow);
  transition: all 0.2s ease-in-out;
}

/* 移除 uni-app 按钮默认样式 */
.method-button::after {
  border: none;
}

/* 按钮点击时的动态效果 */
.method-button:active {
  background-color: var(--theme-color-dark); /* 背景色变深 */
  transform: scale(0.98);
  box-shadow: 0 4rpx 10rpx -3rpx var(--theme-color-shadow);
}

.button-icon {
  font-size: 52rpx;
  /* 【核心修改】图标颜色改为深色，以在浅色背景上突出 */
  color: var(--theme-text-color);
}

.button-text-content {
  display: flex;
  flex-direction: column;
}

.method-title {
  font-size: 36rpx;
  font-weight: 600;
  /* 【核心修改】文字颜色改为深色，保证可读性 */
  color: var(--theme-text-color);
  display: block;
}

.method-desc {
  font-size: 26rpx;
  /* 【核心修改】描述文字颜色改为略浅的深色 */
  color: #6a95ac;
  display: block;
  margin-top: 8rpx;
}
</style>
