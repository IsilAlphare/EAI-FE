"use strict";
const common_vendor = require("../../../common/vendor.js");
const store_checkin = require("../../../store/checkin.js");
const store_user = require("../../../store/user.js");
if (!Math) {
  NavBar();
}
const NavBar = () => "../../components/NavBar/NavBar.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "number-setup",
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
    const numberCode = common_vendor.ref(["", "", "", ""]);
    const inputRefs = common_vendor.ref([]);
    const isCodeValid = common_vendor.computed(() => numberCode.value.every((c) => c !== "" && !isNaN(Number(c))));
    const isCreatingCheckin = common_vendor.ref(false);
    const receivedCourseId = common_vendor.ref(null);
    const receivedClassIds = common_vendor.ref([]);
    const receivedTeacherId = common_vendor.ref(null);
    const receivedMethod = common_vendor.ref(null);
    const receivedTime = common_vendor.ref(null);
    common_vendor.onLoad((options) => {
      common_vendor.index.__f__("log", "at pages/checkin/teacher/number-setup.vue:60", "【number-setup】接收到的URL参数:", options);
      if (options.courseId && options.courseId !== "null") {
        receivedCourseId.value = isNaN(Number(options.courseId)) ? options.courseId : Number(options.courseId);
      } else {
        receivedCourseId.value = null;
      }
      if (options.classIds) {
        receivedClassIds.value = options.classIds.split(",").filter((id) => id !== "").map((id) => isNaN(Number(id)) ? id : Number(id));
      } else {
        receivedClassIds.value = [];
      }
      if (options.teacherId && options.teacherId !== "null") {
        receivedTeacherId.value = isNaN(Number(options.teacherId)) ? options.teacherId : Number(options.teacherId);
      } else {
        receivedTeacherId.value = null;
      }
      if (options.method) {
        receivedMethod.value = options.method;
      } else {
        receivedMethod.value = null;
      }
      if (options.time && options.time !== "null") {
        receivedTime.value = parseInt(options.time, 10);
      } else {
        receivedTime.value = null;
      }
      if (receivedTeacherId.value === null || receivedTeacherId.value === void 0 || receivedClassIds.value.length === 0 || !receivedMethod.value) {
        common_vendor.index.showToast({ title: "参数缺失，请重新发起签到", icon: "none" });
        setTimeout(() => {
          common_vendor.index.reLaunch({ url: "/pages/checkin/teacher/index" });
        }, 1500);
      }
    });
    const generateRandomCode = () => {
      let code = "";
      for (let i = 0; i < 4; i++) {
        code += Math.floor(Math.random() * 10);
      }
      numberCode.value = code.split("");
      common_vendor.nextTick$1(() => {
        if (inputRefs.value[3] && inputRefs.value[3].focus) {
          inputRefs.value[3].focus();
        }
      });
    };
    const handleInput = (index, event) => {
      const value = event.detail.value;
      if (value.length > 1) {
        numberCode.value[index] = value.charAt(0);
      } else {
        numberCode.value[index] = value;
      }
      if (value && index < 3) {
        common_vendor.nextTick$1(() => {
          if (inputRefs.value[index + 1] && inputRefs.value[index + 1].focus) {
            inputRefs.value[index + 1].focus();
          }
        });
      }
    };
    const handleDelete = (index, event) => {
      if (event.key === "Backspace" && numberCode.value[index] === "" && index > 0) {
        common_vendor.nextTick$1(() => {
          if (inputRefs.value[index - 1] && inputRefs.value[index - 1].focus) {
            inputRefs.value[index - 1].focus();
          }
        });
      }
    };
    const handleFocus = (index) => {
      common_vendor.nextTick$1(() => {
        if (inputRefs.value[index] && inputRefs.value[index].select) {
          inputRefs.value[index].select();
        }
      });
    };
    const startNumberCheckin = async () => {
      if (!isCodeValid.value) {
        common_vendor.index.showToast({ title: "请输入完整的4位数字签到码", icon: "none" });
        return;
      }
      const code = numberCode.value.join("");
      const courseId = receivedCourseId.value;
      const classIds = receivedClassIds.value;
      const teacherId = receivedTeacherId.value;
      const time = receivedTime.value;
      if (teacherId === null || teacherId === void 0 || classIds.length === 0 || !isCodeValid.value) {
        common_vendor.index.showToast({ title: "签到信息缺失，请返回重新发起签到", icon: "none" });
        setTimeout(() => common_vendor.index.reLaunch({ url: "/pages/checkin/teacher/index" }), 1500);
        return;
      }
      isCreatingCheckin.value = true;
      common_vendor.index.showLoading({ title: "正在创建..." });
      try {
        await checkinStore.createCheckin({
          method: "number",
          code,
          teacherId: String(teacherId),
          courseId,
          classIds,
          time
        });
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({ title: "签到任务发起成功", icon: "success" });
        common_vendor.index.reLaunch({ url: "/pages/checkin/teacher/index" });
      } catch (error) {
        common_vendor.index.hideLoading();
        common_vendor.index.__f__("error", "at pages/checkin/teacher/number-setup.vue:173", "发起签到失败:", error);
      } finally {
        isCreatingCheckin.value = false;
      }
    };
    return (_ctx, _cache) => {
      return {
        a: common_vendor.sr(navBarRef, "94c4d70d-0", {
          "k": "navBarRef"
        }),
        b: common_vendor.p({
          title: "数字签到设置",
          showBack: true
        }),
        c: common_vendor.f(numberCode.value, (item, index, i0) => {
          return {
            a: index,
            b: common_vendor.o([($event) => numberCode.value[index] = $event.detail.value, ($event) => handleInput(index, $event)], index),
            c: common_vendor.o(($event) => handleFocus(index), index),
            d: common_vendor.o(($event) => handleDelete(index, $event), index),
            e: (el) => inputRefs.value[index] = el,
            f: numberCode.value[index]
          };
        }),
        d: common_vendor.o(generateRandomCode),
        e: !isCodeValid.value || isCreatingCheckin.value,
        f: common_vendor.o(startNumberCheckin),
        g: common_vendor.s(contentWrapperStyle.value)
      };
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-94c4d70d"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/checkin/teacher/number-setup.js.map
