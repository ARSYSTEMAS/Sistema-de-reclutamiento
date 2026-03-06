<script setup>
import { ref, onMounted,defineEmits } from 'vue'
import Select2 from '../../composables/select2'
import Service from "../../services/ForeignInquiries"

const service = new Service()
const countriesBd   = service.getFuentesData()

let countries = ref('')

const emit = defineEmits(['value'])

onMounted ( async () => {
  await service.countries()
})

Select2()

$(document).ready(function() {
    $('#countries').on('change', function() {
        var valorSeleccionado = $(this).val()
        countries = valorSeleccionado
        emit("value",countries)

      });
});
</script>

<template>

           <select class="form-select js-example-basic-single " 
              id="countries"
              aria-label="Floating label select example"
              v-model="countries"
              name="countries"
            >
            <option value=''>Seleccione una opción</option>
            <option v-for="countries in countriesBd" :key="countries.CODIGO" :value="countries.CODIGO">{{ countries.NOMBRE }}</option>
            </select>
          
</template>


<style scoped>

</style>