<script setup lang="ts">
import { ref } from "vue";

const props = defineProps<{
  options: Array<{ id: string; label: string }>;
}>();

const emit = defineEmits<{
  submit: [payload: { nickname: string; optionId: string; opinionText: string }];
}>();

const nickname = ref("");
const optionId = ref("");
const opinionText = ref("");

function handleSubmit() {
  emit("submit", {
    nickname: nickname.value,
    optionId: optionId.value,
    opinionText: opinionText.value
  });

  opinionText.value = "";
}
</script>

<template>
  <form class="opinion-composer ruled-form" @submit.prevent="handleSubmit">
    <div class="form-section">
      <p class="guide-kicker">追加意见</p>
      <label>
        昵称
        <input v-model="nickname" required />
      </label>
    </div>

    <div class="form-section">
      <label>
        支持方向
        <select v-model="optionId" required>
          <option disabled value="">请选择</option>
          <option v-for="option in props.options" :key="option.id" :value="option.id">
            {{ option.label }}
          </option>
        </select>
      </label>
    </div>

    <div class="form-section">
      <label>
        你的意见
        <textarea v-model="opinionText" rows="4" required />
      </label>
    </div>

    <button class="terminal-button" type="submit">提交意见书</button>
  </form>
</template>
