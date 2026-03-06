<script setup>
import { onMounted} from "vue"
import GestorSolicitudes from '../services/GestorSolicitudes'
import DataTableComponent from '../components/DataTableReporte.vue'
import  ErrorConnectios from '../composables/errorsConnection'


const serviceGestorSolicitudes = new GestorSolicitudes()
const bd   = serviceGestorSolicitudes.getFuentesData()
const columns = serviceGestorSolicitudes.getFuentesColumn()
  
let loading = true

///LOGIN USER///
const objUser =  $cookies.get('auth')
const userName = objUser.user

onMounted( ()=>{

if(!navigator.onLine) {

    const { messageError } = ErrorConnectios(600,null)
  
}
})

onMounted ( async () => {
  //await serviceGestorSolicitudes?.read(userName,1)
  await serviceGestorSolicitudes.filter(userName,1) 
  
  const table = $("#myTable").DataTable({
    dom: 'Bfrtip',
        buttons: [
            'copyHtml5',
            'excelHtml5',
            'csvHtml5',
            'pdfHtml5'
        ],
      responsive: true,
      order: [[0, 'desc']],
      orderCellsTop: true,
      fixedHeader: true,
      language: {
        search: "Buscar:",
       // info: "Mostrando _START_ de _END_ de _TOTAL_ filas",
        info: "Mostrando  _END_ de _TOTAL_ filas",
        lengthMenu: "Mostrar _MENU_ Filas",
        infoEmpty: 'No hay registros disponibles',
        infoFiltered: '(Filtrando de _MAX_ Registro totales)',
        zeroRecords: 'No se ha encontrado nada, lo siento',
        paginate: {
          first: "Primero",
          last: "Ultimo",
          next: "Siguiente",
          previous: "Anterior",
        },
      },
      
    });
  loading = false

})

</script>


<template>

  <div class="container h-100">
    <div class="row d-flex justify-content-center align-items-center h-100">
      <div class="col-md-12 col-xl-10">
        <div class="card ">
          <div class="card-body p-1 text-white">

            <div class="text-center">
              <img src="../assets/img/BandejaSolicitudes.png" 
                alt="Check" width="100">
              <h1 class="my-4">Bandeja de Solicitudes</h1>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  </div>

  <div>
    <DataTableComponent 
    :bd = bd 
    :Columns = columns
    :Loading = loading
    />
  </div>


  <div class="fixed-bottom" style="width: 20%;">
  <div class="container" >
     <div class="row justify-content-between align-items-center">
        <div class="col-auto text-white">
          <p style="background-color:#004e92; cursor:pointer" title="Indica que no haz abierto la solicitud" class="text-center text-wrap">Solicitud en estatus abierta</p>
           <p style="background-color:#8E0E00; cursor:pointer" title="Indica que respondiste la solicitud" class="text-center text-wrap">Solicitud en estatus cerrada</p>
        </div>
    
      </div>
     </div>
  </div>


</template>

<style scoped>


</style>