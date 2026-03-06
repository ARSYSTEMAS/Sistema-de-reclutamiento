<script setup>
import { onMounted, onUnmounted} from 'vue';
import DataTableComponent from '../components/DataTableBandejaSolicitudes.vue'
import GestorSolicitudes from '../services/GestorSolicitudes'

const serviceGestorSolicitudes = new GestorSolicitudes()
const Bd   = serviceGestorSolicitudes.getFuentesData()
const columns = serviceGestorSolicitudes.getFuentesColumn()


///LOGIN USER///
const objUser =  $cookies.get('auth')
const userName = objUser.user

let loading = true

onMounted ( async () => {

  loading = true


  // await serviceGestorSolicitudes.read(userName,0) 
  await serviceGestorSolicitudes.filter(userName,0) 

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


<div class="row gx-lg-5 align-items-center">
        <div class="col-lg-12 mb-5 mb-lg-0">
          <h1 class="my-5 display-5 fw-bold ls-tight text-center">
           Bandeja de Solicitudes<br />
          </h1>

        </div>
</div>


<div class="m-2">
      <DataTableComponent 
    :bd = Bd 
    :Columns = columns
    :Loading = loading
    />
  </div>

</template>


<style scoped>

</style>