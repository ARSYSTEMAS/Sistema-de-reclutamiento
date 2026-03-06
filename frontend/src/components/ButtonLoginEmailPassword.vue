<script setup>
import {defineProps, defineEmits,ref } from 'vue';
import {getAuth, signInWithEmailAndPassword } from 'firebase/auth'

const props = defineProps({
        email: {
             type:String,
             required: true
         },
         password: {
             type:String,
             required: true
         },
})



const emit = defineEmits(['sayAuthenticated'])



function AuthEmailPassword(email, password){

const auth = getAuth()

signInWithEmailAndPassword(auth, email, password).then( () => {
 
  emit("sayAuthenticated",true)

}).catch( (error) => {

  emit("sayAuthenticated",false)

})


}


</script>

<template>

<button class="btn btn-dark btn-lg btn-block" @click="AuthEmailPassword(email,password)" type="button"> Entrar con Email/Password</button>

</template>



<style scoped>

</style>