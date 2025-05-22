import type { VbenFormSchema } from '#/adapter/form';
import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemRoleApi } from '#/api/system/role';

import { useAccess } from '@vben/access';

import { z } from '#/adapter/form';
import { upload_file } from '#/api/core/upload';
import { getDeptList, getRoleList } from '#/api/system';
import { $t } from '#/locales';

const { hasAccessByCodes } = useAccess();

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'username',
      label: $t('system.user.username'),
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'nickname',
      label: $t('system.user.nickname'),
      rules: 'required',
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: [
          { label: $t('common.enabled'), value: 1 },
          { label: $t('common.disabled'), value: 0 },
        ],
        optionType: 'button',
      },
      defaultValue: 1,
      fieldName: 'status',
      label: $t('system.role.status'),
    },
    {
      component: 'Upload',
      componentProps: {
        // 更多属性见：https://ant.design/components/upload-cn
        accept: '.png,.jpg,.jpeg',
        // 自动携带认证信息
        customRequest: upload_file,
        disabled: false,
        maxCount: 1,
        multiple: false,
        showUploadList: true,
        // 上传列表的内建样式，支持四种基本样式 text, picture, picture-card 和 picture-circle
        listType: 'picture-card',
      },
      fieldName: 'avatar',
      label: $t('system.user.avatar'),
      renderComponentContent: () => {
        return {
          default: () => $t('system.user.uploadAvatar'),
        };
      },
    },
    {
      component: 'Input',
      fieldName: 'password',
      label: $t('system.user.password'),
      rules: z
        .string()
        .min(6, { message: '密码少于6位' })
        .max(20, { message: '密码大于20位' })
        .optional(),
    },
    {
      component: 'Input',
      fieldName: 'email',
      label: $t('system.user.email'),
      rules: z.union([
        z.string().email({ message: '请输入正确的邮箱' }),
        z.literal(''),
        z.undefined(),
      ]),
    },
    {
      component: 'Input',
      fieldName: 'phone',
      label: $t('system.user.phone'),
      rules: z.union([
        z
          .string()
          .regex(
            /^1(3\d|4[5-9]|5[0-35-9]|6[2567]|7[0-8]|8\d|9[0-35-9])\d{8}$/,
            {
              message: '请输入正确的手机号',
            },
          ),
        z.literal(''),
        z.undefined(),
      ]),
    },
    {
      component: 'ApiTreeSelect',
      componentProps: {
        api: getDeptList,
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
        multiple: true,
        class: 'w-full',
      },
      fieldName: 'dept',
      label: $t('system.dept.name'),
    },
    {
      component: 'ApiSelect',
      componentProps: {
        afterFetch: (data: { items: { id: number; name: string }[] }) => {
          return data.items.map((item: any) => ({
            label: item.name,
            value: item.id,
          }));
        },
        api: getRoleList,
        class: 'w-full',
        mode: 'multiple',
      },
      fieldName: 'roles',
      label: $t('system.role.name'),
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'username',
      label: $t('system.user.username'),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { label: $t('common.enabled'), value: 1 },
          { label: $t('common.disabled'), value: 0 },
        ],
      },
      fieldName: 'status',
      label: $t('system.user.status'),
    },
    {
      component: 'ApiTreeSelect',
      componentProps: {
        api: getDeptList,
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
        multiple: true,
      },
      fieldName: 'dept',
      label: $t('system.dept.name'),
    },
    {
      component: 'RangePicker',
      fieldName: 'createTime',
      label: $t('system.role.createTime'),
    },
  ];
}

export function useColumns<T = SystemRoleApi.SystemRole>(
  onActionClick: OnActionClickFn<T>,
  onStatusChange?: (newStatus: any, row: T) => PromiseLike<boolean | undefined>,
): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'username',
      title: $t('system.user.username'),
      width: 250,
    },
    {
      field: 'avatar',
      title: $t('system.user.avatar'),
      cellRender: {
        name: 'CellImage',
      },
    },
    {
      field: 'nickname',
      title: $t('system.user.nickname'),
      width: 250,
    },
    {
      field: 'email',
      title: $t('system.user.email'),
      width: 250,
    },
    {
      field: 'phone',
      title: $t('system.user.phone'),
      width: 250,
    },
    {
      cellRender: {
        attrs: { beforeChange: onStatusChange },
        name: onStatusChange ? 'CellSwitch' : 'CellTag',
      },
      field: 'status',
      title: $t('system.role.status'),
      width: 100,
    },
    {
      field: 'createTime',
      title: $t('system.role.createTime'),
      formatter: 'CellDate',
    },
    {
      align: 'center',
      cellRender: {
        attrs: {
          nameField: 'name',
          nameTitle: $t('system.role.name'),
          onClick: onActionClick,
          hideOperation: (row: any) => {
            if (row.id === 1) {
              return ['delete', 'edit'];
            }
            const codes = [];
            if (!hasAccessByCodes(['system:user:update'])) {
              codes.push('edit');
            }
            if (!hasAccessByCodes(['system:user:delete'])) {
              codes.push('delete');
            }
            return codes;
          },
        },
        name: 'CellOperation',
      },
      field: 'operation',
      fixed: 'right',
      title: $t('system.role.operation'),
      width: 130,
    },
  ];
}
