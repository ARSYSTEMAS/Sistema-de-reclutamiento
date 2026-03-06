<script setup>
import DataTableEntrevistas from '@/components/Pagination/Entrevistas.vue'
import { useRouter, useRoute } from 'vue-router'

const route = useRoute()
const router = useRouter();

const sort = route.name;


function detalleReg(id) {

  //permite abrir otra pestana
    let url = router.resolve({ name: 'detalleentrevistas', params: { id: id } }).href;
    window.open(url, '_blank');

}

</script>

<template> 

<DataTableEntrevistas 
@viewReg = detalleReg
/>

</template>

<style scoped>

</style>