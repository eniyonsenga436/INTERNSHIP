// src/main.js
import { createApp } from 'vue'
import App from './App.vue'
import store from './store' // Kuzana store twakoze

const app = createApp(App)
app.use(store) // Kuyinjiza muri Vue application
app.mount('#app')
