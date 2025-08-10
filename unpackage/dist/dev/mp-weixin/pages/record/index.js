"use strict";
const common_vendor = require("../../common/vendor.js");
const store_user = require("../../store/user.js");
if (!Math) {
  NavBar();
}
const NavBar = () => "../components/NavBar/NavBar.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "index",
  setup(__props) {
    const userStore = store_user.useUserStore();
    common_vendor.onMounted(() => {
      const role = userStore.userInfo.role;
      if (role === "TEACHER") {
        common_vendor.index.redirectTo({ url: "/pages/record/teacher" });
      } else if (role === "STUDENT") {
        common_vendor.index.redirectTo({ url: "/pages/record/student" });
      } else {
        common_vendor.index.redirectTo({ url: "/pages/index/index" });
      }
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.p({
          title: "签到记录"
        })
      };
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-f8f36ab1"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/record/index.js.map
