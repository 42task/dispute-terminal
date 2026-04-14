<script setup lang="ts">
import { computed } from "vue";
import type { DisputeSummary } from "../lib/types";

const props = defineProps<{ dispute: DisputeSummary }>();

const personaName = computed(() =>
  props.dispute.verdictSummary?.persona === "deep_thought" ? "深思" : "马文"
);
</script>

<template>
  <RouterLink :to="`/disputes/${dispute.id}`" class="dispute-card">
    <div class="card-header">
      <h3>{{ dispute.title }}</h3>
      <span class="status-chip" :data-status="dispute.status">{{ dispute.status }}</span>
    </div>

    <p class="card-meta">已提交 {{ dispute.opinionCount }} 份意见书</p>

    <p v-if="dispute.verdictSummary" class="card-verdict">
      <span>{{ personaName }}：</span>
      <span>{{ dispute.verdictSummary.reasoning }}</span>
    </p>
    <p v-else class="card-verdict muted">
      截止于 {{ new Date(dispute.deadlineAt).toLocaleString("zh-CN") }}
    </p>
  </RouterLink>
</template>
