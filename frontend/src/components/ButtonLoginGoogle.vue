<script setup>
import {defineEmits } from 'vue';
import { getAuth, signInWithPopup, GoogleAuthProvider } from "firebase/auth";



const emit = defineEmits(['sayAuthenticatedGoogle'])

function AuthGoogle(){

const provider = new GoogleAuthProvider();
const auth = getAuth()
auth.languageCode = 'it'; 

signInWithPopup(auth, provider).then( (result) => {
 
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential?.accessToken;

    // The signed-in user info.
    const user = result.user; 

     emit("sayAuthenticated",true, token, user)

}).catch( (error) => {

  emit("sayAuthenticated",false)

})


}


</script>

<template>

<button class="btn btn-dark btn-lg btn-block" @click="AuthGoogle()" type="button"><i class="fab fa-google " style="color: #feda02;"></i> Entrar con Google</button>

</template>



<style scoped>

</style>