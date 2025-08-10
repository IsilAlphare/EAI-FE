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
    const navBarRef = common_vendor.ref(null);
    const userStore = store_user.useUserStore();
    const loading = common_vendor.ref(false);
    const className = common_vendor.ref("");
    common_vendor.ref([]);
    const recordsWithStatus = common_vendor.ref([]);
    const expandedRecordId = common_vendor.ref(null);
    common_vendor.onMounted(async () => {
      await common_vendor.nextTick$1();
      if (userStore.isLoggedIn && userStore.userInfo.role === "STUDENT") {
        loading.value = true;
        await fetchStudentRecords();
        loading.value = false;
      }
    });
    const fetchStudentRecords = async () => {
      const officialNumber = userStore.userInfo.officialNumber;
      if (!officialNumber) {
        common_vendor.index.showToast({ title: "学号缺失，请重新登录", icon: "none" });
        return;
      }
      try {
        const studentClasses = await api_checkin.getClassByStudentApi(officialNumber);
        common_vendor.index.__f__("log", "at pages/record/student.vue:86", studentClasses);
        if (!studentClasses || studentClasses.length === 0) {
          common_vendor.index.showToast({ title: "未找到所在班级", icon: "none" });
          return;
        }
        const studentClass = studentClasses[0];
        const classId = studentClass.classId;
        className.value = studentClass.className;
        common_vendor.index.__f__("log", "at pages/record/student.vue:95", classId);
        const tasks = await api_checkin.getClassCheckinDetailsApi(classId);
        const records = [];
        for (const task of tasks) {
          const studentStatus = await api_checkin.getStudentStatusApi(task.id, officialNumber);
          records.push({
            ...task,
            studentSignStatus: studentStatus
          });
        }
        recordsWithStatus.value = records.reverse();
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/record/student.vue:109", "获取学生签到记录失败:", error);
        common_vendor.index.showToast({ title: "获取记录失败", icon: "none" });
      }
    };
    const toggleExpand = (recordId) => {
      if (expandedRecordId.value === recordId) {
        expandedRecordId.value = null;
      } else {
        expandedRecordId.value = recordId;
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
        FINISHED: "未签到"
      };
      return statusMap[status] || "未知";
    };
    const formatTime = (time) => {
      if (!time)
        return "进行中";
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
        c: common_vendor.t(className.value || "加载中..."),
        d: loading.value
      }, loading.value ? {} : recordsWithStatus.value.length > 0 ? {
        f: common_vendor.f(recordsWithStatus.value, (record, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.t(record.id),
            b: common_vendor.t(formatTime(record.createTime)),
            c: common_vendor.t(formatStatus(record.status)),
            d: common_vendor.n(record.status),
            e: record.studentSignStatus
          }, record.studentSignStatus ? {
            f: common_vendor.t(formatStudentStatus(record.studentSignStatus)),
            g: common_vendor.n(record.studentSignStatus)
          } : {}, {
            h: record.id === expandedRecordId.value ? 1 : "",
            i: record.id === expandedRecordId.value
          }, record.id === expandedRecordId.value ? {
            j: common_vendor.t(record.signCode),
            k: common_vendor.t(record.signType === "NUMBER" ? "数字签到" : "二维码签到"),
            l: common_vendor.t(formatTime(record.endTime))
          } : {}, {
            m: record.id,
            n: common_vendor.o(($event) => toggleExpand(record.id), record.id)
          });
        })
      } : {}, {
        e: recordsWithStatus.value.length > 0
      });
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-358ce88e"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/record/student.js.map
