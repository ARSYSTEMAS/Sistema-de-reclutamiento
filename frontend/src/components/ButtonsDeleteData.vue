<script setup>
import {defineProps, defineEmits } from 'vue';

const props = defineProps({
        dataField: {
             type:Number,
             required: true
         },
})

const emit = defineEmits(['sayDelete'])
  
function buttonDelete(dataField){
    
    emit("sayDelete",dataField)

}

</script>

<template>

<button class='btn btn-danger btn-circle' title="Eliminar Registro" @click="buttonDelete(dataField)">  <i class="bi bi-trash" style="font-size:15px;"></i></button>

</template>



<style scoped>

</style>