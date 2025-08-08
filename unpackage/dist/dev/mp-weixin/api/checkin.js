"use strict";
const utils_request = require("../utils/request.js");
const createCheckinApi = (data) => {
  return utils_request.request({
    url: "/sign/create",
    method: "POST",
    data
  });
};
const getCheckinStatusApi = (signTaskId) => {
  return utils_request.request({
    url: `/sign/status/${signTaskId}`,
    method: "GET"
  });
};
const endCheckinApi = (params) => {
  return utils_request.request({
    url: "/sign/end",
    method: "POST",
    params,
    data: {}
  });
};
const getActiveCheckinApi = (params) => {
  return utils_request.request({
    url: "/sign/active",
    method: "GET",
    params
  });
};
const getClassCheckinDetailsApi = (classId) => {
  return utils_request.request({
    url: `/sign/class/${classId}`,
    method: "GET"
  });
};
const getClassByStudentApi = (officialNumber) => {
  return utils_request.request({
    url: `/class/student/${officialNumber}`,
    method: "GET"
  });
};
const submitCheckinApi = (data) => {
  return utils_request.request({
    url: "/sign/submit",
    method: "POST",
    data
  });
};
const getAllTeacherCheckinTasksApi = (teacherId) => {
  return utils_request.request({
    url: `/sign/all`,
    method: "GET",
    params: { teacherId }
  });
};
exports.createCheckinApi = createCheckinApi;
exports.endCheckinApi = endCheckinApi;
exports.getActiveCheckinApi = getActiveCheckinApi;
exports.getAllTeacherCheckinTasksApi = getAllTeacherCheckinTasksApi;
exports.getCheckinStatusApi = getCheckinStatusApi;
exports.getClassByStudentApi = getClassByStudentApi;
exports.getClassCheckinDetailsApi = getClassCheckinDetailsApi;
exports.submitCheckinApi = submitCheckinApi;
//# sourceMappingURL=../../.sourcemap/mp-weixin/api/checkin.js.map
