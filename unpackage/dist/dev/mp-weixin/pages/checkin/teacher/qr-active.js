"use strict";
const common_vendor = require("../../../common/vendor.js");
const store_checkin = require("../../../store/checkin.js");
if (!Math) {
  (NavBar + TkiQrcode)();
}
const NavBar = () => "../../components/NavBar/NavBar.js";
const TkiQrcode = () => "../../../components/tki-qrcode/tki-qrcode.js";
const _sfc_main = {
  __name: "qr-active",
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
    const checkinStore = store_checkin.useCheckinStore();
    const qrVal = common_vendor.ref("");
    const timer = common_vendor.ref(null);
    const goBackToIndex = () => {
      common_vendor.index.reLaunch({ url: "/pages/checkin/teacher/index" });
    };
    const startPolling = () => {
      stopPolling();
      checkinStore.fetchCheckinStatus();
      timer.value = setInterval(() => {
        checkinStore.fetchCheckinStatus();
      }, 5e3);
    };
    const stopPolling = () => {
      if (timer.value) {
        clearInterval(timer.value);
        timer.value = null;
      }
    };
    common_vendor.onReady(() => {
      const qrCodeContent = checkinStore.session.code;
      if (checkinStore.session.isActive && qrCodeContent) {
        qrVal.value = qrCodeContent;
      } else {
        common_vendor.index.showToast({ title: "签到信息无效", icon: "none", duration: 1500, mask: true });
        setTimeout(() => common_vendor.index.navigateBack(), 1500);
      }
    });
    common_vendor.onShow(() => {
      if (checkinStore.session.isActive) {
        startPolling();
      }
    });
    common_vendor.onHide(() => {
      stopPolling();
    });
    common_vendor.onUnmounted(() => {
      stopPolling();
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.sr(navBarRef, "f8113518-0", {
          "k": "navBarRef"
        }),
        b: common_vendor.p({
          title: "二维码签到",
          showBack: true
        }),
        c: qrVal.value
      }, qrVal.value ? {
        d: common_vendor.p({
          cid: "qrcode-canvas",
          val: qrVal.value,
          size: 180,
          unit: "rpx",
          loadMake: true,
          onval: true,
          background: "#ffffff",
          foreground: "#000000"
        })
      } : {}, {
        e: common_vendor.t(common_vendor.unref(checkinStore).checkedInCount),
        f: common_vendor.t(common_vendor.unref(checkinStore).session.totalStudentCount),
        g: common_vendor.o(goBackToIndex),
        h: common_vendor.s(contentWrapperStyle.value)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-f8113518"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/checkin/teacher/qr-active.js.map
