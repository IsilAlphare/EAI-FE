"use strict";
const common_vendor = require("../common/vendor.js");
const utils_defaultUtils = require("../utils/defaultUtils.js");
const defaultUserInfo = {
  id: 0,
  name: "",
  officialEmail: "",
  officialNumber: "",
  role: "STUDENT",
  userAvatar: "",
  createTime: "",
  englishName: "",
  gender: null,
  birthday: null,
  phone: null,
  contentEmail: null,
  pid: 0,
  openid: "",
  unionid: "",
  isWechatBound: false
};
const useUserStore = common_vendor.defineStore("user", () => {
  const userInfo = common_vendor.ref({ ...defaultUserInfo });
  const isLoggedIn = common_vendor.ref(false);
  const displayAvatar = common_vendor.computed(() => {
    return userInfo.value.userAvatar || utils_defaultUtils.generateDefaultAvatar(userInfo.value);
  });
  const isUsingDefaultAvatar = common_vendor.computed(() => {
    return !userInfo.value.userAvatar;
  });
  const setUserInfo = (info) => {
    userInfo.value = { ...userInfo.value, ...info };
    isLoggedIn.value = true;
  };
  const updateUserInfo = (info) => {
    userInfo.value = { ...userInfo.value, ...info };
  };
  const setCustomAvatar = (avatarUrl) => {
    userInfo.value.userAvatar = avatarUrl;
  };
  const resetToDefaultAvatar = () => {
    userInfo.value.userAvatar = "";
  };
  const clearUserInfo = () => {
    common_vendor.index.__f__("log", "at store/user.ts:66", "【登出】执行 clearUserInfo...");
    userInfo.value = { ...defaultUserInfo };
    isLoggedIn.value = false;
    common_vendor.index.removeStorageSync("token");
    common_vendor.index.removeStorageSync("loginType");
    common_vendor.index.removeStorageSync("userLoginInfo");
    common_vendor.index.reLaunch({
      url: "/pages/login/index"
    });
  };
  const resetUserInfo = () => {
    userInfo.value = { ...defaultUserInfo };
  };
  const checkLoginStatus = () => {
    const token = common_vendor.index.getStorageSync("token");
    return !!token && isLoggedIn.value;
  };
  return {
    userInfo,
    isLoggedIn,
    displayAvatar,
    isUsingDefaultAvatar,
    setUserInfo,
    updateUserInfo,
    setCustomAvatar,
    resetToDefaultAvatar,
    clearUserInfo,
    resetUserInfo,
    checkLoginStatus
  };
}, {
  persist: {
    key: "user-store",
    storage: {
      getItem(key) {
        return common_vendor.index.getStorageSync(key);
      },
      setItem(key, value) {
        common_vendor.index.setStorageSync(key, value);
      }
    }
    // paths: ['userInfo', 'isLoggedIn']
  }
});
exports.useUserStore = useUserStore;
//# sourceMappingURL=../../.sourcemap/mp-weixin/store/user.js.map
