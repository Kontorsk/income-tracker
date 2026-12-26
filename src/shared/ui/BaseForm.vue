<script setup lang="ts">
import { ElForm } from 'element-plus';

defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  submit: [];
}>();
</script>

<template>
  <ElForm class="base-form" v-bind="$attrs" @submit.prevent="emit('submit')">
    <slot />
  </ElForm>
</template>

<style scoped lang="scss">
.base-form {
  width: 100%;
}
</style>
