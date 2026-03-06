<script setup>
import { ref, onMounted, defineProps } from 'vue';
import Swal from "sweetalert2"
import "@vuepic/vue-datepicker/dist/main.css";
import Service from "../services/Evaluaciones"
import ObtenerFecha from '../composables/obtenerFecha'
import FormatearFecha from '../composables/formatearFecha'

const service = new Service()

const bdEvaluaciones = service.getFuentesData()



const props = defineProps({
  IdEvaluacion: {

  },
  IdEntrevista: {

  },
})

const evaluaciones = ref([])
const encabezado = ref('')
const objUser = $cookies.get('auth')
const userName = objUser.user
const bd = ref([])

onMounted(async () => {

  await service.fetchAll()

  bd.value = bdEvaluaciones.value.filter(data => data.IdEvaluacion == props?.IdEvaluacion && data.IdEntrevista == props?.IdEntrevista)

  if (props?.IdEvaluacion == 1) encabezado.value = 'Psicologicas'
  if (props?.IdEvaluacion == 2) encabezado.value = 'Medica'
  if (props?.IdEvaluacion == 3) encabezado.value = 'Tecnica'

})



function addEvaluacion() {

  evaluaciones.value.push({})


}


function addData(event) {

  const inputProducts = event.target.getElementsByTagName('input');

  let obj = 0

  for (const evaluaciones of inputProducts) {

    const fecha = document.getElementById(`fecha${obj}`).value
    const asistio = document.getElementById(`asistio${obj}`).value
    const aprobo = document.getElementById(`aprobo${obj}`).value
    const observacion = document.getElementById(`observacion${obj}`).value

    const formData = {
      IdEvaluacion: props?.IdEvaluacion,
      IdEntrevista: props?.IdEntrevista,
      Fecha: fecha,
      Asistio: asistio,
      Aprobo: aprobo,
      Observacion: observacion,
      UsrCrea: userName,
      FecCrea: ObtenerFecha()
    }

    bd.value.push(formData)

    if (fecha && asistio && aprobo) {


      //Aqui Actualizamos en el Backend
      service.fetchPost(formData) //Tabla Evaluaciones

      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: 'btn btn-success',
          cancelButton: 'btn btn-danger'
        },
        buttonsStyling: false
      })
      swalWithBootstrapButtons.fire(
        'Nuevas Evaluaciones!',
        'La(s) Evaluaciones han sido Guardada',
        'success'
      )

    }

    obj++
  }
  evaluaciones.value = []
}


function deleteEvaluacion(id) {

  bd.value = bd.value.filter(data => data.Id != id);
  service.fetchPut(id)

  const swalWithBootstrapButtons = Swal.mixin({
    customClass: {
      confirmButton: 'btn btn-success',
      cancelButton: 'btn btn-danger'
    },
    buttonsStyling: false
  })
  swalWithBootstrapButtons.fire(
    'Eliminando Evaluaciones!',
    'La Evaluacion ha sido Eliminada',
    'success'
  )




}

</script>

<template>

  <div class="card m-4" >
    <div class="card-header p-3">
      <h5 class="mb-0"><i class="fas fa-tasks me-2"></i>Evaluaciones {{ encabezado }} </h5>
    </div>
    <table class="table">
      <thead>
        <tr>
          <th scope="col">Fecha</th>
          <th scope="col">¿Asistio?</th>
          <th scope="col">¿Aprobo?</th>
          <th scope="col">Observación</th>
          <th scope="col"></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="obj, index in bd" class="fw-normal" :key="index">
          <td>{{ FormatearFecha(obj.Fecha) }}</td>
          <td>{{ obj.Asistio.replace("S", "Si").replace("N", "No") }}</td>
          <td>{{ obj.Aprobo.replace("S", "Si").replace("N", "No") }}</td>
          <td>{{ obj.Observacion }}</td>
          <td v-if="props?.IdEvaluacion > 2"><i class="bi bi-trash-fill" style="cursor: pointer;"
              @click="deleteEvaluacion(obj.Id)"></i></td>
        </tr>
      </tbody>
    </table>
    <div v-if="props?.IdEvaluacion > 2">
      <form id="msform" v-on:submit.prevent="addData">

        <div class="card-body">
          <table>
            <thead>
              <tr>
                <th scope="col"></th>
                <th scope="col"></th>
                <th scope="col"></th>
                <th scope="col"></th>
              </tr>
            </thead>

            <tbody>

              <tr v-for="evaluacion, index in evaluaciones" class="fw-normal" :key="index">
                <th>
                  <input type="date" :id="'fecha' + index" :name="'fecha' + index" class="form-control"
                    pattern="-d{2}--d{2}--d{4}" />
                </th>

                <td class="fw-normal">
                  <select class="form-select" :id="'asistio' + index" :name="'asistio' + index">
                    <option value=''>Seleccione una opción</option>
                    <option value="S">Si</option>
                    <option value="N">No</option>
                  </select>
                </td>
                <td class="fw-normal">
                  <select class="form-select" :id="'aprobo' + index" :name="'aprobo' + index">
                    <option value=''>Seleccione una opción</option>
                    <option value="S">Si</option>
                    <option value="N">No</option>
                  </select>
                </td>
                <td class="fw-normal">
                  <textarea class="form-control" :id="'observacion' + index" :name="'observacion' + index"
                    placeholder="Observacion" id="observacion"></textarea>
                </td>
              </tr>



            </tbody>
          </table>


        </div>
        <div class="card-footer text-end">
          <button class="me-2 btn btn-success" type="submit">Guardar Evaluación</button>
          <button class="btn btn-secondary" type="button" @click="addEvaluacion">Agregar Evaluación</button>
        </div>
      </form>
    </div>
  </div>

</template>


<style scoped></style>