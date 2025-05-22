import type { Recordable } from '@vben/types';

import type { PagenationList } from '../api.type';

import { requestClient } from '../request';

export namespace StorageApi {
  export interface Storage {
    [key: string]: any;
    originalName: string;
    url: string;
    size: number;
    mimetype: string;
    storage: string;
    hash: string;
  }
}

async function getStorageEngines() {
  return requestClient.get<string[]>('/storage/engines');
}

async function getStorageList(params: Recordable<any>) {
  return requestClient.get<PagenationList<StorageApi.Storage>>('/storage', {
    params,
  });
}

async function deleteStorage(ids: number[]) {
  return requestClient.delete(`/storage`, {
    data: { ids },
  });
}

export { deleteStorage, getStorageEngines, getStorageList };
