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
      <figure class="attachment-figure">
        <img :src="attachment.url" :alt="attachment.originalFilename" />
        <figcaption class="attachment-caption">{{ attachment.originalFilename }}</figcaption>
      </figure>
    </a>
  </div>
</template>
