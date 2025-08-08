"use strict";
const common_vendor = require("../../../common/vendor.js");
const store_checkin = require("../../../store/checkin.js");
const store_user = require("../../../store/user.js");
const store_checkinConfig = require("../../../store/checkin-config.js");
if (!Math) {
  (NavBar + TkiQrcode)();
}
const NavBar = () => "../../components/NavBar/NavBar.js";
const TkiQrcode = () => "../../../components/tki-qrcode/tki-qrcode.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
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
    store_user.useUserStore();
    const configStore = store_checkinConfig.useCheckinConfigStore();
    const timer = common_vendor.ref(null);
    const startQrCheckin = async () => {
      const { courseId, classIds, teacherId } = configStore.config;
      if (!teacherId || !classIds || classIds.length === 0) {
        common_vendor.index.showToast({ title: "参数缺失，请重新发起签到", icon: "none" });
        setTimeout(() => common_vendor.index.reLaunch({ url: "/pages/checkin/teacher/index" }), 1500);
        return;
      }
      common_vendor.index.showLoading({ title: "正在创建签到..." });
      try {
        await checkinStore.createCheckin({
          method: "qr",
          teacherId: String(teacherId),
          courseId,
          classIds,
          code: null
        });
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({ title: "签到任务发起成功", icon: "success" });
        startPolling();
      } catch (error) {
        common_vendor.index.hideLoading();
        common_vendor.index.__f__("error", "at pages/checkin/teacher/qr-active.vue:85", "发起签到失败:", error);
        common_vendor.index.showToast({ title: "创建签到失败，请稍后重试", icon: "none" });
        setTimeout(() => {
          common_vendor.index.reLaunch({ url: "/pages/checkin/teacher/index" });
        }, 1500);
      }
    };
    const startPolling = () => {
      stopPolling();
      if (checkinStore.session.isActive && checkinStore.session.signTaskId) {
        checkinStore.fetchCheckinStatus();
        timer.value = setInterval(() => {
          checkinStore.fetchCheckinStatus();
        }, 5e3);
      }
    };
    const stopPolling = () => {
      if (timer.value) {
        clearInterval(timer.value);
        timer.value = null;
      }
    };
    common_vendor.onLoad((options) => {
      if (checkinStore.session.isActive && checkinStore.session.method === "qr") {
        startPolling();
      } else {
        const { courseId, classIds, teacherId, method } = configStore.config;
        if (teacherId === null || teacherId === void 0 || classIds.length === 0 || method === null) {
          common_vendor.index.showToast({ title: "参数缺失，请重新发起签到", icon: "none" });
          setTimeout(() => common_vendor.index.reLaunch({ url: "/pages/checkin/teacher/index" }), 1500);
          return;
        }
        startQrCheckin();
      }
    });
    common_vendor.onShow(() => {
      if (checkinStore.session.isActive && checkinStore.session.method === "qr") {
        startPolling();
      }
    });
    common_vendor.onHide(() => {
      stopPolling();
    });
    common_vendor.onUnmounted(() => {
      stopPolling();
    });
    const endCheckinConfirm = () => {
      common_vendor.index.showModal({
        title: "确认",
        content: "确定要结束本次签到吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "正在结束..." });
            checkinStore.endCheckin().finally(() => {
              common_vendor.index.hideLoading();
              if (timer.value) {
                clearInterval(timer.value);
                timer.value = null;
              }
              common_vendor.index.redirectTo({ url: "/pages/checkin/teacher/index" });
            });
          }
        }
      });
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.sr(navBarRef, "f8113518-0", {
          "k": "navBarRef"
        }),
        b: common_vendor.p({
          title: "二维码签到",
          showBack: true
        }),
        c: common_vendor.unref(checkinStore).session.isActive
      }, common_vendor.unref(checkinStore).session.isActive ? {
        d: common_vendor.p({
          cid: "qrcode-canvas",
          val: common_vendor.unref(checkinStore).session.code,
          size: 200,
          unit: "rpx",
          loadMake: true,
          onval: true,
          background: "#ffffff",
          foreground: "#000000",
          ["using-2d-canvas"]: true
        })
      } : {}, {
        e: common_vendor.t(common_vendor.unref(checkinStore).checkedInCount),
        f: common_vendor.t(common_vendor.unref(checkinStore).session.totalStudentCount),
        g: common_vendor.o(endCheckinConfirm),
        h: common_vendor.s(contentWrapperStyle.value)
      });
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-f8113518"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/checkin/teacher/qr-active.js.map
