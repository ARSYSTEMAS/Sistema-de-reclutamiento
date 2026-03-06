<script setup>
import Spinner from '../components/Spinner.vue'
import { defineProps, defineEmits, ref } from 'vue';
import { useRouter, useRoute } from 'vue-router'


const props = defineProps({

  bd: Array,
  Columns: Array,
  Loading: Boolean,

})

const router = useRouter();
const route = useRoute()
const sort = route.name;

const upload = ref(true)
const emit = defineEmits(['sayDelete', 'sayUpdate'])


function buttonUpdate(dataField) {

  emit("sayUpdate", dataField)

}

function buttonDelete(dataField) {
  emit("sayDelete", dataField)

}

function buttonDeleteEvalua(dataField, tabla) {
  emit("sayDelete", dataField, tabla)

}


function TodoMenu(id) {
  router.push({ name: 'todoMenu', params: { id: id } });
}

function goContactados(id) {

  router.push({ name: 'postulados', params: { id: id } });


}

</script>

<template>

  <div class="table-responsive">
    <table id="myTable">
      <thead>
        <tr>
          <th class="text-uppercase" v-for="column in Columns" :key="column">{{ column }}</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <div v-if="Loading">
          <Spinner />
        </div>
        <tr v-for="(row, index) in bd" :key="index">
          <td v-if="sort != 'createUsers'" class="text-uppercase" v-for="column in Columns" :key="column">{{ row[column]
            }}</td>
          <td v-if="sort === 'createUsers'" class="text-uppercase" style="cursor: pointer;" v-for="column in Columns"
            :key="column" @click="TodoMenu(row.Id)"> {{ row[column] }}</td>
          <td class="d-grid gap-2 d-md-flex justify-content-md-end">
            <button v-if="sort === 'evaluaciones'" class="btn btn-danger m-2"
              @click="buttonDeleteEvalua(row?.Id, row?.tabla)"><i class="bi bi-trash-fill"></i></button>
            <button v-if="sort != 'evaluaciones'" class='btn btn-danger btn-circle' title="Eliminar Registro"
              @click="buttonDelete(row?.Id)"><i class="bi bi-trash" style="font-size:15px;"></i></button>
            <button v-if="sort != 'evaluaciones'" class='btn btn-primary btn-circle' title="Actualizar Registro"
              @click="buttonUpdate(row?.Id)"><i class="bi bi-arrow-clockwise" style="font-size:15px;"></i></button>
            <button v-if="sort == 'contactados'" class="btn btn-success " title="Agregar Postulados"
              @click="goContactados(row?.Id)"><i class="bi bi-person-plus"></i></button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
table.dataTable td {
  font-size: 0.9em;
}
</style>