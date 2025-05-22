import type { Recordable } from '@vben/types';

import type { PagenationList } from '../api.type';

import { requestClient } from '#/api/request';

export namespace SystemUserApi {
  /** 系统用户 */
  export type SystemUser = {
    [key: string]: any;
    /** 头像 */
    avatar?: string;
    /** 创建时间 */
    createTime: string;
    /** 部门 */
    dept: string[];
    /** 邮箱 */
    email?: string;
    /** ID */
    id: number;
    /** 手机号 */
    mobile?: string;
    /** 昵称 */
    nickname: string;
    /** 密码 */
    password?: string;
    /** 角色 */
    roles: string[];
    /** 状态 */
    status: number;
    /** 更新时间 */
    updateTime: string;
    /** 用户名 */
    username: string;
  };
}

/**
 * 获取用户列表数据
 */
async function getUserListApi(params: Recordable<any>) {
  return requestClient.get<PagenationList<SystemUserApi.SystemUser>>('/users', {
    params,
  });
}

/**
 * 创建用户
 * @param data 用户数据
 */
async function createUserApi(data: Omit<SystemUserApi.SystemUser, 'id'>) {
  return requestClient.post('/users', data);
}

/**
 * 更新用户
 *
 * @param id 用户 ID
 * @param data 用户数据
 */
async function updateUserApi(
  id: number,
  data: Omit<SystemUserApi.SystemUser, 'id'>,
) {
  return requestClient.put(`/users/${id}`, data);
}

/**
 * 删除用户
 * @param id 用户 ID
 */
async function deleteUserApi(id: number) {
  return requestClient.delete('/users', {
    data: { ids: [id] },
  });
}

/**
 * 用户名是否存在
 * @param id
 * @param username 用户名
 */
async function checkUserNameApi(id: number, username: string) {
  return requestClient.get<boolean>(`/users/verify-username`, {
    params: { id, username },
  });
}

export {
  checkUserNameApi,
  createUserApi,
  deleteUserApi,
  getUserListApi,
  updateUserApi,
};
