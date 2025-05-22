import type { VbenFormSchema } from '#/adapter/form';
import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { StorageApi } from '#/api';

import { useAccess } from '@vben/access';
import { $t } from '@vben/locales';

import { getStorageEngines } from '#/api';

const { hasAccessByCodes } = useAccess();

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'name',
      label: $t('system.role.roleName'),
      rules: 'required',
    },
    {
      component: 'Textarea',
      fieldName: 'remark',
      label: $t('system.role.remark'),
    },
    {
      component: 'Input',
      fieldName: 'menus',
      formItemClass: 'items-start',
      label: $t('system.role.setPermissions'),
      modelPropName: 'modelValue',
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'name',
      label: $t('storage.originalName'),
    },
    {
      component: 'ApiSelect',
      componentProps: {
        afterFetch: (data: string[]) => {
          return data.map((item: string) => ({
            label: item,
            value: item,
          }));
        },
        api: getStorageEngines,
        mode: 'multiple',
      },
      fieldName: 'storage',
      label: $t('storage.storage'),
    },
    {
      component: 'RangePicker',
      fieldName: 'createTime',
      label: $t('storage.createTime'),
    },
  ];
}

export function useColumns<T = StorageApi.Storage>(
  onActionClick: OnActionClickFn<T>,
): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'originalName',
      title: $t('storage.originalName'),
      width: 350,
      cellRender: {
        name: 'CellLink',
        props: {
          text: (value: StorageApi.Storage) => {
            return value.originalName;
          },
          href: (value: StorageApi.Storage) => {
            return value.url;
          },
          target: '_blank',
        },
      },
    },
    {
      field: 'size',
      minWidth: 100,
      title: $t('storage.size'),
      formatter: 'CellFileSize',
    },
    {
      field: 'mimetype',
      title: $t('storage.mimetype'),
    },
    {
      field: 'storage',
      title: $t('storage.storage'),
    },
    {
      field: 'createTime',
      title: $t('storage.createTime'),
      formatter: 'CellDate',
      width: 200,
    },
    {
      align: 'center',
      cellRender: {
        attrs: {
          nameField: 'name',
          nameTitle: $t('storage.name'),
          onClick: onActionClick,
          hideOperation: () => {
            const codes = ['edit'];
            if (!hasAccessByCodes(['storage:delete'])) {
              codes.push('delete');
            }
            return codes;
          },
        },
        name: 'CellOperation',
        options: [
          {
            code: 'download',
            text: '下载',
          },
          'edit',
          'delete',
        ],
      },
      field: 'operation',
      fixed: 'right',
      title: $t('system.role.operation'),
      width: 130,
    },
  ];
}
