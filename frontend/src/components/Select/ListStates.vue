<script setup>
import { ref, onMounted,defineEmits,defineProps } from 'vue'
import Select2 from '../../composables/select2'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter();
const route = useRoute()
const sort = route.name;

let states = ref('')

const emit = defineEmits(['value'])

const props = defineProps({
    states: {
      required: true
         },
})


Select2()

$(document).ready(function() {
    $('#states').on('change', function() {
        var valorSeleccionado = $(this).val()
        states = valorSeleccionado
        emit("value",states)

      });
});

</script>

<template>

           <select class="form-select js-example-basic-single " 
              id="states"
              aria-label="Floating label select example"
              v-model="states"
              name="states"
            >
            <option value=''>Seleccione una opción</option>
            <option v-for="states in props?.states" :key="states.CODIGO" :value="sort === 'candidatos' ? states.NOMBRE : states.CODIGO">{{ states.NOMBRE }}</option>
            </select>
          
</template>


<style scoped>

.select2-container--default .select2-selection--single {
    background-color: #f0f0f0;
    border: 1px solid #ccc;
    border-radius: 4px;
}

</style>