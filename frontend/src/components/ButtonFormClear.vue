<script setup>
import {defineProps } from 'vue';

const props = defineProps({
    clase: {
        type:String,
        default: 'btn btn-clear m-2',
         },
    operation: {
        type:String,
        default: 'Limpiar',
    },
})

const emit = defineEmits(['clear'])

const clear = () => {

    emit("clear")
}

</script>

<template>

<input type="button" @click="clear" :class=clase v-bind:value="operation" />

</template>



<style scoped>

</style>