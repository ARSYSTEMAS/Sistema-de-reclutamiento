<script setup>
import MenuNavegacion from '../components/SidebarStart.vue';
import LoginForm from '../views/AuthView.vue'

//const setIsAuthenticated = (JSON.parse(localStorage.getItem('is_authenticated')));
const setIsAuthenticated = $cookies.get('auth')


</script>

<template>
  <main> 
  
    <div v-if = "setIsAuthenticated">
      <MenuNavegacion />
    </div>

    <div v-else>
      <LoginForm />
    </div> 
  </main>
</template>
