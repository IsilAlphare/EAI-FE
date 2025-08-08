"use strict";
const utils_request = require("../utils/request.js");
const updateUserProfileApi = (data) => {
  return utils_request.request({
    url: "/auth",
    method: "PUT",
    data
  });
};
exports.updateUserProfileApi = updateUserProfileApi;
//# sourceMappingURL=../../.sourcemap/mp-weixin/api/user.js.map
