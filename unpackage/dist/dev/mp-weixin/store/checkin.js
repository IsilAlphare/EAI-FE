"use strict";
const common_vendor = require("../common/vendor.js");
const defaultSession = {
  isActive: false,
  method: "none",
  code: "",
  classes: [],
  startTime: null,
  endTime: null,
  checkedInStudents: [],
  totalStudentCount: 48
  // 模拟一个班级总人数
};
const useCheckinStore = common_vendor.defineStore("checkin", () => {
  const session = common_vendor.ref({ ...defaultSession });
  const checkedInCount = common_vendor.computed(() => session.value.checkedInStudents.length);
  const isStudentCheckedIn = (studentId) => {
    return session.value.checkedInStudents.some((s) => s.id === studentId);
  };
  const startCheckin = (config) => {
    session.value.isActive = true;
    session.value.method = config.method;
    session.value.code = config.code;
    session.value.startTime = Date.now();
    session.value.endTime = Date.now() + 5 * 60 * 1e3;
    session.value.checkedInStudents = [];
  };
  const regenerateCode = (newCode) => {
    if (session.value.isActive) {
      session.value.code = newCode;
    }
  };
  const endCheckin = () => {
    session.value = { ...defaultSession };
  };
  const attemptCheckin = (student, inputCode) => {
    if (!session.value.isActive) {
      return { success: false, message: "签到尚未开始" };
    }
    if (isStudentCheckedIn(student.id)) {
      return { success: false, message: "您已签到，请勿重复操作" };
    }
    if (session.value.method === "number" && inputCode !== session.value.code) {
      return { success: false, message: "签到码错误" };
    }
    session.value.checkedInStudents.push({ ...student, time: Date.now() });
    return { success: true, message: "签到成功！" };
  };
  return {
    session,
    checkedInCount,
    isStudentCheckedIn,
    startCheckin,
    regenerateCode,
    endCheckin,
    attemptCheckin
  };
}, {
  // 推荐：为了让签到状态在小程序关闭后也能保留（模拟真实场景），可以开启持久化
  persist: true
});
exports.useCheckinStore = useCheckinStore;
//# sourceMappingURL=../../.sourcemap/mp-weixin/store/checkin.js.map
