<script setup lang="ts">
import { ElTable, ElTableColumn } from 'element-plus';

export interface BaseTableColumn {
  key: string;
  label: string;
  align?: 'left' | 'center' | 'right';
  width?: string | number;
  minWidth?: string | number;
}

type TableRow = Record<string, string | number | null>;

defineOptions({ inheritAttrs: false });

withDefaults(
  defineProps<{
    columns: BaseTableColumn[];
    rows: TableRow[];
    rowKey?: string;
    maxHeight?: string | number;
    emptyText?: string;
  }>(),
  { rowKey: 'id', maxHeight: undefined, emptyText: 'Нет данных' },
);
</script>

<template>
  <ElTable
    class="base-table"
    v-bind="$attrs"
    :data="rows"
    :row-key
    :max-height
  >
    <ElTableColumn
      v-for="column in columns"
      :key="column.key"
      :prop="column.key"
      :label="column.label"
      :align="column.align ?? 'left'"
      :width="column.width"
      :min-width="column.minWidth"
    >
      <template #default="{ row }">
        <slot :name="`cell-${column.key}`" :row="row">{{ row[column.key] ?? '—' }}</slot>
      </template>
    </ElTableColumn>
    <template #empty>
      <slot name="empty">{{ emptyText }}</slot>
    </template>
  </ElTable>
</template>

<style scoped lang="scss">
.base-table {
  --el-table-bg-color: transparent;
  --el-table-tr-bg-color: transparent;
  --el-table-header-bg-color: var(--bg-muted);
  --el-table-header-text-color: var(--text-muted);
  --el-table-text-color: var(--text);
  --el-table-border-color: var(--border);
  --el-table-row-hover-bg-color: color-mix(in srgb, var(--primary) 8%, transparent);
  width: 100%;
  font-size: 0.9rem;
}

.base-table :deep(.el-table__inner-wrapper::before) {
  display: none;
}

.base-table :deep(th.el-table__cell) {
  padding: 11px 10px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-muted);
  color: var(--text-muted);
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
}

.base-table :deep(td.el-table__cell) {
  padding: 11px 10px;
  border-bottom: 1px solid var(--border);
  vertical-align: middle;
}

.base-table :deep(.el-table__cell.is-right .cell) {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.base-table :deep(td.el-table__cell:first-child) {
  font-weight: 700;
}

.base-table :deep(.el-table__empty-text) {
  color: var(--text-muted);
}

.base-table :deep(.el-table__empty-block) {
  min-height: 68px;
}
</style>
