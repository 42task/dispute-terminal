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
  <form class="panel-form" @submit.prevent="handleSubmit">
    <label>
      昵称
      <input v-model="nickname" required />
    </label>

    <label>
      支持方向
      <select v-model="optionId" required>
        <option disabled value="">请选择</option>
        <option v-for="option in props.options" :key="option.id" :value="option.id">
          {{ option.label }}
        </option>
      </select>
    </label>

    <label>
      你的意见
      <textarea v-model="opinionText" rows="4" required />
    </label>

    <button class="terminal-button" type="submit">提交意见书</button>
  </form>
</template>
