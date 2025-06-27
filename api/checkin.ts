// src/api/checkin.js
import { request } from '@/utils/request.ts' // 引入你的请求封装

// 教师 - 创建签到
export const createCheckinApi = (data) => {
  return request({
    url: '/checkin/create',
    method: 'POST',
    data
  })
}

// 教师 - 获取签到状态
export const getCheckinStatusApi = (checkinId) => {
  return request({
    url: `/checkin/status/${checkinId}`,
    method: 'GET'
  })
}

// 教师 - 结束签到
export const endCheckinApi = (data) => {
  return request({
    url: '/checkin/end',
    method: 'POST',
    data
  })
}

// 学生 - 查询当前活动签到
export const getActiveCheckinApi = () => {
  return request({
    url: '/checkin/active',
    method: 'GET'
  })
}

// 学生 - 提交签到
export const submitCheckinApi = (data) => {
  return request({
    url: '/checkin/submit',
    method: 'POST',
    data
  })
}
