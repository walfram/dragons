<script setup lang="ts">
  import { useRoute } from 'vue-router'

  const route = useRoute()
</script>
<template>
  <section>not found: {{ route.path }}</section>
</template>
