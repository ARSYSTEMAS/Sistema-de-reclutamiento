<script setup>
import { ref, onMounted, defineEmits, defineProps } from 'vue'
import Select2 from '../../composables/select2'

const cities = ref('')

const emit = defineEmits(['value'])

const props = defineProps({
    cities: {
      required: true
         },
})


Select2()

$(document).ready(function () {
  $('#cities').on('change', function () {
    var valorSeleccionado = $(this).val()
    cities.value = valorSeleccionado
    emit("value", cities.value)

  });
});
</script>

<template>

  <select class="form-select js-example-basic-single " id="cities" aria-label="Floating label select example"
    v-model="cities" name="cities">
    <option value=''>Seleccione una opción</option>
    <option v-for="cities in props?.cities" :key="cities.CODIGO" :value="cities.ID">{{ cities.NOMBRE }}</option>
  </select>

</template>