<script setup>
import {defineProps, toRefs } from 'vue';

const props = defineProps({
    clase: {
        type:String,
        default: 'btn m-2',
         },
    operation: {
        type:String,
        default: 'Registrar',
    },
    isButtonDisabled:{
        type:Boolean,
        default:false
    }
})

const { isButtonDisabled } = toRefs(props)


</script>

<template>
<input type="submit" :disabled="isButtonDisabled" :class="[clase, operation=='Registrar' ? 'btn-submit' : 'btn-success']"  v-bind:value="operation" />

</template>



<style scoped>

</style>