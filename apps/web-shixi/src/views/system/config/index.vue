<script setup lang="ts">
import { Page } from '@vben/common-ui';

import { TabPane, Tabs } from 'ant-design-vue';

import BasicConfig from './basic.vue';
</script>

<template>
  <Page>
    <Tabs>
      <TabPane key="1" tab="基础设置">
        <BasicConfig />
      </TabPane>
      <TabPane key="2" tab="系统设置" />
    </Tabs>
  </Page>
</template>
