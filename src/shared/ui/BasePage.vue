<template>
  <section class="page">
    <slot />
  </section>
</template>

<style scoped lang="scss">
.page {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
