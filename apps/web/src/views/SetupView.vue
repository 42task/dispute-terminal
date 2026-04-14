<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { getBootstrapStatus, saveBootstrapSettings } from "../lib/api";
import type { BootstrapStatus } from "../lib/types";

const router = useRouter();
const loading = ref(true);
const saving = ref(false);
const errorMessage = ref("");
const bootstrapStatus = ref<BootstrapStatus | null>(null);
const apiKey = ref("");
const baseUrl = ref("");
const model = ref("");

async function loadBootstrapStatus() {
  loading.value = true;
  errorMessage.value = "";

  try {
    bootstrapStatus.value = await getBootstrapStatus();
  } catch {
    errorMessage.value = "终端机没能读到当前校准状态。";
  } finally {
    loading.value = false;
  }
}

async function handleSubmit() {
  saving.value = true;
  errorMessage.value = "";

  try {
    await saveBootstrapSettings({
      apiKey: apiKey.value,
      baseUrl: baseUrl.value,
      model: model.value
    });

    await router.push("/");
  } catch {
    errorMessage.value = "校准失败。马文怀疑你刚刚给了它一组不太像样的参数。";
  } finally {
    saving.value = false;
  }
}

onMounted(loadBootstrapStatus);
</script>

<template>
  <main class="page-shell page-shell--wide setup-view">
    <section class="setup-board guide-panel">
      <div class="setup-board__copy">
        <p class="guide-kicker">初次接入指南</p>
        <h2>终端机校准</h2>
        <p class="section-copy">
          这台机器还不知道该向哪片宇宙请求裁决。请给它一套 OpenAI 兼容配置，然后让它继续替人类收拾烂摊子。
        </p>
      </div>

      <div class="setup-board__form ruled-form">
        <div v-if="loading" class="status-inline">正在读取当前校准状态。</div>

        <div v-else-if="bootstrapStatus?.configured" class="status-inline">
          终端机已校准。当前模型为 <strong>{{ bootstrapStatus.model }}</strong>，接口地址为
          <strong>{{ bootstrapStatus.baseUrl }}</strong
          >。
        </div>

        <form v-else class="panel-form" @submit.prevent="handleSubmit">
          <label>
            API Key
            <input v-model="apiKey" aria-label="API Key" type="password" required />
          </label>

          <label>
            Base URL
            <input v-model="baseUrl" aria-label="Base URL" type="url" required />
          </label>

          <label>
            模型名称
            <input v-model="model" aria-label="模型名称" required />
          </label>

          <button class="terminal-button" type="submit" :disabled="saving">
            {{ saving ? "校准中" : "校准终端机" }}
          </button>
        </form>
      </div>

      <p v-if="errorMessage" class="setup-error">{{ errorMessage }}</p>
    </section>
  </main>
</template>
