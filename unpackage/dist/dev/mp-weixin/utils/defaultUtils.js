"use strict";
const gradientColors = [
  {
    primary: "#3498DB",
    secondary: "#5DADE2",
    name: "ocean"
  },
  {
    primary: "#F39C12",
    secondary: "#F4D03F",
    name: "sunset"
  },
  {
    primary: "#5DADE2",
    secondary: "#AED6F1",
    name: "sky"
  },
  {
    primary: "#58D68D",
    secondary: "#82E0AA",
    name: "forest"
  },
  {
    primary: "#E74C3C",
    secondary: "#F1948A",
    name: "coral"
  }
];
const gradientDirections = [
  "135deg",
  "45deg",
  "225deg",
  "315deg"
];
function generateUserHash(userInfo) {
  const hashString = `${userInfo.id || 0}-${userInfo.name || ""}-${userInfo.officialEmail || ""}`;
  let hash = 0;
  if (hashString.length === 0)
    return hash;
  for (let i = 0; i < hashString.length; i++) {
    const char = hashString.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}
function generateAvatarText(userInfo) {
  if (userInfo.name) {
    if (/[\u4e00-\u9fa5]/.test(userInfo.name)) {
      return userInfo.name.slice(-1);
    }
    return userInfo.name.charAt(0).toUpperCase();
  }
  if (userInfo.englishName) {
    return userInfo.englishName.charAt(0).toUpperCase();
  }
  if (userInfo.officialEmail) {
    return userInfo.officialEmail.charAt(0).toUpperCase();
  }
  return "☁️";
}
function generateDefaultAvatar(userInfo) {
  const hash = generateUserHash(userInfo);
  const colorIndex = hash % gradientColors.length;
  const directionIndex = hash % gradientDirections.length;
  const selectedColor = gradientColors[colorIndex];
  const selectedDirection = gradientDirections[directionIndex];
  return {
    // 是否为默认头像
    isDefault: true,
    // 头像显示文字
    text: generateAvatarText(userInfo),
    // 渐变背景样式
    background: `linear-gradient(${selectedDirection}, ${selectedColor.primary} 0%, ${selectedColor.secondary} 100%)`,
    // 颜色信息
    colors: {
      primary: selectedColor.primary,
      secondary: selectedColor.secondary,
      name: selectedColor.name
    },
    // 渐变方向
    direction: selectedDirection,
    // 完整的样式对象（用于Vue组件）
    style: {
      background: `linear-gradient(${selectedDirection}, ${selectedColor.primary} 0%, ${selectedColor.secondary} 100%)`,
      color: "#ffffff",
      fontWeight: "600",
      textShadow: "0 2rpx 4rpx rgba(0, 0, 0, 0.1)"
    }
  };
}
function getUserAvatarConfig(userInfo) {
  if (userInfo.userAvatar) {
    return {
      isDefault: false,
      src: userInfo.userAvatar,
      text: "",
      background: "",
      style: {}
    };
  }
  return generateDefaultAvatar(userInfo);
}
exports.generateDefaultAvatar = generateDefaultAvatar;
exports.getUserAvatarConfig = getUserAvatarConfig;
//# sourceMappingURL=../../.sourcemap/mp-weixin/utils/defaultUtils.js.map
