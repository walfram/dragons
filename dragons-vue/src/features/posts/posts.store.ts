import { defineStore } from 'pinia'

export const usePostsStore = defineStore('posts', () => {
  const postsJsonplaceholder = () =>
    fetch('https://jsonplaceholder.typicode.com/posts?_page=0&_limit=4')
      .then((response) => response.json())
      .then((data) => data)
      .finally(() => console.log('postsJsonplaceholder finish'))

  const postsDummyjson = () =>
    fetch('https://dummyjson.com/posts')
      .then((response) => response.json())
      .then((data) => data)
      .finally(() => console.log('postsDummyjson finish'))

  const fetchPosts = async () => {
    return await Promise.allSettled([postsJsonplaceholder(), postsDummyjson()])
  }

  return {
    fetchPosts,
  }
})
