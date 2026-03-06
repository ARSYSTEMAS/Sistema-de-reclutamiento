<script setup>
import {defineEmits} from 'vue';


const emit = defineEmits(['ButtonModal'])

function ButtonModal(){

emit("ButtonModal")

}


</script>

<template>

<div class="card-header d-flex justify-content-between align-items-center p-3">
            <h5 class="mb-0"> <i class="bi bi-person-bounding-box"></i> Consultar Datos</h5>
            <button type="button" class="btn btn-primary btn-sm" @click="ButtonModal" data-mdb-ripple-color="dark"><i class="bi bi-search"></i> Volver a Consultar</button>
</div>

</template>

<style scoped>


</style>