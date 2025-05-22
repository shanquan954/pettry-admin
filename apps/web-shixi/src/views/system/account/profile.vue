<script lang="ts" setup>
import type { ShixiUserInfo } from '#/store';

import { computed, ref } from 'vue';

import { useVbenModal, z } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { preferences } from '@vben/preferences';
import { useUserStore } from '@vben/stores';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { updateUserInfoApi, upload } from '#/api';

defineOptions({
  name: 'Profile',
});

const userStore = useUserStore();

const avatar = computed(() => {
  return userStore.userInfo?.avatar ?? preferences.app.defaultAvatar;
});

const [Form, formApi] = useVbenForm({
  layout: 'vertical',
  handleSubmit: onSubmit,
  schema: [
    {
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      fieldName: 'nickname',
      label: $t('system.account.nickname'),
      rules: z.string().min(2, {
        message: $t('system.account.nicknameError'),
      }),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      fieldName: 'email',
      label: $t('system.account.email'),
      rules: z
        .string()
        .email({
          message: $t('system.account.emailError'),
        })
        .optional(),
    },
    {
      component: 'Input',
      componentProps: {
        placeholder: '请输入',
      },
      fieldName: 'phone',
      label: $t('system.account.phone'),
      rules: z
        .string()
        .regex(/^1[3-9]\d{9}$/, {
          message: $t('system.account.phoneError'),
        })
        .optional(),
    },
  ],
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal({
  fullscreenButton: false,
  onCancel() {
    modalApi.close();
  },
  onConfirm: async () => {
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = await formApi.getValues();
    modalApi.lock();
    try {
      await updateUserInfoApi(data);
      userStore.setUserInfo({
        ...userStore.userInfo,
        ...data,
      } as ShixiUserInfo);
      message.success({
        content: '成功更新用户信息',
        duration: 2,
      });
      await setTimeout(() => {
        modalApi.close();
      }, 500);
    } finally {
      modalApi.lock(false);
    }
  },
  onOpenChange(isOpen: boolean) {
    if (isOpen) {
      const { userInfo } = userStore;
      formApi.setValues({
        nickname: userInfo?.nickname,
        email: userInfo?.email,
        phone: userInfo?.phone,
      });
    }
  },
  title: $t('system.account.profile'),
});

function onSubmit(values: Record<string, any>) {
  message.loading({
    content: '正在提交中...',
    duration: 0,
    key: 'is-form-submitting',
  });
  modalApi.lock();
  setTimeout(() => {
    modalApi.close();
    message.success({
      content: `提交成功：${JSON.stringify(values)}`,
      duration: 2,
      key: 'is-form-submitting',
    });
  }, 3000);
}

const uploadRef = ref<HTMLInputElement | null>(null);

function onUploadClick() {
  uploadRef.value?.click();
}
async function onUploadChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) {
    try {
      const res = await upload(file);
      await updateUserInfoApi({ avatar: res.url });
      userStore.setUserInfo({
        ...userStore.userInfo,
        avatar: res.url,
      } as ShixiUserInfo);
      message.success({
        content: '成功更新用户头像',
      });
    } finally {
      input.value = '';
    }
  }
}
</script>
<template>
  <Modal>
    <div class="relative mb-4 flex justify-center">
      <div class="group relative w-1/5 overflow-hidden rounded-full">
        <img class="avatar w-full rounded-full" :src="avatar" alt="头像" />
        <div
          class="avatar-mask absolute inset-0 flex cursor-pointer items-center justify-center text-sm text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          @click="onUploadClick"
        >
          {{ $t('system.account.changeAvatar') }}
        </div>
        <input
          type="file"
          class="hidden"
          ref="uploadRef"
          accept="image/*"
          @change="onUploadChange"
        />
      </div>
    </div>
    <Form class="mx-14" />
  </Modal>
</template>

<style scoped>
.avatar-mask {
  background-color: rgb(0 0 0 / 65%);
}
</style>
