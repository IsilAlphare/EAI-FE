"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const isEntering = common_vendor.ref(false);
    const showPlaceholder = common_vendor.ref(false);
    const isLoggedIn = common_vendor.ref(false);
    const userInfo = common_vendor.ref({
      phone: "",
      nickName: "",
      avatar: "",
      isWechatBound: false
    });
    common_vendor.onMounted(() => {
      checkAutoLogin();
    });
    const checkAutoLogin = async () => {
      try {
        const savedLoginInfo = common_vendor.index.getStorageSync("userLoginInfo");
        if (savedLoginInfo && savedLoginInfo.rememberMe) {
          await performAutoLogin(savedLoginInfo);
          return;
        }
        const wechatUserInfo = common_vendor.index.getStorageSync("wechatUserInfo");
        if (wechatUserInfo && wechatUserInfo.isWechatBound) {
          await checkWechatLogin();
          return;
        }
        const currentUser = common_vendor.index.getStorageSync("currentUser");
        if (currentUser && currentUser.phone) {
          setUserLoggedIn(currentUser);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/welcome/index.vue:147", "自动登录检查失败:", error);
      }
    };
    const performAutoLogin = async (loginInfo) => {
      try {
        const result = await callLoginAPI({
          type: "phone",
          phone: loginInfo.phone,
          password: loginInfo.password
        });
        if (result.success) {
          setUserLoggedIn(result.userInfo);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/welcome/index.vue:164", "自动登录失败:", error);
        common_vendor.index.removeStorageSync("userLoginInfo");
      }
    };
    const checkWechatLogin = async () => {
      try {
        const loginRes = await common_vendor.index.login();
        const code = loginRes.code;
        const result = await callLoginAPI({
          type: "wechat",
          code
        });
        if (result.success) {
          setUserLoggedIn(result.userInfo);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/welcome/index.vue:185", "微信登录检查失败:", error);
      }
    };
    const setUserLoggedIn = (userData) => {
      isLoggedIn.value = true;
      userInfo.value = {
        phone: userData.phone,
        nickName: userData.nickName || "",
        avatar: userData.avatar || "",
        isWechatBound: userData.isWechatBound || false
      };
      common_vendor.index.setStorageSync("currentUser", userInfo.value);
    };
    const onImageError = () => {
      showPlaceholder.value = true;
    };
    const goToLogin = () => {
      common_vendor.index.navigateTo({
        url: "/pages/login/index"
      });
    };
    const enterApp = () => {
      if (isEntering.value)
        return;
      isEntering.value = true;
      setTimeout(() => {
        common_vendor.index.switchTab({
          url: "/pages/index/index",
          success: () => {
            common_vendor.index.__f__("log", "at pages/welcome/index.vue:225", "跳转成功");
          },
          fail: (err) => {
            common_vendor.index.__f__("error", "at pages/welcome/index.vue:228", "跳转失败:", err);
            common_vendor.index.navigateTo({
              url: "/pages/index/index"
            });
          }
        });
      }, 1e3);
    };
    const callLoginAPI = async (params) => {
      return new Promise((resolve, reject) => {
        common_vendor.index.request({
          url: "YOUR_API_BASE_URL/login",
          // 请替换为你的实际登录API地址
          method: "POST",
          data: params,
          success: (res) => {
            if (res.statusCode === 200) {
              resolve(res.data);
            } else {
              reject(new Error("网络请求失败"));
            }
          },
          fail: (err) => {
            reject(err);
          }
        });
      });
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_assets._imports_0,
        b: common_vendor.o(onImageError),
        c: showPlaceholder.value
      }, showPlaceholder.value ? {} : {}, {
        d: isLoggedIn.value
      }, isLoggedIn.value ? common_vendor.e({
        e: userInfo.value.avatar
      }, userInfo.value.avatar ? {
        f: userInfo.value.avatar
      } : {}, {
        g: common_vendor.t(userInfo.value.nickName || userInfo.value.phone),
        h: common_vendor.t(userInfo.value.isWechatBound ? "已绑定微信" : "手机号登录")
      }) : {}, {
        i: !isLoggedIn.value
      }, !isLoggedIn.value ? {
        j: common_vendor.o(goToLogin)
      } : {
        k: common_vendor.t(isEntering.value ? "启动中..." : "开始使用"),
        l: common_vendor.o(enterApp),
        m: isEntering.value
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-93d46b61"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/welcome/index.js.map
