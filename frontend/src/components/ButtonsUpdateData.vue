<script setup>
import {defineProps, defineEmits } from 'vue';

const props = defineProps({
        dataField: {
             type:Number,
             required: true
         },
})

const emit = defineEmits(['sayUpdate'])
  
function buttonUpdate(dataField){
    emit("sayUpdate",dataField)

}
 


</script>

<template>

<button class='btn btn-primary btn-circle' title="Actualizar Registro"  @click="buttonUpdate(dataField)"><i class="bi bi-arrow-clockwise" style="font-size:15px;"></i></button>

</template>



<style scoped>

</style>