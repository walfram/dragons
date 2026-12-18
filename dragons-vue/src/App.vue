<script setup lang="ts"></script>

<template>
  <nav class="menu">
    <h2>Select</h2>
    <ul>
      <li><RouterLink to="/">Home</RouterLink></li>
      <li><RouterLink to="/posts">Posts</RouterLink></li>
      <li><RouterLink to="/form-research">Form Research</RouterLink></li>
      <li><RouterLink to="/vehicle-search">Vehicle Search</RouterLink></li>
      <li><RouterLink to="/quick-test">Quick Test</RouterLink></li>
      <li><RouterLink to="/work-log">Work Log</RouterLink></li>
      <li><RouterLink to="/aris2">aris2</RouterLink></li>
      <li><RouterLink to="/ispoc">ispoc</RouterLink></li>
      <li><RouterLink to="/dragons">Dragons</RouterLink></li>
    </ul>
  </nav>

  <!-- Right Column: Content -->
  <main class="content">
    <RouterView />
  </main>
</template>

<style scoped>
/* Left Column: Menu */
.menu {
  width: 250px;
  background-color: #2c3e50;
  color: #fff;
  padding: 20px;
}

.menu h2 {
  font-size: 1.25rem;
  margin-bottom: 20px;
  border-bottom: 1px solid #4f627a;
  padding-bottom: 10px;
}

.menu ul {
  list-style: none;
}

.menu li {
  margin-bottom: 15px;
}

.menu a {
  color: #b8c7cc;
  text-decoration: none;
  transition: color 0.2s ease;
}

.menu a:hover {
  color: #fff;
}

/* Right Column: Content */
.content {
  flex: 1; /* Takes up the remaining available width */
  padding: 40px;
  background-color: #ffffff;
}

.content h1 {
  font-size: 2rem;
  margin-bottom: 20px;
  color: #2c3e50;
}
</style>
