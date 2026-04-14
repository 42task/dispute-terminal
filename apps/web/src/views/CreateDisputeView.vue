<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { createDispute } from "../lib/api";

const router = useRouter();

const creatorNickname = ref("");
const title = ref("");
const problemStatement = ref("");
const optionsText = ref("");
const deadlineAt = ref("");
const files = ref<File[]>([]);

function handleFileChange(event: Event) {
  files.value = Array.from((event.target as HTMLInputElement).files ?? []);
}

async function handleSubmit() {
  const created = await createDispute({
    creatorNickname: creatorNickname.value,
    title: title.value,
    problemStatement: problemStatement.value,
    deadlineAt: new Date(deadlineAt.value).toISOString(),
    options: optionsText.value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    files: files.value
  });

  await router.push(`/disputes/${created.id}`);
}
</script>

<template>
  <main class="page-shell page-shell--wide create-dispute-view">
    <section class="guide-aside guide-panel">
      <p class="guide-kicker">案件录入协议</p>
      <h2>案件投递表</h2>
      <p class="section-copy">把问题、候选方向和截止时间交代清楚，终端机才有机会替你们结束这场消耗战。</p>
    </section>

    <form class="guide-panel ruled-form create-form" @submit.prevent="handleSubmit">
      <section class="form-section">
        <p class="guide-kicker">发起人信息</p>
        <label>
          发起人昵称
          <input v-model="creatorNickname" aria-label="发起人昵称" required />
        </label>
      </section>

      <section class="form-section">
        <p class="guide-kicker">分歧主问题</p>
        <label>
          分歧标题
          <input v-model="title" aria-label="分歧标题" required />
        </label>

        <label>
          问题正文
          <textarea v-model="problemStatement" aria-label="问题正文" rows="6" required />
        </label>
      </section>

      <section class="form-section">
        <p class="guide-kicker">候选方向</p>
        <label>
          候选方向
          <textarea
            v-model="optionsText"
            aria-label="候选方向"
            rows="4"
            placeholder="每行一个方向"
            required
          />
        </label>
      </section>

      <section class="form-section">
        <p class="guide-kicker">时间与附件</p>
        <label>
          截止时间
          <input v-model="deadlineAt" aria-label="截止时间" type="datetime-local" required />
        </label>

        <label>
          图片附件
          <input type="file" multiple accept="image/*" @change="handleFileChange" />
        </label>
      </section>

      <button class="terminal-button" type="submit">提交给终端机</button>
    </form>
  </main>
</template>
