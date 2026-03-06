<script setup>
import { onMounted, defineProps, ref } from 'vue'
import DataTableComponent from '../components/DataTable.vue'
import Service from "../services/ListadoEvaluaciones"
import initializeDataTable from '../composables/myTable';
import ServiceEntrevistas from '../services/Entrevistas'
import ObtenerFecha from '../composables/obtenerFecha'
import Swal from 'sweetalert2'


  
const props = defineProps({
    IdEvaluacion: {

         },
    IdEntrevista: {

    },
})

///LOGIN USER///
const objUser =  $cookies.get('auth')
const userName = objUser.user

const serviceEntrevista = new ServiceEntrevistas()

const service = new Service()
const Bd   = service.getFuentesData()
const columns = service.getFuentesColumn()

const count = ref()

let loading = true



onMounted ( async () => {

  await service.fetchUnique(props?.IdEntrevista,props?.IdEvaluacion)
  initializeDataTable()
  loading = false
  count.value = Bd.value.length

})

function RefreshData(){

setTimeout(() => {
  window.location.reload()
}, "1000");
}


function deleteData(id,tabla) {

    Swal.fire({
        icon: "warning",
        title: "¿Estas Seguro?",
        text: "Esta acción es irreversible!",
        showCancelButton: true,
        confirmButtonText: "Yes, Eliminar!",
        cancelButtonText: "No, cancelar!",
        }).then((result) => {
        if (result.value) {


    if(tabla === 'Entrevistas'){

        const formData = {
            IdEntrevista:id,
            UsrAct:userName,
            FecAct:ObtenerFecha()
        }

        if(count.value === 1){
        
         //Aqui Actualizamos en el Backend
         serviceEntrevista.UpdateNull(formData,props?.IdEvaluacion) //Tabla Entrevistas

        }else{

            return Swal.fire({
            icon: 'error',
            title: '¡ATENCIÓN!',
            text: `No se puede Eliminar`,
            })

        }

    }else{

        service.fetchPut(id)
    }

    Swal.fire({
      icon: "success",
      title: "Eliminado!",
      text: "El registro a sido eliminado",
      showConfirmButton: false,
      timer: 1500,
    });
    RefreshData()
    }
})
}

function editData(id){

}
</script>


<template>

    <DataTableComponent 
    :bd = Bd
    :Columns = columns
    @sayUpdate="editData" 
    @sayDelete="deleteData"
    />

</template>

<style scoped>


.required-field {
  color: red;
  font-size: small;
}
</style>