<script setup>
import { onMounted, defineProps} from "vue"
import Service from "../services/GalleryPhotos"
import AuthService from "../services/AuthServices"
import { useRoute, useRouter } from 'vue-router'

const props = defineProps({
        Id: {

         },
})


const service = new Service()
const Bd   = service.getFuentesData()

const columns = service.getFuentesColumn()
let loading = true

const objUser =  $cookies.get('auth')
const userName = objUser.user

//Filtro por Sede o sucursal
const Authservice = new AuthService()
const BdAuth   = Authservice.getFuentesData()

const route = useRoute()
const sort = route?.name;

onMounted ( async () => {
  await Authservice.GetDataUser(userName) 
  await service.fetchFilterEntrevistas(props?.Id)
 
  loading = false

})

const router = useRouter();

function DetalleReg(id){
  router.push({ name: 'detalleentrevistas', params:{id:id} });
}


</script>

<template>

<div>

    <table class="table table-secondary">
  <thead>
    <tr class="table-dark">
      <th scope="col">#</th>
      <th scope="col">Nombre</th>
      <th scope="col">Apellido</th>
      <th scope="col">Fecha Vacante</th>
      <th scope="col">Fecha Entrevista</th>
      <th scope="col">Cargo</th>
      <th scope="col">Sucursal</th>
      <th scope="col">Estatus</th>
      <th scope="col"></th>
    </tr>
  </thead>
  <tbody>
    <tr v-for="(row, index) in Bd" :key="index">
      <th scope="row">{{ row.IdEntrevista }}</th>
      <td>{{ row.Nombre }}</td>
      <td>{{ row.Apellido }}</td>
      <td>{{ row.FechaVacanteF }}</td>
      <td>{{ row.FechaEntrevistaF }}</td>
      <td>{{ row.NombreCargo }}</td>
      <td>{{ row.NombreSucursal }}</td>
      <td>{{ row.EstatusNombre }}</td>
      <td  ><button v-if="sort != 'candidatos'" type="button" title="Ver Ficha"
            class="btn btn-primary m-1 btn-xs" data-bs-dismiss="modal" aria-label="Close" @click="DetalleReg(row.IdEntrevista)">Ver</button></td>
    </tr>
  </tbody>
</table>
</div>

</template>

<style scoped>


</style>