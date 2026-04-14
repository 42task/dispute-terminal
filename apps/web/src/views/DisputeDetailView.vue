<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import AttachmentGallery from "../components/AttachmentGallery.vue";
import OpinionComposer from "../components/OpinionComposer.vue";
import { createOpinion, getDispute } from "../lib/api";
import type { DisputeDetail } from "../lib/types";

const route = useRoute();
const dispute = ref<DisputeDetail | null>(null);

async function loadDetail() {
  dispute.value = await getDispute(route.params.id as string);
}

onMounted(loadDetail);

const verdictLabel = computed(() => {
  if (!dispute.value?.verdict) {
    return "";
  }

  return dispute.value.verdict.persona === "deep_thought" ? "深思" : "马文";
});

async function submitOpinion(payload: {
  nickname: string;
  optionId: string;
  opinionText: string;
}) {
  await createOpinion(route.params.id as string, payload);
  await loadDetail();
}
</script>

<template>
  <main v-if="dispute" class="page-shell page-shell--narrow detail-layout">
    <section class="page-panel">
      <p class="eyebrow">分歧详情</p>
      <h2>{{ dispute.title }}</h2>
      <p class="subtitle">
        由 {{ dispute.creatorNickname }} 发起，截止于
        {{ new Date(dispute.deadlineAt).toLocaleString("zh-CN") }}
      </p>
      <p>{{ dispute.problemStatement }}</p>
      <AttachmentGallery v-if="dispute.attachments.length" :attachments="dispute.attachments" />
    </section>

    <section v-if="dispute.verdict" class="page-panel verdict-panel">
      <p class="eyebrow">最终裁决人格</p>
      <h2>{{ verdictLabel }}</h2>
      <p>{{ dispute.verdict.reasoning }}</p>
    </section>

    <section class="page-panel">
      <h3>候选方向</h3>
      <ul>
        <li v-for="option in dispute.options" :key="option.id">{{ option.label }}</li>
      </ul>
    </section>

    <section class="page-panel">
      <h3>各方意见</h3>
      <ul class="opinion-list">
        <li v-for="opinion in dispute.opinions" :key="opinion.id">
          <strong>{{ opinion.nickname }}</strong>：{{ opinion.opinionText }}
        </li>
      </ul>
      <OpinionComposer
        v-if="dispute.status === 'pending'"
        :options="dispute.options"
        @submit="submitOpinion"
      />
    </section>
  </main>
</template>
