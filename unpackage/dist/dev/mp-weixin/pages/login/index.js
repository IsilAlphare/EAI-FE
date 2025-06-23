"use strict";
const common_vendor = require("../../common/vendor.js");
const store_user = require("../../store/user.js");
if (!Math) {
  (common_vendor.unref(NavBar) + LoginForm)();
}
const LoginForm = () => "../components/LoginForm/LoginForm.js";
const NavBar = () => "../components/NavBar/NavBar.js";
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const loginFormRef = common_vendor.ref(null);
    const userStore = store_user.useUserStore();
    const handleLoginSuccess = (result) => {
      common_vendor.index.__f__("log", "at pages/login/index.vue:25", "登录成功结果:", result);
      userStore.setUserInfo(result.userInfo);
      common_vendor.index.setStorageSync("token", result.token);
      common_vendor.index.setStorageSync("loginType", result.loginType);
      common_vendor.index.showToast({
        title: "登录成功",
        icon: "success"
      });
      setTimeout(() => {
        common_vendor.index.switchTab({
          url: "/pages/index/index"
        });
      }, 1500);
    };
    const handleRegister = () => {
      common_vendor.index.showToast({
        title: "页面暂未开发",
        icon: "none"
      });
    };
    const handleForgotPassword = () => {
      common_vendor.index.showToast({
        title: "页面暂未开发",
        icon: "none"
      });
    };
    return (_ctx, _cache) => {
      return {
        a: common_vendor.sr(loginFormRef, "d08ef7d4-1", {
          "k": "loginFormRef"
        }),
        b: common_vendor.o(handleLoginSuccess),
        c: common_vendor.o(handleRegister),
        d: common_vendor.o(handleForgotPassword)
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-d08ef7d4"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/login/index.js.map
