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

const statusLabel = computed(() => {
  if (!dispute.value) {
    return "";
  }

  return {
    pending: "待辩论",
    judging: "宣判中",
    judging_failed: "宣判受阻",
    judged: "已宣判"
  }[dispute.value.status];
});

const chosenOptionLabel = computed(() => {
  if (!dispute.value?.verdict) {
    return "";
  }

  return (
    dispute.value.options.find((option) => option.id === dispute.value?.verdict?.chosenOptionId)?.label ?? ""
  );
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
  <main v-if="dispute" class="page-shell page-shell--wide detail-view">
    <section class="detail-hero guide-panel">
      <div>
        <p class="guide-kicker">案件条目</p>
        <h1>{{ dispute.title }}</h1>
        <p class="section-copy">
          由 {{ dispute.creatorNickname }} 发起，截止于
          {{ new Date(dispute.deadlineAt).toLocaleString("zh-CN") }}
        </p>
      </div>
      <div class="meta-row">
        <span class="status-chip" :data-status="dispute.status">{{ statusLabel }}</span>
      </div>
    </section>

    <div class="detail-grid">
      <section class="detail-main guide-panel">
        <div class="detail-block">
          <p class="guide-kicker">问题正文</p>
          <p class="section-copy">{{ dispute.problemStatement }}</p>
          <AttachmentGallery v-if="dispute.attachments.length" :attachments="dispute.attachments" />
        </div>

        <div class="detail-block">
          <p class="guide-kicker">候选方向</p>
          <ol class="option-list">
            <li
              v-for="option in dispute.options"
              :key="option.id"
              :class="{ 'option-list__item--chosen': option.id === dispute.verdict?.chosenOptionId }"
              class="option-list__item"
            >
              {{ option.label }}
            </li>
          </ol>
        </div>

        <div class="detail-block">
          <p class="guide-kicker">各方意见</p>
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
        </div>
      </section>

      <aside class="detail-sidebar">
        <section v-if="dispute.verdict" class="verdict-banner">
          <p class="guide-kicker">最终裁决公告</p>
          <h2>裁决结果</h2>
          <p class="verdict-banner__choice">{{ chosenOptionLabel }}</p>
          <p class="verdict-banner__persona">出场人格：{{ verdictLabel }}</p>
          <p class="verdict-banner__reasoning">{{ dispute.verdict.reasoning }}</p>
        </section>

        <section v-else class="guide-panel detail-note">
          <p class="guide-kicker">等待宣判</p>
          <p class="section-copy">终端机还在听你们辩解，别急着提前写复盘。</p>
        </section>
      </aside>
    </div>
  </main>
</template>
