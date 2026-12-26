<script setup lang="ts">
import { ref, watch } from 'vue';
import { Download, RotateCcw, Upload } from 'lucide-vue-next';
import type { ThemeMode } from '@/entities/entry';
import { downloadJsonFile } from '@/shared/lib/download';
import { useIncomeStore } from '@/entities/entry';
import BaseButton from '@/shared/ui/BaseButton.vue';
import BaseCard from '@/shared/ui/BaseCard.vue';
import BaseDivider from '@/shared/ui/BaseDivider.vue';
import BaseField from '@/shared/ui/BaseField.vue';
import BasePage from '@/shared/ui/BasePage.vue';
import BaseSelect from '@/shared/ui/BaseSelect.vue';
import BaseText from '@/shared/ui/BaseText.vue';

const THEME_OPTIONS = [
  { value: 'system', label: 'Как в системе' },
  { value: 'light', label: 'Светлая' },
  { value: 'dark', label: 'Тёмная' },
];

const store = useIncomeStore();
const theme = ref<ThemeMode>(store.settings.theme);
const error = ref('');
const message = ref('');
const confirmReset = ref(false);
const importInput = ref<HTMLInputElement | null>(null);

watch(
  () => store.settings.theme,
  (value) => {
    theme.value = value;
  },
);

function onThemeChange(value: string): void {
  theme.value = value as ThemeMode;
  store.setTheme(theme.value);
}

function exportBackup(): void {
  downloadJsonFile('income-tracker-backup.json', store.exportBackup());
}

function triggerImport(): void {
  importInput.value?.click();
}

async function onImportFile(event: Event): Promise<void> {
  error.value = '';
  message.value = '';
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const text = await file.text();
  const result = store.importBackup(text);
  input.value = '';
  if (!result.ok) {
    error.value = result.error;
    return;
  }
  message.value = 'Данные импортированы';
}

function resetAll(): void {
  store.resetAll();
  confirmReset.value = false;
  error.value = '';
  message.value = 'Все данные сброшены';
}
</script>

<template>
  <BasePage>
    <div class="page-head">
      <BaseText as="h2" class="page-title">Настройки</BaseText>
    </div>

    <div class="panel-grid">
      <BaseCard>
        <template #title>Оформление</template>
        <div class="form-stack">
          <BaseField label="Тема оформления">
            <BaseSelect
              :model-value="theme"
              :options="THEME_OPTIONS"
              data-testid="theme"
              @update:model-value="onThemeChange"
            />
          </BaseField>
          <BaseText as="p" variant="muted">
            Данные хранятся только в этом браузере. Доходы добавляются прямо в записи: укажи название (например,
            «Студия» или «Консультация»), сумму и при необходимости часы.
          </BaseText>
        </div>
      </BaseCard>

      <BaseCard>
        <template #title>Резервная копия</template>
        <BaseText as="p" variant="muted">
          Скачивай JSON-копию, чтобы перенести данные на другое устройство или не потерять при очистке браузера.
        </BaseText>
        <div class="backup-actions">
          <BaseButton variant="secondary" data-testid="export-json" @click="exportBackup">
            <Download :size="17" /> Скачать резервную копию
          </BaseButton>
          <BaseButton variant="secondary" @click="triggerImport">
            <Upload :size="17" /> Импортировать JSON
          </BaseButton>
          <input
            ref="importInput"
            class="file-input-hidden"
            type="file"
            accept="application/json,.json"
            data-testid="import-json"
            @change="onImportFile"
          />
        </div>

        <BaseText
          v-if="error"
          as="p"
          variant="error"
          class="form-message form-message--error"
          role="alert"
        >
          {{ error }}
        </BaseText>
        <BaseText
          v-if="message"
          as="p"
          variant="success"
          class="form-message form-message--success"
        >
          {{ message }}
        </BaseText>

        <BaseDivider />

        <BaseText as="h3" class="section-title">Сброс данных</BaseText>
        <BaseText as="p" variant="muted">Удалит все записи и настройки из этого браузера.</BaseText>
        <BaseButton
          v-if="!confirmReset"
          variant="danger-ghost"
          data-testid="reset-data"
          @click="confirmReset = true"
        >
          <RotateCcw :size="17" /> Сбросить все данные
        </BaseButton>
        <div v-else class="confirm-row">
          <span>Точно сбросить всё?</span>
          <BaseButton variant="danger" data-testid="confirm-reset" @click="resetAll">
            Да, сбросить
          </BaseButton>
          <BaseButton variant="ghost" @click="confirmReset = false">Отмена</BaseButton>
        </div>
      </BaseCard>
    </div>
  </BasePage>
</template>

<style scoped lang="scss">
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.page-title {
  font-size: 1.5rem;
  letter-spacing: -0.02em;
}

.panel-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.form-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.backup-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.file-input-hidden {
  display: none;
}

.form-message {
  margin: 12px 0 0;
  padding: 9px 11px;
  border-radius: 9px;
  font-size: 0.85rem;
  font-weight: 500;
}

.form-message--error {
  background: var(--danger-soft);
  color: var(--danger);
}

.form-message--success {
  background: color-mix(in srgb, var(--success) 12%, transparent);
  color: var(--success);
}

.section-title {
  font-size: 1.05rem;
  letter-spacing: -0.01em;
  margin-bottom: 10px;
}

.confirm-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 0.9rem;
  font-weight: 600;
}

@media (max-width: 900px) {
  .panel-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .page-head {
    align-items: flex-start;
  }
}
</style>
