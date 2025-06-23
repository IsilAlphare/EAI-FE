'use strict';

// 直接配置（临时方案）
const WECHAT_CONFIG = {
  appid: 'wx59f638529f311bff', // 替换为你的小程序AppID
  secret: '7293c39ed6a710b6cad9cc50e78afea0' // 替换为你的小程序Secret
}

// 获取数据库引用
const db = uniCloud.database()
const collection = db.collection('users')

exports.main = async (event, context) => {
  console.log('手机号登录请求:', event)
  
  const { type, phone, password, code, encryptedData, iv } = event
  
  try {
    if (type === 'wechat_phone') {
      return await handleWechatPhoneLogin(code, encryptedData, iv)
    } else if (type === 'phone_password') {
      return await handlePhonePasswordLogin(phone, password)
    } else {
      return {
        success: false,
        message: '不支持的登录类型'
      }
    }
  } catch (error) {
    console.error('登录错误:', error)
    return {
      success: false,
      message: '登录失败: ' + error.message
    }
  }
}

// 微信手机号授权登录
async function handleWechatPhoneLogin(code, encryptedData, iv) {
  if (!code) {
    return {
      success: false,
      message: '缺少授权码'
    }
  }
  
  try {
    // 1. 获取微信用户信息
    const wxUserInfo = await getWechatUserInfo(code)
    if (!wxUserInfo.success) {
      return wxUserInfo
    }
    
    // 2. 解密手机号（如果有加密数据）
    let phoneNumber = null
    if (encryptedData && iv) {
      try {
        const phoneData = await decryptWechatData(encryptedData, iv, wxUserInfo.session_key)
        phoneNumber = phoneData.phoneNumber
      } catch (decryptError) {
        console.error('解密手机号失败:', decryptError)
      }
    }
    
    // 3. 查询或创建用户
    let userQuery = await collection.where({
      openid: wxUserInfo.openid
    }).get()
    
    const userData = {
      openid: wxUserInfo.openid,
      unionid: wxUserInfo.unionid,
      phone: phoneNumber,
      isWechatBound: true,
      lastLoginTime: new Date(),
      updateTime: new Date()
    }
    
    let userId, userInfo
    
    if (userQuery.data.length === 0) {
      // 新用户注册
      userData.createTime = new Date()
      userData.name = phoneNumber ? phoneNumber.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '微信用户'
      userData.role = 'STUDENT'
      userData.id = Date.now()
      userData.officialEmail = ''
      userData.officialNumber = ''
      userData.userAvatar = ''
      userData.englishName = ''
      userData.gender = null
      userData.birthday = null
      userData.contentEmail = null
      userData.pid = 0
      
      const addResult = await collection.add(userData)
      userId = addResult.id
      userInfo = { ...userData, _id: userId }
    } else {
      // 更新用户信息
      userId = userQuery.data[0]._id
      await collection.doc(userId).update(userData)
      userInfo = { ...userQuery.data[0], ...userData }
    }
    
    // 生成token
    const token = generateToken(wxUserInfo.openid)
    
    return {
      success: true,
      message: '登录成功',
      data: {
        userInfo: userInfo,
        token: token,
        loginType: 'wechat_phone'
      }
    }
    
  } catch (error) {
    console.error('微信登录失败:', error)
    return {
      success: false,
      message: '微信登录失败: ' + error.message
    }
  }
}

// 手机号密码登录
async function handlePhonePasswordLogin(phone, password) {
  if (!phone || !password) {
    return {
      success: false,
      message: '手机号和密码不能为空'
    }
  }
  
  try {
    const userQuery = await collection.where({
      phone: phone
    }).get()
    
    if (userQuery.data.length === 0) {
      return {
        success: false,
        message: '用户不存在，请先注册'
      }
    }
    
    const user = userQuery.data[0]
    
    if (user.password !== password) {
      return {
        success: false,
        message: '密码错误'
      }
    }
    
    await collection.doc(user._id).update({
      lastLoginTime: new Date(),
      updateTime: new Date()
    })
    
    const token = generateToken(user.phone)
    
    return {
      success: true,
      message: '登录成功',
      data: {
        userInfo: user,
        token: token,
        loginType: 'phone_password'
      }
    }
    
  } catch (error) {
    console.error('手机号登录失败:', error)
    return {
      success: false,
      message: '登录失败: ' + error.message
    }
  }
}

// 获取微信用户信息
async function getWechatUserInfo(code) {
  try {
    const result = await uniCloud.httpclient.request(
      'https://api.weixin.qq.com/sns/jscode2session', {
        method: 'GET',
        data: {
          appid: WECHAT_CONFIG.appid,
          secret: WECHAT_CONFIG.secret,
          js_code: code,
          grant_type: 'authorization_code'
        },
        dataType: 'json'
      }
    )
    
    if (result.data.errcode) {
      return {
        success: false,
        message: '获取微信用户信息失败: ' + result.data.errmsg
      }
    }
    
    return {
      success: true,
      openid: result.data.openid,
      unionid: result.data.unionid,
      session_key: result.data.session_key
    }
  } catch (error) {
    return {
      success: false,
      message: '请求微信接口失败: ' + error.message
    }
  }
}

// 解密微信数据
async function decryptWechatData(encryptedData, iv, sessionKey) {
  const crypto = require('crypto')
  
  const sessionKeyBuffer = Buffer.from(sessionKey, 'base64')
  const encryptedBuffer = Buffer.from(encryptedData, 'base64')
  const ivBuffer = Buffer.from(iv, 'base64')
  
  const decipher = crypto.createDecipheriv('aes-128-cbc', sessionKeyBuffer, ivBuffer)
  decipher.setAutoPadding(true)
  
  let decrypted = decipher.update(encryptedBuffer, null, 'utf8')
  decrypted += decipher.final('utf8')
  
  return JSON.parse(decrypted)
}

// 生成token
function generateToken(identifier) {
  const timestamp = Date.now()
  const randomStr = Math.random().toString(36).substring(2)
  return Buffer.from(`${identifier}_${timestamp}_${randomStr}`).toString('base64')
}
