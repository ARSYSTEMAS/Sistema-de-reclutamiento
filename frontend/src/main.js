import { createApp } from 'vue'
//import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import VueCookies from 'vue-cookies'
import Vue3Toasity from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';

//const pinia = createPinia()
const app = createApp(App)

app.use(router)

//app.use(pinia)
app.use(VueCookies, {
    expireTimes: "1d",
    // path: "/",
    // domain: "",
    // secure: true,
    // sameSite: "None"
});

app.use(Vue3Toasity, {
    autoClose: false,
    //multiple: false,
    // ...
  });
  
app.mount('#app')

