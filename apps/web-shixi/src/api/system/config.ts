import { requestClient } from '../request';

export namespace SystemConfigApi {
  /** 系统配置 */
  export interface Config {
    [key: string]: any;
    key: string;
    type: string;
    value?: string;
    group?: string;
  }

  export interface SaveGroupDto {
    config: Config[];
    group: string;
  }
}

async function getConfigByGroupApi(group: string) {
  return requestClient.get<SystemConfigApi.Config[]>(`config/group/${group}`);
}

async function saveConfigByGroupApi(
  group: string,
  config: SystemConfigApi.Config[],
) {
  return requestClient.put(`config/group/${group}`, {
    config,
  });
}

async function getConfigApi(group_key: string) {
  return requestClient.get<SystemConfigApi.Config>(`config/get/${group_key}`);
}

async function saveConfigApi(group_key: string, data: SystemConfigApi.Config) {
  return requestClient.put(`config/set/${group_key}`, data);
}

export {
  getConfigApi,
  getConfigByGroupApi,
  saveConfigApi,
  saveConfigByGroupApi,
};
