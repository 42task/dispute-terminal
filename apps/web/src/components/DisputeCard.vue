<script setup lang="ts">
import { computed } from "vue";
import type { DisputeSummary } from "../lib/types";

const props = defineProps<{ dispute: DisputeSummary }>();

const personaName = computed(() =>
  props.dispute.verdictSummary?.persona === "deep_thought" ? "深思" : "马文"
);

const statusLabel = computed(() => {
  return {
    pending: "待辩论",
    judging: "宣判中",
    judging_failed: "宣判受阻",
    judged: "已宣判"
  }[props.dispute.status];
});

const summaryLine = computed(() => {
  if (props.dispute.verdictSummary) {
    return `${personaName.value}：${props.dispute.verdictSummary.reasoning}`;
  }

  return `截止于 ${new Date(props.dispute.deadlineAt).toLocaleString("zh-CN")}`;
});
</script>

<template>
  <RouterLink :to="`/disputes/${dispute.id}`" class="terminal-entry">
    <div class="terminal-entry__header">
      <p class="terminal-entry__eyebrow">{{ statusLabel }}</p>
      <span class="status-chip" :data-status="dispute.status">{{ statusLabel }}</span>
    </div>

    <h3>{{ dispute.title }}</h3>
    <p class="terminal-entry__summary">{{ summaryLine }}</p>

    <div class="terminal-entry__footer">
      <span>已收录 {{ dispute.opinionCount }} 份意见</span>
      <span>查看案件</span>
    </div>
  </RouterLink>
</template>
