"use strict";
const common_vendor = require("../../common/vendor.js");
const store_user = require("../../store/user.js");
const api_checkin = require("../../api/checkin.js");
if (!Math) {
  NavBar();
}
const NavBar = () => "../components/NavBar/NavBar.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "teacher-class-details",
  setup(__props) {
    const navHeight = common_vendor.ref(88);
    const navBarRef = common_vendor.ref(null);
    store_user.useUserStore();
    const loading = common_vendor.ref(false);
    const tasks = common_vendor.ref([]);
    const className = common_vendor.ref("");
    const expandedTaskId = common_vendor.ref(null);
    const signedStudents = common_vendor.ref([]);
    common_vendor.onLoad(async (options) => {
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
      if (options.classId) {
        loading.value = true;
        await fetchClassDetails(options.classId);
        loading.value = false;
      }
    });
    const fetchClassDetails = async (classId) => {
      try {
        const response = await api_checkin.getClassCheckinDetailsApi(classId);
        tasks.value = response.sort((a, b) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime());
        const classDetail = await api_checkin.getClassByClassIdApi(classId);
        className.value = classDetail.className;
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/record/teacher-class-details.vue:100", "获取班级签到记录失败:", error);
        common_vendor.index.showToast({ title: "获取记录失败", icon: "none" });
      }
    };
    const toggleDetails = async (taskId) => {
      if (expandedTaskId.value === taskId) {
        expandedTaskId.value = null;
        signedStudents.value = [];
      } else {
        expandedTaskId.value = taskId;
        common_vendor.index.showLoading({ title: "加载名单..." });
        try {
          const res = await api_checkin.getCheckinStatusApi(taskId);
          if (res && res.signRecords) {
            signedStudents.value = res.signRecords.filter((s) => s.signStatus.toUpperCase() === "SIGNED");
          }
        } catch (error) {
          common_vendor.index.__f__("error", "at pages/record/teacher-class-details.vue:118", "获取签到名单失败:", error);
          common_vendor.index.showToast({ title: "加载名单失败", icon: "none" });
        } finally {
          common_vendor.index.hideLoading();
        }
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
        a: common_vendor.sr(navBarRef, "f0be71e2-0", {
          "k": "navBarRef"
        }),
        b: common_vendor.p({
          title: "班级签到记录",
          showBack: true
        }),
        c: common_vendor.t(className.value + " 签到记录" || "签到记录"),
        d: loading.value
      }, loading.value ? {} : tasks.value.length > 0 ? {
        f: common_vendor.f(tasks.value, (task, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(task.id),
            b: common_vendor.t(formatTime(task.createTime)),
            c: common_vendor.t(formatStatus(task.status)),
            d: common_vendor.n(task.status),
            e: common_vendor.o(($event) => toggleDetails(task.id), task.id),
            f: task.id === expandedTaskId.value
          }, task.id === expandedTaskId.value ? common_vendor.e({
            g: common_vendor.t(task.signCode),
            h: common_vendor.t(task.signType === "NUMBER" ? "数字签到" : "二维码签到"),
            i: common_vendor.t(task.signedNumber),
            j: common_vendor.t(task.totalNumber),
            k: common_vendor.t(formatTime(task.endTime)),
            l: common_vendor.t(signedStudents.value.length),
            m: signedStudents.value.length > 0
          }, signedStudents.value.length > 0 ? {
            n: common_vendor.f(signedStudents.value, (student, k1, i1) => {
              return {
                a: common_vendor.t(student.studentName),
                b: student.id
              };
            })
          } : {}, {
            o: common_vendor.t(task.totalNumber - task.signedNumber)
          }) : {}, {
            p: task.id
          });
        })
      } : {}, {
        e: tasks.value.length > 0
      });
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-f0be71e2"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/record/teacher-class-details.js.map
