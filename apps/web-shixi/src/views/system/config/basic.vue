<script lang="ts" setup>
import type { FormSchema } from '../../../../../../packages/@core/ui-kit/form-ui/src/types';

import type { SystemConfigApi } from '#/api/system/config';

import { onMounted, ref } from 'vue';

import { preferences, updatePreferences } from '@vben/preferences';

import { Card, message, Spin } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { getStorageEngines } from '#/api';
import { getConfigByGroupApi, saveConfigByGroupApi } from '#/api/system/config';

interface StorageSchema extends FormSchema {
  storageType: string;
}

const loading = ref(false);
const schema: StorageSchema[] = [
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
      autoSelect: 'first',
    },
    storageType: 'string',
    // 菜单接口
    fieldName: 'storageEngine',
    label: '存储引擎',
  },
  {
    component: 'Input',
    storageType: 'string',
    fieldName: 'title',
    label: '应用标题',
    componentProps: {
      placeholder: '请输入应用标题',
    },
  },
];

const [BaseForm, baseFormApi] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 在label后显示一个冒号
    colon: true,
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
  },
  resetButtonOptions: {
    content: '刷新',
  },
  fieldMappingTime: [['rangePicker', ['startTime', 'endTime'], 'YYYY-MM-DD']],
  // 提交函数
  handleSubmit: onSubmit,
  handleReset: handleSetFormValue,

  // 垂直布局，label和input在不同行，值为vertical
  // 水平布局，label和input在同一行
  layout: 'horizontal',
  schema,
  // 大屏一行显示3个，中屏一行显示2个，小屏一行显示1个
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
});

async function onSubmit(values: Record<string, any>) {
  loading.value = true;
  baseFormApi.setState({
    submitButtonOptions: {
      loading: true,
    },
  });
  const data: SystemConfigApi.Config[] = [];
  Object.keys(values).forEach((key) => {
    const type =
      schema.find((item) => item.fieldName === key)?.storageType || 'string';
    if (key === 'title') {
      preferences.app.name = values[key];
      updatePreferences({
        app: {
          name: values[key],
        },
      });
    }
    data.push({
      key,
      value: values[key],
      group: 'basic',
      type,
    });
  });
  try {
    await saveConfigByGroupApi('basic', data);
    message.success('保存成功');
  } finally {
    baseFormApi.setState({
      submitButtonOptions: {
        loading: false,
      },
    });
    loading.value = false;
  }
}

async function handleSetFormValue() {
  const groups = await getConfigByGroupApi('basic');

  groups.forEach((group) => {
    baseFormApi.setValues({
      [group.key]: group.value,
    });
  });
}

onMounted(() => {
  handleSetFormValue();
});
</script>

<template>
  <Spin :spinning="loading">
    <Card title="基础示例">
      <BaseForm />
    </Card>
  </Spin>
</template>
