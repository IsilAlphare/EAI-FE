"use strict";
const common_vendor = require("../../../common/vendor.js");
const store_checkin = require("../../../store/checkin.js");
if (!Math) {
  NavBar();
}
const NavBar = () => "../../components/NavBar/NavBar.js";
const _sfc_main = {
  __name: "select-method",
  setup(__props) {
    const navBarRef = common_vendor.ref(null);
    const navHeight = common_vendor.ref(88);
    const contentWrapperStyle = common_vendor.computed(() => ({ paddingTop: `${navHeight.value}px` }));
    common_vendor.onMounted(() => {
      common_vendor.watch(() => {
        var _a;
        return (_a = navBarRef.value) == null ? void 0 : _a.totalNavHeight;
      }, (val) => {
        if (val)
          navHeight.value = val;
      }, { immediate: true });
    });
    const navigateTo = (url) => common_vendor.index.navigateTo({ url });
    const checkinStore = store_checkin.useCheckinStore();
    const startQrCheckin = () => {
      common_vendor.index.showLoading({ title: "正在创建..." });
      checkinStore.createCheckin("qr").then(() => {
        common_vendor.index.redirectTo({ url: "/pages/checkin/teacher/qr-active" });
      }).catch(() => {
      }).finally(() => {
        common_vendor.index.hideLoading();
      });
    };
    return (_ctx, _cache) => {
      return {
        a: common_vendor.sr(navBarRef, "4629ead4-0", {
          "k": "navBarRef"
        }),
        b: common_vendor.p({
          title: "选择签到方式",
          showBack: true
        }),
        c: common_vendor.o(($event) => navigateTo("/pages/checkin/teacher/number-setup")),
        d: common_vendor.o(startQrCheckin),
        e: common_vendor.s(contentWrapperStyle.value)
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-4629ead4"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/checkin/teacher/select-method.js.map
