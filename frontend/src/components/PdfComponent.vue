<script setup>
import { ref, defineProps } from 'vue'
import { VuePDF, usePDF } from '@tato30/vue-pdf'
import Spinner from '../components/Spinner.vue'

let loading = ref(true)

const props = defineProps({

namePdf: String,

})

const scale = ref(1)
const page = ref(1)
const rotation = ref(0)
const { pdf, pages } = usePDF(`${props?.namePdf}`)
loading.value = false



function obtenerTipoDeArchivo(url) {
    // Obtenemos la última parte de la URL después del último punto
    let extension = url.split('.').pop();
    
    // Convertimos la extensión a minúsculas para evitar problemas de coincidencia
    extension = extension.toLowerCase();
    
    return extension;
}

function PDF(){
    
    window.open(`${props?.namePdf}`, '_blank')
}

</script>

<template>

<div>

    <div v-if="obtenerTipoDeArchivo(props.namePdf) =='pdf'">
        <div v-if="loading"> <Spinner /></div>
            <div>
            <button @click="page = page > 1 ? page - 1 : page" class="btn btn-dark">
                Atras
            </button>

            <span>{{ page }} / {{ pages }}</span>
            <button @click="page = page < pages ? page + 1 : page" class="btn btn-dark">
                Pagina Siguiente
            </button>

            <button @click="scale = scale > 0.25 ? scale - 0.25 : scale" class="btn btn-dark ms-3">
                -
            </button>

            <span>{{ scale * 100 }}%</span>
            <button @click="scale = scale < 2 ? scale + 0.25 : scale" class="btn btn-dark">
                +
            </button>

            <button @click="rotation = rotation - 90" class="btn btn-dark ms-3">
                Rotar -90°
            </button>

            <span>{{ rotation }}</span>

            <button @click="rotation = rotation + 90" class="btn btn-dark">
                Rotar +90°
            </button>

     
            <button type="button" @click="PDF" class="btn btn-danger ms-3">PDF</button>

            </div>
            <div class="m-5">
                <VuePDF :pdf="pdf" :page="page"  :scale="scale" :rotation="rotation"/>
                <span class="text-center">Nota: No puedes observar el pdf, haz clic en el boton superior(PDF)</span>
            </div>
    </div>

    <div v-else>

            <img :src= namePdf  alt="foto"  class="img-fluid foto">
    </div>

</div>

</template>

<style scoped>


</style>