<!-- src/App.vue -->
<template>
  <div id="app">
    <h1 style="text-align: center; color: white;">Cyber-Hop 2086</h1>
    <JumpGame />
  </div>
</template>

<script>
import JumpGame from './components/JumpGame.vue'

export default {
  name: 'App',
  components: {
    JumpGame
  }
}
</script>

<style>
body {
  background-color: #1a1a1a;
  margin: 0;
  padding: 0;
}
</style>
