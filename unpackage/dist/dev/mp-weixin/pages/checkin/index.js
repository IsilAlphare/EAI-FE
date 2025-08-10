"use strict";
const common_vendor = require("../../common/vendor.js");
const store_user = require("../../store/user.js");
const store_checkin = require("../../store/checkin.js");
if (!Math) {
  NavBar();
}
const NavBar = () => "../components/NavBar/NavBar.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "index",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const checkinStore = store_checkin.useCheckinStore();
    const isTeacher = common_vendor.computed(() => userStore.userInfo.role === "TEACHER");
    common_vendor.onShow(() => {
      if (isTeacher.value) {
        common_vendor.index.redirectTo({ url: "/pages/checkin/teacher/index" });
        return;
      }
      common_vendor.index.showLoading({ title: "正在获取签到状态..." });
      checkinStore.studentFetchActiveSession().finally(() => {
        common_vendor.index.hideLoading();
      });
    });
    const studentView = common_vendor.ref("main");
    const navBarRef = common_vendor.ref(null);
    const navHeight = common_vendor.ref(88);
    const navTitle = common_vendor.computed(() => {
      if (studentView.value === "numberInput")
        return "输入签到码";
      return "课堂签到";
    });
    const onBack = () => {
      if (studentView.value !== "main") {
        studentView.value = "main";
      }
    };
    const studentCode = common_vendor.ref(["", "", "", ""]);
    const isStudentCodeValid = common_vendor.computed(() => studentCode.value.every((c) => c !== "" && !isNaN(c)));
    const studentGreeting = common_vendor.computed(() => {
      if (checkinStore.studentHasCheckedIn)
        return "你已成功签到，真棒捏！ヽ(ﾟ∀ﾟ)ﾒ(ﾟ∀ﾟ)ﾉ ";
      if (!checkinStore.session.isActive)
        return "签到还未开始，请稍作等待... (｀・ω・´)";
      return `${userStore.userInfo.name || "同学 m9(`Д´) "}, 签到开始啦～ `;
    });
    const studentButtonText = common_vendor.computed(() => {
      if (checkinStore.studentHasCheckedIn)
        return "已签到";
      if (!checkinStore.session.isActive)
        return "暂未开始";
      return checkinStore.session.method === "number" ? "输入数字码签到" : "扫码签到";
    });
    const studentAction = () => {
      if (checkinStore.session.method === "number") {
        studentView.value = "numberInput";
      } else if (checkinStore.session.method === "qr") {
        common_vendor.index.scanCode({
          onlyFromCamera: true,
          success: (res) => {
            checkinStore.studentSubmitCheckin(res.result).then(() => {
              checkinStore.setStudentCheckedIn(true);
            }).catch(() => {
            });
          },
          fail: (err) => {
            if (err.errMsg.indexOf("cancel") === -1) {
              common_vendor.index.showToast({ title: "扫码失败，请重试", icon: "none" });
            }
          }
        });
      }
    };
    const submitNumberCode = () => {
      if (!isStudentCodeValid.value)
        return;
      const code = studentCode.value.join("");
      common_vendor.index.showLoading({ title: "正在提交..." });
      checkinStore.studentSubmitCheckin(code).then(() => {
        checkinStore.setStudentCheckedIn(true);
        studentView.value = "main";
        studentCode.value = ["", "", "", ""];
      }).catch(() => {
      }).finally(() => {
        common_vendor.index.hideLoading();
      });
    };
    const formattedCurrentTime = common_vendor.computed(() => {
      const now = /* @__PURE__ */ new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const day = now.getDate();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      return `${year}年${month}月${day}日 ${hours}:${minutes}`;
    });
    const contentWrapperStyle = common_vendor.computed(() => ({
      paddingTop: `${navHeight.value}px`,
      minHeight: `calc(100vh - ${navHeight.value}px)`
    }));
    common_vendor.watch(() => checkinStore.session.isActive, (newVal) => {
      if (!newVal && !isTeacher.value) {
        studentView.value = "main";
      }
    });
    common_vendor.onMounted(() => {
      common_vendor.watch(
        () => {
          var _a;
          return (_a = navBarRef.value) == null ? void 0 : _a.totalNavHeight;
        },
        (val) => {
          if (val)
            navHeight.value = val;
        },
        { immediate: true }
      );
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: !isTeacher.value
      }, !isTeacher.value ? common_vendor.e({
        b: common_vendor.sr(navBarRef, "1410bd6b-0", {
          "k": "navBarRef"
        }),
        c: common_vendor.o(onBack),
        d: common_vendor.p({
          title: navTitle.value,
          showBack: studentView.value !== "main"
        }),
        e: studentView.value === "main"
      }, studentView.value === "main" ? common_vendor.e({
        f: common_vendor.t(studentGreeting.value),
        g: common_vendor.t(formattedCurrentTime.value),
        h: common_vendor.unref(checkinStore).session.isActive && common_vendor.unref(checkinStore).remainingTime !== null
      }, common_vendor.unref(checkinStore).session.isActive && common_vendor.unref(checkinStore).remainingTime !== null ? {
        i: common_vendor.t(common_vendor.unref(checkinStore).formattedRemainingTime)
      } : {}, {
        j: common_vendor.t(studentButtonText.value),
        k: !common_vendor.unref(checkinStore).session.isActive || common_vendor.unref(checkinStore).studentHasCheckedIn,
        l: common_vendor.o(studentAction),
        m: common_vendor.unref(checkinStore).studentHasCheckedIn
      }, common_vendor.unref(checkinStore).studentHasCheckedIn ? {} : !common_vendor.unref(checkinStore).session.isActive ? {} : {}, {
        n: !common_vendor.unref(checkinStore).session.isActive
      }) : studentView.value === "numberInput" ? {
        p: common_vendor.f(studentCode.value, (item, index, i0) => {
          return {
            a: index,
            b: studentCode.value[index],
            c: common_vendor.o(($event) => studentCode.value[index] = $event.detail.value, index)
          };
        }),
        q: !isStudentCodeValid.value,
        r: common_vendor.o(submitNumberCode)
      } : {}, {
        o: studentView.value === "numberInput",
        s: common_vendor.s(contentWrapperStyle.value)
      }) : {});
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1410bd6b"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/checkin/index.js.map
