// src/api/user.ts
import { request } from '@/utils/request';

// 更新用户信息的请求体接口
interface UpdateUserInfoRequest {
    userAvatar?: string | null;
    englishName?: string | null;
    gender?: 'MALE' | 'FEMALE' | 'UNKNOWN' | null;
    birthday?: string | null;
    contentEmail?: string | null;
    // lastLoginTime 和其他字段通常由后端自动处理，前端无需发送
}

/**
 * 修改用户信息
 * PUT /api/auth
 * @param data 需要修改的用户信息
 */
export const updateUserProfileApi = (data: UpdateUserInfoRequest): Promise<void> => {
    return request<void>({
        url: '/auth',
        method: 'PUT',
        data
    });
};