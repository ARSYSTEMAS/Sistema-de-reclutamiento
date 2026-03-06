<script setup>
import { onMounted } from 'vue';
import Spinner from '../components/Spinner.vue'
import { defineProps } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import html2pdf from "html2pdf.js"
import Swal from "sweetalert2"
import GestorSolicitudes from '../services/GestorSolicitudes'
import exportFromJSON from 'export-from-json'
const props = defineProps({

  bd: Array,
  Columns: Array,
  Loading: Boolean,


})


const serviceGestorSolicitudes = new GestorSolicitudes()
const BdTemSolicitudes = serviceGestorSolicitudes.getFuentesData()


const objUser =  $cookies.get('auth')
const userName = objUser.user

const router = useRouter();
const route = useRoute()
const sort = route?.name;

async function DetalleReg(id) {

  // const findSolicitud = BdTemSolicitudes.value.filter(data => data.NumSolicitud == id)

  const serviceGestorSolicitudesRespond = new GestorSolicitudes()
  await serviceGestorSolicitudesRespond.tempSolicitudes()
  const BdTemSolicitudesRespond = serviceGestorSolicitudesRespond.getFuentesData()
  const findSolicitudRespond = BdTemSolicitudesRespond.value.filter(data => data.NumSolicitud == id)

  if (findSolicitudRespond.length > 0) {
    const Toast = Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 1000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
      }
    });
    Toast.fire({
      icon: "warning",
      title: "La solicitud esta siendo respondida"
    });

  } else {

    if (id) router.push({ name: sort === 'bandejasolicitudes' ? 'detailSolicitudes' : 'detalleentrevistas', params: { id: id } });

  }
}


function review(param) {

  if (param) router.push({ name: 'evaluaciones', params: { param: param } });
}

function open(param) {

  Swal.fire({
          title: '¿Quieres volver a abrir la solicitud?',
          showDenyButton: true,
          showCancelButton: false,
          confirmButtonText: 'Si',
          denyButtonText: `No`,
        }).then((result) => {
          /* Read more about isConfirmed, isDenied below */
          if (result.isConfirmed) {

          const formData = {
          Id: param,
          Estatus: 4,
          UsrAct: userName,
          FecAct: new Date().toLocaleDateString()
          }
           //Aqui Actualizamos en el Backend
           serviceGestorSolicitudes.updateEstatus(formData)  
          
            Swal.fire('Solicitud Actualizada', '', 'success')
            RefreshData()

          } else if (result.isDenied) {
           
            Swal.fire('Operación Cancelada', '', 'info')
          }
        })

}

function eye(id) {

  if (id) router.push({ name: 'detalleentrevistas', params: { id: id } });

}

function exportToPDF() {

  var element = document.getElementById('myTable');
  var opt = {
    margin: 0.5,
    filename: 'Reporte.pdf',

    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 3 },
    jsPDF: { unit: 'in', format: 'A3', orientation: 'portrait' }
  };


  let timerInterval
  Swal.fire({
    title: 'Exportando a PDF!',
    html: 'Exportando en <b></b> millisegundos.',
    timer: 2000,
    timerProgressBar: true,
    didOpen: () => {
      Swal.showLoading()
      const b = Swal.getHtmlContainer().querySelector('b')
      timerInterval = setInterval(() => {
        b.textContent = Swal.getTimerLeft()
      }, 100)
    },
    willClose: () => {
      html2pdf().from(element).set(opt).save();
      clearInterval(timerInterval)

    }
  }).then((result) => {
    /* Read more about handling dismissals below */
    if (result.dismiss === Swal.DismissReason.timer) {
      console.log('El archivo ha sido descargado, verifique en Descargas')
    }
  })

}

onMounted(async () => {
  await serviceGestorSolicitudes.tempSolicitudes()
})

function RefreshData(){

setTimeout(() => {
  window.location.reload()
}, "2000");


}

function download(){

const data = props?.bd
const fileName = 'Historico:'+Date.now()
const exportType = exportFromJSON.types.xls
exportFromJSON({ data, fileName, exportType })

}

const flagColorCerrado = 'cursor: pointer; background-color:#8E0E00; color:white;'
const flagColorAbierto = 'cursor: pointer; background-color:#004e92; color:white;'
</script>

<template>

<i class="bi bi-printer-fill" style="color: brown; cursor: pointer;" @click="exportToPDF" title="Exportar a PDF"></i>
<i class="fas fa-file-excel m-1" style="color: green; cursor: pointer;" @click="download" title="Exportar a EXCEL"></i>
<div class="overflow-scroll">
  <table id="myTable" class="table">
    <thead>
      <tr>
        <th class="text-uppercase text-center" v-for="column in Columns" :key="column">{{ column }}</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      <div v-if="Loading">
        <Spinner />
      </div>
      <tr v-for="(row, index) in bd" :key="index">
        <td class="text-uppercase text-center"
          :style="row.Estatus == 'ABIERTO' && sort == 'bandejasolicitudes' ? flagColorAbierto : flagColorCerrado"
          v-for="column in Columns" :key="column"
          @click="DetalleReg(sort === 'bandejasolicitudes' ? row.NumSolicitud : row.Id)">{{ row[column] }}</td>
        <td class="d-grid d-md-flex justify-content-md-end">

          <button v-if="row.Estatus === 'CERRADO'" type="button" title="Revisar Respuesta" class="btn btn-info m-1 btn-xs"
            @click="review(row.Cedula)">R</button>
          <button v-if="row.NumSolicitud || row.Id" type="button" class="btn btn-success m-1 btn-xs" title="Ver Ficha"
            @click="eye(row.IdEntrevista)"><i class="bi bi-eye-fill"></i></button>
          <button v-if="row.Estatus === 'CERRADO'" type="button" title="Abrir Solicitud"
            class="btn btn-primary m-1 btn-xs" @click="open(row.NumSolicitud)">A</button>
        </td>
      </tr>
    </tbody>
  </table>
  </div>
</template>

<style scoped>
table.dataTable td {
  font-size: 12px;
}

table.dataTable tr {
  font-size: 12px;
}

table.dataTable tr.dtrg-level-0 td {
  font-size: 12px;
}
</style>