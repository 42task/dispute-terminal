<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getBootstrapStatus } from "./lib/api";
import type { BootstrapStatus } from "./lib/types";

const route = useRoute();
const router = useRouter();
const loading = ref(true);
const loadFailed = ref(false);
const bootstrapStatus = ref<BootstrapStatus | null>(null);

async function syncBootstrapStatus() {
  loading.value = true;
  loadFailed.value = false;

  try {
    const nextStatus = await getBootstrapStatus();
    bootstrapStatus.value = nextStatus;

    if (!nextStatus.configured && route.path !== "/setup") {
      await router.replace("/setup");
    }
  } catch {
    loadFailed.value = true;
  } finally {
    loading.value = false;
  }
}

watch(
  () => route.fullPath,
  async () => {
    await syncBootstrapStatus();
  },
  { immediate: true }
);

const canCreateDispute = computed(() => bootstrapStatus.value?.configured === true);
const systemBadge = computed(() => (canCreateDispute.value ? "终端在线" : "等待校准"));
</script>

<template>
  <div class="app-shell">
    <header class="app-masthead">
      <div class="brand-block">
        <p class="guide-kicker">DON&apos;T PANIC</p>
        <RouterLink class="brand-link" to="/">
          <span class="brand-cn">分歧终端机</span>
          <span class="brand-en">Dispute Terminal / Issue Navigation Unit 42</span>
        </RouterLink>
        <p class="brand-deck">把团队争执移交给宇宙里最不情愿上班的裁决装置。</p>
      </div>

      <div class="masthead-rail">
        <div class="meta-row">
          <span class="meta-chip">{{ systemBadge }}</span>
          <span class="meta-chip">值班人格：马文</span>
        </div>

        <RouterLink v-if="canCreateDispute" class="terminal-button" to="/create">
          发起新分歧
        </RouterLink>
      </div>
    </header>

    <main v-if="loading" class="page-shell page-shell--narrow status-panel">
      <p class="guide-kicker">系统自检</p>
      <h2>终端机正在对齐星图</h2>
      <p class="section-copy">请稍等，马文正在确认自己为什么还要继续上班。</p>
    </main>

    <main v-else-if="loadFailed" class="page-shell page-shell--narrow status-panel">
      <p class="guide-kicker">系统失联</p>
      <h2>终端机暂时没有回答你</h2>
      <p class="section-copy">连校准状态都没取到，说明基础设施今天也不太想活。</p>
    </main>

    <RouterView v-else />
  </div>
</template>
