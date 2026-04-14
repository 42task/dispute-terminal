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
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div>
        <p class="eyebrow">DON&apos;T PANIC</p>
        <h1>Dispute Terminal</h1>
        <p class="subtitle">把分歧交给机器，免得会议继续伤害大家。</p>
      </div>
      <RouterLink v-if="canCreateDispute" class="terminal-button" to="/create">
        发起新分歧
      </RouterLink>
    </header>

    <main v-if="loading" class="page-panel setup-shell">
      <h2>终端机正在自检</h2>
      <p class="subtitle">请稍等，马文还在确认自己是否真的必须上班。</p>
    </main>
    <main v-else-if="loadFailed" class="page-panel setup-shell">
      <h2>终端机暂时失联</h2>
      <p class="subtitle">连校准状态都没取到，说明基础设施今天也不太想活。</p>
    </main>
    <RouterView v-else />
  </div>
</template>
