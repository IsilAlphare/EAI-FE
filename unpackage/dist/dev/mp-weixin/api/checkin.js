"use strict";
const utils_request = require("../utils/request.js");
const createCheckinApi = (data) => {
  return utils_request.request({
    url: "/checkin/create",
    method: "POST",
    data
  });
};
const getCheckinStatusApi = (checkinId) => {
  return utils_request.request({
    url: `/checkin/status/${checkinId}`,
    method: "GET"
  });
};
const endCheckinApi = (data) => {
  return utils_request.request({
    url: "/checkin/end",
    method: "POST",
    data
  });
};
const getActiveCheckinApi = () => {
  return utils_request.request({
    url: "/checkin/active",
    method: "GET"
  });
};
const submitCheckinApi = (data) => {
  return utils_request.request({
    url: "/checkin/submit",
    method: "POST",
    data
  });
};
exports.createCheckinApi = createCheckinApi;
exports.endCheckinApi = endCheckinApi;
exports.getActiveCheckinApi = getActiveCheckinApi;
exports.getCheckinStatusApi = getCheckinStatusApi;
exports.submitCheckinApi = submitCheckinApi;
//# sourceMappingURL=../../.sourcemap/mp-weixin/api/checkin.js.map
