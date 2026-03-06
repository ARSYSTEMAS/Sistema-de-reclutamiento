<script setup>
import { ref, onMounted,defineEmits } from 'vue'
import Select2 from '../../composables/select2'
import Service from "../../services/ForeignInquiries"

const service = new Service()
const obplBd   = service.getFuentesData()

let obpl = ref('')

const emit = defineEmits(['value'])

onMounted ( async () => {
  await service.obpl()
})

Select2()

$(document).ready(function() {
    $('#obpl').on('change', function() {
        var valorSeleccionado = $(this).val()
        obpl = valorSeleccionado
        emit("value",obpl)

      });
});
</script>

<template>

           <select class="form-select js-example-basic-single " 
              id="obpl"
              aria-label="Floating label select example"
              v-model="obpl"
              name="obpl"
            >
            <option value=''>Seleccione una opción</option>
            <option v-for="obpl in obplBd" :key="obpl.BPLId" :value="obpl.BPLId">{{ obpl.BPLId }} {{ obpl.BPLName }}</option>
            </select>
          
</template>


<style scoped>

</style>