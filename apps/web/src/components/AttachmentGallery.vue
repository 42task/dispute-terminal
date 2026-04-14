<script setup lang="ts">
defineProps<{
  attachments: Array<{
    id: string;
    originalFilename: string;
    url: string;
    mimeType: string;
  }>;
}>();
</script>

<template>
  <div class="attachment-grid">
    <a
      v-for="attachment in attachments"
      :key="attachment.id"
      class="attachment-card"
      :href="attachment.url"
      target="_blank"
      rel="noreferrer"
    >
      <img :src="attachment.url" :alt="attachment.originalFilename" />
      <span>{{ attachment.originalFilename }}</span>
    </a>
  </div>
</template>
