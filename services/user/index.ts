export interface IUserInfo {
  id: number
  name: string
  officialEmail: string
  officialNumber: string
  role: 'STUDENT' | 'TEACHER' | 'ADMIN'
  userAvatar: string
  createTime: string
  englishName: string
  gender: 0 |1 | null //男0 女1 未知null
  birthday: string | null
  phone: string | null
  contentEmail: string | null
  pid: number
  openid?: string // 添加微信相关字段
  unionid?: string
  isWechatBound?: boolean
}
