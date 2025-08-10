"use strict";
const common_vendor = require("../../common/vendor.js");
const store_user = require("../../store/user.js");
const api_checkin = require("../../api/checkin.js");
if (!Math) {
  NavBar();
}
const NavBar = () => "../components/NavBar/NavBar.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "student",
  setup(__props) {
    const navHeight = common_vendor.ref(88);
    const navBarRef = common_vendor.ref(null);
    const userStore = store_user.useUserStore();
    const loading = common_vendor.ref(false);
    const studentRecords = common_vendor.ref([]);
    common_vendor.onMounted(async () => {
      var _a;
      await common_vendor.nextTick$1();
      navHeight.value = ((_a = navBarRef.value) == null ? void 0 : _a.totalNavHeight.value) || 88;
      common_vendor.watch(() => {
        var _a2;
        return (_a2 = navBarRef.value) == null ? void 0 : _a2.totalNavHeight.value;
      }, (val) => {
        if (val)
          navHeight.value = val;
      }, { immediate: true });
      if (userStore.isLoggedIn && userStore.userInfo.role === 1) {
        loading.value = true;
        await fetchStudentRecords();
        loading.value = false;
      }
    });
    const fetchStudentRecords = async () => {
      const officialNumber = userStore.userInfo.officialNumber;
      if (!officialNumber)
        return;
      try {
        const studentClasses = await api_checkin.getClassByStudentApi(officialNumber);
        if (!studentClasses || studentClasses.length === 0)
          return;
        const studentClassId = studentClasses[0].classId;
        const className = studentClasses[0].className;
        const tasks = await api_checkin.getClassCheckinDetailsApi(studentClassId);
        const recordsWithStatus = [];
        for (const task of tasks) {
          const studentStatus = await api_checkin.getStudentStatusApi(task.id, officialNumber);
          recordsWithStatus.push({
            ...task,
            className,
            studentSignStatus: studentStatus
          });
        }
        studentRecords.value = recordsWithStatus;
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/record/student.vue:76", "获取学生签到记录失败:", error);
        common_vendor.index.showToast({ title: "获取记录失败", icon: "none" });
      }
    };
    const formatStatus = (status) => {
      const statusMap = {
        NOT_START: "未开始",
        PROCESSING: "进行中",
        FINISHED: "已结束",
        CANCELLED: "已取消"
      };
      return statusMap[status] || "未知";
    };
    const formatStudentStatus = (status) => {
      const statusMap = {
        SIGNED: "已签到",
        NOT_SIGNED: "未签到",
        FINISHED: "已结束"
      };
      return statusMap[status] || "未知";
    };
    const formatTime = (time) => {
      if (!time)
        return "不限";
      const date = new Date(time);
      return date.toLocaleString();
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.sr(navBarRef, "358ce88e-0", {
          "k": "navBarRef"
        }),
        b: common_vendor.p({
          title: "学生签到记录",
          showBack: true
        }),
        c: loading.value
      }, loading.value ? {} : studentRecords.value.length > 0 ? {
        e: common_vendor.f(studentRecords.value, (record, k0, i0) => {
          return {
            a: common_vendor.t(formatStudentStatus(record.studentSignStatus)),
            b: common_vendor.n(record.studentSignStatus),
            c: common_vendor.t(record.className),
            d: common_vendor.t(record.signCode),
            e: common_vendor.t(formatStatus(record.status)),
            f: common_vendor.t(formatTime(record.createTime)),
            g: common_vendor.t(formatTime(record.endTime)),
            h: record.signTaskId
          };
        })
      } : {}, {
        d: studentRecords.value.length > 0,
        f: navHeight.value + "px"
      });
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-358ce88e"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/record/student.js.map
