<script setup lang="ts">
import { ElDialog } from 'element-plus';
import { X } from 'lucide-vue-next';
import BaseIconButton from '@/shared/ui/BaseIconButton.vue';
import BaseText from '@/shared/ui/BaseText.vue';

withDefaults(
  defineProps<{
    modelValue: boolean;
    title: string;
    width?: string;
    closeOnClickModal?: boolean;
    closeOnPressEscape?: boolean;
  }>(),
  { width: '640px', closeOnClickModal: true, closeOnPressEscape: true },
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  close: [];
}>();

function close(): void {
  emit('update:modelValue', false);
  emit('close');
}

function onModelValue(value: boolean): void {
  emit('update:modelValue', value);
  if (!value) emit('close');
}
</script>

<template>
  <ElDialog
    :model-value
    :width
    :show-close="false"
    :close-on-click-modal
    :close-on-press-escape
    align-center
    modal-class="modal-overlay"
    class="modal-card"
    @update:model-value="onModelValue"
  >
    <template #header="{ titleId, titleClass }">
      <div class="modal-head">
        <BaseText as="h3" :id="titleId" :class="[titleClass, 'modal-title']">{{ title }}</BaseText>
        <BaseIconButton label="Закрыть" class="modal-close" @click="close">
          <X :size="18" />
        </BaseIconButton>
      </div>
    </template>
    <slot />
    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
  </ElDialog>
</template>

<style scoped lang="scss">
.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.modal-title {
  font-size: 1.1rem;
  letter-spacing: -0.01em;
}

:global(.el-overlay.modal-overlay) {
  background-color: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(3px);
}

:global(.el-dialog.modal-card) {
  max-width: calc(100vw - 32px);
  max-height: 92vh;
  margin: auto;
  padding: 20px 24px;
  overflow-y: auto;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: var(--bg-elevated);
  box-shadow: var(--shadow-md);
}

:global(.el-dialog.modal-card .el-dialog__header) {
  margin: 0 0 16px;
  padding: 0;
}

:global(.el-dialog.modal-card .el-dialog__body) {
  padding: 0;
}

:global(.el-dialog.modal-card .el-dialog__footer) {
  padding: 0;
}

@media (max-width: 680px) {
  :global(.el-dialog.modal-card) {
    padding: 18px;
    border-radius: 16px;
  }
}
</style>
