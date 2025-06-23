'use strict';

const db = uniCloud.database()

// 短信验证码存储（生产环境建议使用Redis）
const smsCodeCache = new Map()

exports.main = async (event, context) => {
  console.log('短信登录请求:', event)
  
  const { action, phone, code } = event
  
  try {
    if (action === 'sendCode') {
      return await sendSmsCode(phone)
    } else if (action === 'login') {
      return await verifySmsLogin(phone, code)
    } else {
      return {
        success: false,
        message: '不支持的操作类型'
      }
    }
  } catch (error) {
    console.error('短信登录错误:', error)
    return {
      success: false,
      message: '操作失败: ' + error.message
    }
  }
}

// 发送短信验证码
async function sendSmsCode(phone) {
  // 验证手机号格式
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    return {
      success: false,
      message: '手机号格式不正确'
    }
  }
  
  // 检查发送频率限制（1分钟只能发送1次）
  const lastSendTime = smsCodeCache.get(`time_${phone}`)
  const now = Date.now()
  
  if (lastSendTime && (now - lastSendTime) < 60000) {
    return {
      success: false,
      message: '发送过于频繁，请稍后再试'
    }
  }
  
  try {
    // 生成6位验证码
    const smsCode = generateSmsCode()
    
    // 发送短信（这里先用模拟的方式）
    const sendResult = await sendSms(phone, smsCode)
    
    if (sendResult.success) {
      // 保存验证码到缓存（5分钟有效期）
      smsCodeCache.set(`code_${phone}`, {
        code: smsCode,
        timestamp: now,
        attempts: 0 // 验证尝试次数
      })
      
      // 记录发送时间
      smsCodeCache.set(`time_${phone}`, now)
      
      // 清理过期验证码
      cleanExpiredCodes()
      
      return {
        success: true,
        message: '验证码已发送'
      }
    } else {
      return {
        success: false,
        message: sendResult.message || '发送失败'
      }
    }
    
  } catch (error) {
    console.error('发送短信失败:', error)
    return {
      success: false,
      message: '发送失败，请稍后重试'
    }
  }
}

// 验证码登录
async function verifySmsLogin(phone, inputCode) {
  if (!phone || !inputCode) {
    return {
      success: false,
      message: '手机号和验证码不能为空'
    }
  }
  
  // 获取缓存的验证码
  const cacheData = smsCodeCache.get(`code_${phone}`)
  
  if (!cacheData) {
    return {
      success: false,
      message: '验证码已过期，请重新获取'
    }
  }
  
  // 检查过期时间（5分钟）
  const now = Date.now()
  if (now - cacheData.timestamp > 300000) {
    smsCodeCache.delete(`code_${phone}`)
    return {
      success: false,
      message: '验证码已过期，请重新获取'
    }
  }
  
  // 检查尝试次数（最多3次）
  if (cacheData.attempts >= 3) {
    smsCodeCache.delete(`code_${phone}`)
    return {
      success: false,
      message: '验证错误次数过多，请重新获取验证码'
    }
  }
  
  // 验证码校验
  if (inputCode !== cacheData.code) {
    cacheData.attempts++
    return {
      success: false,
      message: `验证码错误，还可尝试${3 - cacheData.attempts}次`
    }
  }
  
  // 验证成功，删除验证码
  smsCodeCache.delete(`code_${phone}`)
  smsCodeCache.delete(`time_${phone}`)
  
  try {
    // 查询或创建用户
    const userCollection = db.collection('users')
    const userQuery = await userCollection.where({
      phone: phone
    }).get()
    
    let userInfo
    
    if (userQuery.data.length === 0) {
      // 新用户注册
      const userData = {
        phone: phone,
        name: phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'),
        role: 'STUDENT',
        createTime: new Date(),
        updateTime: new Date(),
        lastLoginTime: new Date(),
        id: Date.now(),
        officialEmail: '',
        officialNumber: '',
        userAvatar: '',
        englishName: '',
        gender: null,
        birthday: null,
        contentEmail: null,
        pid: 0
      }
      
      const addResult = await userCollection.add(userData)
      userInfo = { ...userData, _id: addResult.id }
      
      console.log('新用户注册成功:', userInfo)
      
    } else {
      // 老用户登录
      const userId = userQuery.data[0]._id
      await userCollection.doc(userId).update({
        lastLoginTime: new Date(),
        updateTime: new Date()
      })
      userInfo = userQuery.data[0]
      
      console.log('老用户登录成功:', userInfo)
    }
    
    // 生成token
    const token = generateToken(phone)
    
    return {
      success: true,
      message: '登录成功',
      data: {
        userInfo: userInfo,
        token: token,
        loginType: 'sms_login',
        isNewUser: userQuery.data.length === 0
      }
    }
    
  } catch (error) {
    console.error('用户登录处理失败:', error)
    return {
      success: false,
      message: '登录失败，请重试'
    }
  }
}

// 发送短信（模拟实现，后续可接入真实短信服务）
async function sendSms(phone, code) {
  console.log(`发送短信到 ${phone}，验证码：${code}`)
  
  // 这里可以接入真实的短信服务
  // 例如：阿里云短信、腾讯云短信等
  
  return {
    success: true,
    message: '发送成功'
  }
}

// 生成6位数字验证码
function generateSmsCode() {
  // 开发环境固定返回123456，便于测试
  if (process.env.NODE_ENV === 'development') {
    return '123456'
  }
  
  return Math.random().toString().slice(2, 8).padEnd(6, '0')
}

// 生成token
function generateToken(phone) {
  const timestamp = Date.now()
  const randomStr = Math.random().toString(36).substring(2)
  return Buffer.from(`${phone}_${timestamp}_${randomStr}`).toString('base64')
}

// 清理过期验证码
function cleanExpiredCodes() {
  const now = Date.now()
  for (const [key, value] of smsCodeCache.entries()) {
    if (key.startsWith('code_') && value.timestamp && (now - value.timestamp) > 300000) {
      smsCodeCache.delete(key)
      // 同时删除对应的时间记录
      const phone = key.replace('code_', '')
      smsCodeCache.delete(`time_${phone}`)
    }
  }
}
