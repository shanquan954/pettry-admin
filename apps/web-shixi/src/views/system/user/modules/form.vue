<script lang="ts" setup>
import type { SystemUserApi } from '#/api/system/user';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { createUserApi, updateUserApi } from '#/api/system/user';
import { $t } from '#/locales';

import { useFormSchema } from '../data';

const emits = defineEmits(['success']);

const formData = ref<SystemUserApi.SystemUser>();

const [Form, formApi] = useVbenForm({
  schema: useFormSchema(),
  showDefaultActions: false,
});

const id = ref();
const [Drawer, drawerApi] = useVbenDrawer({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;
    const values = await formApi.getValues();
    if (values.avatar) {
      values.avatar = values.avatar[0]?.response?.url || values.avatar[0].url;
    }
    drawerApi.lock();
    (id.value ? updateUserApi(id.value, values) : createUserApi(values))
      .then(() => {
        emits('success');
        drawerApi.close();
        message.success(
          formData.value?.id
            ? $t('ui.actionTitle.edit', ['成功'])
            : $t('ui.actionTitle.create', ['成功']),
        );
      })
      .catch(() => {
        drawerApi.unlock();
      });
  },
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData<SystemUserApi.SystemUser>();
      formApi.resetForm();
      if (data.id) {
        const setValues = {
          ...data,
          avatar: [
            {
              url: data.avatar,
              status: 'done',
              name: 'avatar.png',
            },
          ],
          roles: data.roleIds,
          dept: data.deptIds,
        };
        // @ts-ignore
        formData.value = setValues;
        id.value = data.id;

        formApi.setValues(setValues);
      } else {
        id.value = undefined;
      }
    }
  },
});

const getDrawerTitle = computed(() => {
  return formData.value?.id
    ? $t('common.edit', $t('system.user.name'))
    : $t('common.create', $t('system.user.name'));
});
</script>
<template>
  <Drawer :title="getDrawerTitle">
    <Form />
  </Drawer>
</template>
<style lang="css" scoped>
:deep(.ant-tree-title) {
  .tree-actions {
    display: none;
    margin-left: 20px;
  }
}

:deep(.ant-tree-title:hover) {
  .tree-actions {
    display: flex;
    flex: auto;
    justify-content: flex-end;
    margin-left: 20px;
  }
}

[class~='ant-spin-nested-loading'] {
  width: 100%;
}
</style>
