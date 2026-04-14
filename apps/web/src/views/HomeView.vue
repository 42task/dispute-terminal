<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import DisputeCard from "../components/DisputeCard.vue";
import GuideCoverArt from "../components/GuideCoverArt.vue";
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
  <main class="page-shell page-shell--wide guide-home">
    <section class="guide-cover guide-panel">
      <div class="guide-cover__copy">
        <p class="guide-kicker">DON&apos;T PANIC</p>
        <h1>分歧终端机</h1>
        <p class="section-copy">
          把团队争执移交给一台宇宙级厌世装置，好让会议别再把所有人磨成尘埃。
        </p>

        <div class="guide-cover__badges">
          <span class="meta-chip">今日值班人格：马文</span>
          <span class="meta-chip">历史案件持续归档</span>
          <span class="meta-chip">候选方向只准选现成的</span>
        </div>
      </div>

      <GuideCoverArt />
    </section>

    <section class="terminal-grid">
      <section class="terminal-section guide-panel">
        <div class="terminal-section__header">
          <div>
            <p class="guide-kicker">今日值班人格</p>
            <h2>待辩论</h2>
          </div>
          <p class="section-copy">把还没吵完的事先收进终端机。</p>
        </div>

        <div v-if="loading" class="status-inline">终端机正在整理分歧。</div>
        <div v-else-if="pending.length === 0" class="status-inline">今天暂时没人公开互相折磨。</div>
        <div v-else class="entry-stack">
          <DisputeCard v-for="dispute in pending" :key="dispute.id" :dispute="dispute" />
        </div>
      </section>

      <section class="terminal-section guide-panel">
        <div class="terminal-section__header">
          <div>
            <p class="guide-kicker">审理中的宇宙官僚流程</p>
            <h2>宣判中</h2>
          </div>
          <p class="section-copy">如果卡住了，那大概是 Vogon 式流程又在发挥作用。</p>
        </div>

        <div v-if="judging.length === 0" class="status-inline">目前没有卡在官僚黑洞里的案件。</div>
        <div v-else class="entry-stack">
          <DisputeCard v-for="dispute in judging" :key="dispute.id" :dispute="dispute" />
        </div>
      </section>

      <section class="terminal-section guide-panel">
        <div class="terminal-section__header">
          <div>
            <p class="guide-kicker">既往判例</p>
            <h2>已宣判</h2>
          </div>
          <p class="section-copy">历史不会消失，它只是会在某个午后回来嘲笑你们。</p>
        </div>

        <div v-if="judged.length === 0" class="status-inline">归档区还很干净，说明你们还没吵到位。</div>
        <div v-else class="entry-stack">
          <DisputeCard v-for="dispute in judged" :key="dispute.id" :dispute="dispute" />
        </div>
      </section>
    </section>
  </main>
</template>
