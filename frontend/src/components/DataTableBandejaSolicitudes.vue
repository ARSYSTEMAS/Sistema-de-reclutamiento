<script setup>
import Spinner from '../components/Spinner.vue'
import { defineProps, onMounted , ref } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import  html2pdf  from "html2pdf.js"
//import exportFromJSON from 'export-from-json'
import ButtonDeleteComponent from '../components/ButtonsDeleteData.vue'
import Swal from "sweetalert2"
import DocumentacionService from '../services/DocumentacionService'
import GestorSolicitudes from '../services/GestorSolicitudes'
import Notificaciones from '../services/NotificacionesService'
import PdfComponent from './PdfComponent.vue';
import axios from 'axios';
import Entorno from '../composables/entorno'

const serviceNotificaciones = new Notificaciones()

const solicitudesService = new GestorSolicitudes()

const serviceDocumentacion = new DocumentacionService()
const BdDocumentos   = serviceDocumentacion.getFuentesData()

const { RUTA_UPLOAD, RUTA } = Entorno();

const UrlDefault = RUTA_UPLOAD


const props = defineProps({

    bd: Array,
    Columns:Array,
    Loading:Boolean,


})

onMounted ( async () => {

await serviceDocumentacion.fetchAll()

})

const isDocument = ref(null)

const router = useRouter()
const route = useRoute()

let LoadingData = ref(false)

const flagColorProcesado = 'cursor: pointer; background-color:#45a247; color:white;'
const flagColorPorProcesar  =  'cursor: pointer; background-color:#cb2d3e; color:white;'
const flagColor = 'cursor: pointer; background-color: #333333; color:white;'

function DetalleReg(id){

  if(id > 0){
  props.Loading = true
  router.push({ name: 'detailSolicitudes', params:{id:id} });
  }
}

// function download(){

// const data = props?.bd
// const fileName = 'Solicitudes:'+Date.now()
// const exportType = exportFromJSON.types.xls
// exportFromJSON({ data, fileName, exportType })

// }


async function deleteData(id){

    Swal.fire({
  icon: "warning",
  title: "Estas Seguro?",
  text: "Esta accion es irreversible!",
  showCancelButton: true,
  confirmButtonText: "Yes, Eliminar!",
  cancelButtonText: "No, cancelar!",
}).then(async (result) => {
  if (result.value) {

    const  nameDocument =  BdDocumentos.value.filter(data => data.NumSolicitud === id)
    const name = nameDocument[0]?.NombreDocumento
 
     //Aqui Eliminamos en el Backend la Solicitud
    await  solicitudesService.delete(id)  


     //Aqui Eliminamos en el Backend el expediente
   await  serviceDocumentacion.delete(id)  

    //Aqui Eliminamos en el Backend La Notificacion
    await serviceNotificaciones.delete(id)  

     //Aqui eliminamos el archivo
     deleteImage(name)


    Swal.fire({
      icon: "success",
      title: "Eliminado!",
      text: "Solicitud Eliminada",
      showConfirmButton: false,
      timer: 1500,
    });
    RefreshData()
  }
});

}



function viewfile(id){
  
    const  nameDocument =  BdDocumentos.value.filter(data => data.NumSolicitud === id)
    const name = nameDocument[0]?.NombreDocumento

    if(id) isDocument.value = `${UrlDefault}${name}`

}


async function deleteImage(name){

const url = `${RUTA}/Documentacion/${name}`
await axios.get(url).then(resp=>{
  
})
}

function exportToPDF(){

  var element = document.getElementById('myTable');
      var opt = {
        margin:       0.5,
        filename:     'Reporte.pdf',

        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 3 },
        jsPDF:        { unit: 'in', format: 'A3', orientation: 'portrait' }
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
        //  console.log('El archivo ha sido descargado, verifique en Descargas')
        }
      })

}

function reset(){

    isDocument.value = null
}



function RefreshData(){

setTimeout(() => {
  window.location.reload()
}, "500");

}

</script>

<template>


<!-- 
<i class="bi bi-printer-fill" style="color: brown; cursor: pointer;" @click="exportToPDF" title="Exportar a PDF"></i>
<i class="fas fa-file-excel m-1" style="color: green; cursor: pointer;" @click="download" title="Exportar a EXCEL"></i> -->


<table id="myTable" class="table">
      <thead>
        <tr>
          <th class="text-uppercase text-center" v-for="column in Columns" :key="column">{{ column }}</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <div v-if="Loading"> <Spinner /></div>
        <tr  v-for="(row, index) in bd" :key="index">
           <td class="text-uppercase text-center table-bordered border-light" :style=" row?.Estatus === 'ABIERTO' ? flagColorPorProcesar : flagColorProcesado"  v-for="column in Columns" :key="column"  @click="DetalleReg(row?.NumSolicitud)">{{ row[column] }}</td>
           <!-- <i class="bi bi-files" data-bs-toggle="modal" data-bs-target="#viewFile" style="cursor: pointer;" @click="viewfile(row.NumSolicitud)"></i>--> 
          <td class=" justify-content-md-end">
            <div v-if="row?.Estatus === 'ABIERTO'"><ButtonDeleteComponent :dataField="row?.NumSolicitud"  @sayDelete="deleteData" /> </div>
          </td> 
        </tr>
      </tbody>
    </table>



<!-- <div class="modal fade " id="viewFile" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
  <div class="modal-dialog modal-lg">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title">Documentos de la Solicitud</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" @click="reset" aria-label="Close"></button>
      </div>
      <div class="modal-body">
      
    <div v-if="isDocument" >  
            <PdfComponent 
                :namePdf = isDocument
                />

    </div>
      
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" @click="reset" data-bs-dismiss="modal">Cerrar</button>
      </div>
    </div>
  </div>
</div> -->



</template>

<style scoped>

table.dataTable td {
  font-size: 12px;
}

table.dataTable tr {
  font-size: 8px;
}
table.dataTable tr.dtrg-level-0 td {
  font-size: 12px;
}
</style>