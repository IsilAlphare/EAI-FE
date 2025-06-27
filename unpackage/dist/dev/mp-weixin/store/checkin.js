"use strict";
const common_vendor = require("../common/vendor.js");
const api_checkin = require("../api/checkin.js");
const useCheckinStore = common_vendor.defineStore("checkin", () => {
  const getInitialState = () => ({
    isActive: false,
    checkinId: null,
    method: null,
    code: null,
    totalStudentCount: 50,
    checkedInStudents: []
  });
  const getInitialStudentState = () => false;
  const session = common_vendor.ref(getInitialState());
  const studentHasCheckedIn = common_vendor.ref(getInitialStudentState());
  const checkedInCount = common_vendor.computed(() => session.value.checkedInStudents.length);
  const fetchCheckinStatus = async () => {
    if (!session.value.isActive || !session.value.checkinId) {
      return;
    }
    try {
      const res = await api_checkin.getCheckinStatusApi(session.value.checkinId);
      session.value.checkedInStudents = res.checkedInStudents;
    } catch (error) {
      common_vendor.index.__f__("error", "at store/checkin.ts:52", "【教师端】X. 轮询API失败，进入 catch 块", error);
    }
  };
  const createCheckin = async ({ method, code = null }) => {
    try {
      const requestData = { method };
      if (method === "number" && code) {
        requestData.code = code;
      }
      const res = await api_checkin.createCheckinApi(requestData);
      session.value.isActive = true;
      session.value.checkinId = res.checkinId;
      session.value.method = method;
      if (method === "number") {
        session.value.code = code || res.code;
      } else {
        session.value.code = res.qrCodeContent;
      }
      session.value.checkedInStudents = [];
      resetStudentStatus();
      return Promise.resolve();
    } catch (error) {
      common_vendor.index.__f__("error", "at store/checkin.ts:86", "创建签到失败:", error);
      return Promise.reject(error);
    }
  };
  const endCheckin = async () => {
    if (!session.value.checkinId)
      return;
    try {
      await api_checkin.endCheckinApi({ checkinId: session.value.checkinId });
    } catch (error) {
      common_vendor.index.__f__("error", "at store/checkin.ts:98", "调用结束签到API失败(但仍会重置前端状态):", error);
    } finally {
      session.value.isActive = false;
      session.value.checkinId = null;
      session.value.method = null;
      session.value.code = null;
      session.value.checkedInStudents = [];
      resetStudentStatus();
    }
  };
  const studentFetchActiveSession = async () => {
    common_vendor.index.__f__("log", "at store/checkin.ts:111", "【学生端】1. 开始执行 studentFetchActiveSession");
    try {
      const res = await api_checkin.getActiveCheckinApi();
      common_vendor.index.__f__("log", "at store/checkin.ts:114", "【学生端】2. API 调用成功，收到的原始 data:", res);
      session.value.isActive = res.isActive;
      if (res.isActive) {
        session.value.checkinId = res.checkinId;
        session.value.method = res.method;
        common_vendor.index.__f__("log", "at store/checkin.ts:120", "【学生端】3. 判断为有活动签到，设置 session.isActive = true");
      } else {
        resetStudentStatus();
        common_vendor.index.__f__("log", "at store/checkin.ts:123", "【学生端】3. 判断为无活动签到，设置 session.isActive = false");
      }
      return Promise.resolve(res);
    } catch (error) {
      common_vendor.index.__f__("error", "at store/checkin.ts:127", "【学生端】X. API 调用失败，进入 catch 块", error);
      session.value.isActive = false;
      resetStudentStatus();
      return Promise.reject(error);
    }
  };
  const studentSubmitCheckin = async (code) => {
    if (!session.value.checkinId) {
      common_vendor.index.showToast({ title: "当前无签到任务", icon: "none" });
      return Promise.reject({ message: "No active checkin" });
    }
    try {
      await api_checkin.submitCheckinApi({ checkinId: session.value.checkinId, code });
      common_vendor.index.showToast({ title: "签到成功！", icon: "success" });
      setStudentCheckedIn(true);
      return Promise.resolve();
    } catch (error) {
      return Promise.reject(error);
    }
  };
  const setStudentCheckedIn = (status) => {
    studentHasCheckedIn.value = status;
  };
  const resetStudentStatus = () => {
    studentHasCheckedIn.value = false;
  };
  const $reset = () => {
    session.value = getInitialState();
    studentHasCheckedIn.value = getInitialStudentState();
    common_vendor.index.__f__("log", "at store/checkin.ts:163", "【checkinStore】状态已手动重置！");
  };
  return {
    session,
    studentHasCheckedIn,
    checkedInCount,
    createCheckin,
    fetchCheckinStatus,
    endCheckin,
    studentFetchActiveSession,
    studentSubmitCheckin,
    setStudentCheckedIn,
    resetStudentStatus,
    // 你之前已经有了一个类似功能的函数，也可以用它
    $reset
    // <-- 导出我们新的标准重置函数
  };
});
exports.useCheckinStore = useCheckinStore;
//# sourceMappingURL=../../.sourcemap/mp-weixin/store/checkin.js.map
