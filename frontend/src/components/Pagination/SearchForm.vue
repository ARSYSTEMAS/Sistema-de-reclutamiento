<script setup>

import { defineEmits, ref } from 'vue';

const emit = defineEmits('search')

const searchInput = ref('')

const search = () => {

    emit('search', searchInput.value) 

};


</script>


<template>


        <div class="input-group">
            <input class="form-control" type="text" v-model="searchInput" @change="search" placeholder="Buscar..." aria-label="Buscar..."
                aria-describedby="btnNavbarSearch" />
            <button class="btn btn-success" id="btnSearch" @click="search" type="button"><i class="bi bi-search"></i></button>
        </div>


</template>