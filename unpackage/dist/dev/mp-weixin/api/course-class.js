"use strict";
const utils_request = require("../utils/request.js");
const getAllCoursesForTeacherApi = (teacherPid) => {
  return utils_request.request({
    url: "/course/all/teacher",
    method: "GET",
    params: { teacherPid }
  });
};
const getClassesByCourseIdApi = (courseId) => {
  return utils_request.request({
    url: `/class/course/${courseId}`,
    method: "GET"
  });
};
exports.getAllCoursesForTeacherApi = getAllCoursesForTeacherApi;
exports.getClassesByCourseIdApi = getClassesByCourseIdApi;
//# sourceMappingURL=../../.sourcemap/mp-weixin/api/course-class.js.map
