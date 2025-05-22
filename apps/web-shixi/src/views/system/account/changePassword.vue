<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { useAccessStore } from '@vben/stores';

import { message, Spin, Step, Steps } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { changePasswordApi, verifyPasswordApi } from '#/api';

const currentTab = ref(0);
const loading = ref(false);

const [Modal, modalApi] = useVbenModal({
  footer: false,
  fullscreenButton: false,
  onCancel() {
    modalApi.close();
  },
  title: $t('system.account.changePassword'),
});

const [FirstForm, firstFormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
    },
  },
  handleSubmit: async (values: Record<string, any>) => {
    loading.value = true;
    try {
      await verifyPasswordApi({
        password: values.oldPassword,
      });
      currentTab.value = 1;
    } finally {
      loading.value = false;
    }
  },
  layout: 'vertical',
  submitOnEnter: true,
  resetButtonOptions: {
    show: false,
  },
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder: '请输入密码',
        autocomplete: 'oldPassword',
        type: 'password',
      },
      fieldName: 'oldPassword',
      label: '当前密码',
      rules: 'required',
    },
  ],
  submitButtonOptions: {
    content: '下一步',
  },
  wrapperClass: 'grid-cols-1 md:grid-cols-1 lg:grid-cols-1',
});

const [SecondForm, secondFormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
    },
  },
  handleReset: () => {
    currentTab.value = 0;
  },
  handleSubmit: () => {
    currentTab.value = 2;
  },
  submitButtonOptions: {
    content: '下一步',
  },
  layout: 'vertical',
  resetButtonOptions: {
    content: '上一步',
  },
  submitOnEnter: true,
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder: '请输入新密码',
        autocomplete: 'newPassword',
        type: 'password',
      },
      fieldName: 'newPassword',
      label: '新密码',
      rules: 'required',
    },
  ],
  wrapperClass: 'grid-cols-1 md:grid-cols-1 lg:grid-cols-1',
});

const [ThirdForm, thirdFormApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
    },
  },
  handleReset: () => {
    currentTab.value = 1;
  },
  handleSubmit: handleMergeSubmit,
  layout: 'vertical',
  submitOnEnter: true,
  resetButtonOptions: {
    content: '上一步',
  },
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder: '请输入再次密码',
        autocomplete: 'repeatPassword',
        type: 'password',
      },
      fieldName: 'repeatPassword',
      label: '重复密码',
      rules: 'required',
    },
  ],
  wrapperClass: 'grid-cols-1 md:grid-cols-1 lg:grid-cols-1',
});

async function handleMergeSubmit() {
  const values = await firstFormApi
    .merge(secondFormApi)
    .merge(thirdFormApi)
    .submitAllForm(true);
  loading.value = true;
  if (values.newPassword !== values.repeatPassword) {
    loading.value = false;
    message.error('两次密码不一致');
    return;
  }

  try {
    await changePasswordApi({
      oldPassword: values.oldPassword,
      newPassword: values.newPassword,
    });
    message.success('修改成功,请重新登录');
    useAccessStore().setLoginExpired(true);
  } finally {
    modalApi.close();
    currentTab.value = 0;

    loading.value = false;
  }
}
</script>

<template>
  <Modal>
    <Spin :spinning="loading">
      <div class="mx-auto max-w-lg">
        <Steps :current="currentTab" class="steps">
          <Step title="旧密码" />
          <Step title="新密码" />
          <Step title="确认密码" />
        </Steps>
        <div class="p-10">
          <FirstForm v-show="currentTab === 0" />
          <SecondForm v-show="currentTab === 1" />
          <ThirdForm v-show="currentTab === 2" />
        </div>
      </div>
    </Spin>
  </Modal>
</template>

<style lang="less" scoped></style>
