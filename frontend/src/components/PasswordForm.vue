<script setup>
import { defineEmits, ref, onMounted } from 'vue';
import { useLocalStorage } from "@vueuse/core";

const password = ref()
const MypasswordField = ref(null)
const IconoPass = ref('bi bi-eye-fill')
const storedPassword = useLocalStorage('Password', '')


onMounted(() => {

    if (storedPassword.value) {
        password.value = storedPassword.value;
        emit("input-value",  password.value)
    }

})

const emit = defineEmits(['input-value'])

function sowHiddenPassword() {

    const type = MypasswordField.value.type

    if (type === 'password') {
        MypasswordField.value.type = "text"
        IconoPass.value = 'bi bi-eye-slash-fill'

    } else {
        MypasswordField.value.type = "password"
        IconoPass.value = 'bi bi-eye-fill'

    }

}

function sendValuePassword(value) {

    emit("input-value", value)

}
</script>

<template>
    <div class="input-group">
        <input type="password" ref="MypasswordField" @change="sendValuePassword(password)" id="password"
            v-model="password" placeholder="Escribe tu password" class="form-control form-control-lg"
            aria-describedby="btnGroupAddon">
        <div class="input-group-text" id="btnGroupAddon"> <i :class="IconoPass" @click="sowHiddenPassword"
                style="cursor: pointer;"></i></div>
    </div>
    <label class="form-label" for="password">Password </label>
</template>



<style scoped></style>