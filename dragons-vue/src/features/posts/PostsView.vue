<script setup lang="ts">
import { usePostsStore } from '@/features/posts/posts.store.ts'
import { onMounted } from 'vue'

const { fetchPosts } = usePostsStore()
onMounted(async () => {
  const posts = await fetchPosts()
  console.log(posts)
})
</script>
<template>
  <section>
    <h3>posts be here</h3>
  </section>
</template>
