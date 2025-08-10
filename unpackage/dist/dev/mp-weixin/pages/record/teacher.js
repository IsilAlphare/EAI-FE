"use strict";
const common_vendor = require("../../common/vendor.js");
const store_user = require("../../store/user.js");
const api_checkin = require("../../api/checkin.js");
if (!Math) {
  NavBar();
}
const NavBar = () => "../components/NavBar/NavBar.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "teacher",
  setup(__props) {
    const navHeight = common_vendor.ref(88);
    const navBarRef = common_vendor.ref(null);
    const userStore = store_user.useUserStore();
    const loading = common_vendor.ref(false);
    const groupedRecords = common_vendor.ref({});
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
      if (userStore.isLoggedIn && userStore.userInfo.role === 2) {
        loading.value = true;
        await fetchTeacherRecords();
        loading.value = false;
      }
    });
    const fetchTeacherRecords = async () => {
      const teacherId = userStore.userInfo.pid;
      if (!teacherId)
        return;
      try {
        const allTasks = await api_checkin.getAllTeacherCheckinTasksApi(teacherId);
        const grouped = {};
        allTasks.forEach((task) => {
          const courseId = task.courseId;
          const classId = task.classId;
          const courseName = "课程名 " + task.courseId;
          const className = "班级名 " + task.classId;
          if (!grouped[courseId]) {
            grouped[courseId] = { courseName, classes: {} };
          }
          if (!grouped[courseId].classes[classId]) {
            grouped[courseId].classes[classId] = { className, tasks: [] };
          }
          grouped[courseId].classes[classId].tasks.push(task);
        });
        groupedRecords.value = grouped;
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/record/teacher.vue:85", "获取教师签到记录失败:", error);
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
    const formatTime = (time) => {
      if (!time)
        return "不限";
      const date = new Date(time);
      return date.toLocaleString();
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.sr(navBarRef, "d3091b11-0", {
          "k": "navBarRef"
        }),
        b: common_vendor.p({
          title: "教师签到记录",
          showBack: true
        }),
        c: loading.value
      }, loading.value ? {} : Object.keys(groupedRecords.value).length > 0 ? {
        e: common_vendor.f(groupedRecords.value, (course, courseId, i0) => {
          return {
            a: common_vendor.t(course.courseName),
            b: common_vendor.f(course.classes, (cls, classId, i1) => {
              return {
                a: common_vendor.t(cls.className),
                b: common_vendor.f(cls.tasks, (task, k2, i2) => {
                  return {
                    a: common_vendor.t(formatStatus(task.status)),
                    b: common_vendor.n(task.status),
                    c: common_vendor.t(task.signCode),
                    d: common_vendor.t(task.signType),
                    e: common_vendor.t(task.totalNumber),
                    f: common_vendor.t(task.signedNumber),
                    g: common_vendor.t(formatTime(task.createTime)),
                    h: common_vendor.t(formatTime(task.endTime)),
                    i: task.id
                  };
                }),
                c: classId
              };
            }),
            c: courseId
          };
        })
      } : {}, {
        d: Object.keys(groupedRecords.value).length > 0,
        f: navHeight.value + "px"
      });
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-d3091b11"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/record/teacher.js.map
