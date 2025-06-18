"use strict";
const common_vendor = require("../../common/vendor.js");
if (!Math) {
  (NavBar + AboutModal)();
}
const NavBar = () => "../components/NavBar/NavBar.js";
const AboutModal = () => "../components/About/AboutModal/AboutModal.js";
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const navHeight = common_vendor.ref(0);
    const navBarRef = common_vendor.ref(null);
    const aboutModalVisible = common_vendor.ref(false);
    const calculateNavHeight = async () => {
      await common_vendor.nextTick$1();
      const systemInfo = common_vendor.index.getSystemInfoSync();
      const statusBarHeight = systemInfo.statusBarHeight || 0;
      let totalNavHeight = 96;
      if (common_vendor.index.getMenuButtonBoundingClientRect) {
        const menuButtonInfo = common_vendor.index.getMenuButtonBoundingClientRect();
        const capsuleAreaHeight = menuButtonInfo.bottom - statusBarHeight;
        totalNavHeight = statusBarHeight + capsuleAreaHeight + 50 + 2;
      }
      navHeight.value = totalNavHeight;
    };
    const navigateTo = (url) => {
      common_vendor.index.navigateTo({
        url,
        fail: () => {
          common_vendor.index.showToast({
            title: "页面暂未开发",
            icon: "none"
          });
        }
      });
    };
    const openAboutModal = () => {
      aboutModalVisible.value = true;
      common_vendor.index.__f__("log", "at pages/index/index.vue:100", "点击");
      common_vendor.index.__f__("log", "at pages/index/index.vue:101", aboutModalVisible.value);
    };
    const onAboutModalClose = () => {
      common_vendor.index.__f__("log", "at pages/index/index.vue:106", "关于我们弹窗已关闭");
    };
    common_vendor.onMounted(() => {
      calculateNavHeight();
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.sr(navBarRef, "1cf27b2a-0", {
          "k": "navBarRef"
        }),
        b: common_vendor.o(($event) => navigateTo("/pages/checkin/index")),
        c: common_vendor.o(($event) => navigateTo("/pages/homework/index")),
        d: common_vendor.o(($event) => navigateTo("/pages/profile/index")),
        e: common_vendor.o(openAboutModal),
        f: navHeight.value + "px",
        g: common_vendor.o(onAboutModalClose),
        h: common_vendor.o(($event) => aboutModalVisible.value = $event),
        i: common_vendor.p({
          visible: aboutModalVisible.value
        })
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1cf27b2a"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/index/index.js.map
