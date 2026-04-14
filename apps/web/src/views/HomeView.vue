<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import DisputeCard from "../components/DisputeCard.vue";
import { listDisputes } from "../lib/api";
import type { DisputeSummary } from "../lib/types";

const items = ref<DisputeSummary[]>([]);
const loading = ref(true);

onMounted(async () => {
  const payload = await listDisputes();
  items.value = payload.items;
  loading.value = false;
});

const pending = computed(() => items.value.filter((item) => item.status === "pending"));
const judging = computed(() =>
  items.value.filter((item) => item.status === "judging" || item.status === "judging_failed")
);
const judged = computed(() => items.value.filter((item) => item.status === "judged"));
</script>

<template>
  <main class="page-shell page-shell--wide home-grid">
    <section class="hero-panel">
      <p class="eyebrow">今日值班人格</p>
      <h2>马文</h2>
      <p>“如果你们能自己达成一致，我就不用被迫用宇宙级智力处理这种办公室碎屑。”</p>
    </section>

    <section class="list-panel">
      <h2>待辩论</h2>
      <div v-if="loading">不要惊慌，终端机正在整理分歧。</div>
      <div v-else-if="pending.length === 0">今天暂时没人公开互相折磨。</div>
      <div v-else class="card-stack">
        <DisputeCard v-for="dispute in pending" :key="dispute.id" :dispute="dispute" />
      </div>
    </section>

    <section class="list-panel">
      <h2>宣判中</h2>
      <div v-if="judging.length === 0">目前没有卡在宇宙官僚流程里的案件。</div>
      <div v-else class="card-stack">
        <DisputeCard v-for="dispute in judging" :key="dispute.id" :dispute="dispute" />
      </div>
    </section>

    <section class="list-panel">
      <h2>已宣判</h2>
      <div v-if="judged.length === 0">历史还很短，说明你们还不够能吵。</div>
      <div v-else class="card-stack">
        <DisputeCard v-for="dispute in judged" :key="dispute.id" :dispute="dispute" />
      </div>
    </section>
  </main>
</template>
