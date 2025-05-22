import type { ShixiUserInfo } from '#/store';

import { requestClient } from '#/api/request';

/**
 * 获取用户信息
 */
export async function getUserInfoApi() {
  return requestClient.get<ShixiUserInfo>('/account');
}

/**
 * 更新用户信息
 */
export async function updateUserInfoApi(
  data: Partial<
    Pick<ShixiUserInfo, 'avatar' | 'email' | 'nickname' | 'phone'>
  > & {
    password?: string;
  },
) {
  return requestClient.put('/account', data);
}
