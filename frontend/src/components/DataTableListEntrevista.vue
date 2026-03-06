<script setup>
import Spinner from '../components/Spinner.vue'
import { defineProps } from 'vue';
import { useRouter, useRoute } from 'vue-router'
import html2pdf from "html2pdf.js"
import Swal from "sweetalert2"
import exportFromJSON from 'export-from-json'
const props = defineProps({

  bd: Array,
  Columns: Array,
  Loading: Boolean,


})

const route = useRoute()
const router = useRouter();

const sort = route.name;

function DetalleReg(id) {
  // router.push({ name: 'detalleentrevistas', params:{id:id} });

  //permite abrir otra pestana
  let url = router.resolve({ name: 'detalleentrevistas', params: { id: id } }).href;
  window.open(url, '_blank');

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

function download() {

  const data = props?.bd
  const fileName = 'Historico:' + Date.now()
  const exportType = exportFromJSON.types.xls
  exportFromJSON({ data, fileName, exportType })

}

const flagColorFinalizado = 'cursor: pointer; background-color:#0575E6; color:white;'
const flagColorEnProceso = 'cursor: pointer; background-color:#feda02; color:black;'
const flag = 'cursor: pointer;'

</script>

<template>

  <div class="d-grid gap-2 d-md-flex justify-content-md-end">
    <table class="inputs">
      <tbody>
        <tr>
          <td>Fecha desde</td>
          <td><input type="text" id="min" name="min"></td>
        </tr>
        <tr>
          <td>Fecha hasta:</td>
          <td><input type="text" id="max" name="max"></td>
        </tr>
      </tbody>
    </table>
  </div>


  <i class="bi bi-printer-fill" style="color: brown; cursor: pointer;" @click="exportToPDF" title="Exportar a PDF"></i>
  <i class="fas fa-file-excel m-1" style="color: green; cursor: pointer;" @click="download"
    title="Exportar a EXCEL"></i>
  <div class="table-responsive">
    <table id="myTable" class="table align-middle table-striped  mt-1">
      <thead>
        <tr>
          <th class="text-uppercase text-center" v-for="column in Columns" :key="column">{{ column }}</th>
        </tr>
      </thead>
      <tbody>
        <div v-if="Loading">
          <Spinner />
        </div>
        <tr v-for="(row, index) in bd" :key="index">
          <td class="text-uppercase text-center"
            :style="row.Status == 3 && sort == 'reportestatus' ? flagColorFinalizado : sort == 'reportestatus' && row.Status == 2 ? flagColorEnProceso : flag"
            v-for="column in Columns" :key="column" @click="DetalleReg(row.Id)">{{ row[column] }}</td>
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
  font-size: 8px;
}

table.dataTable tr.dtrg-level-0 td {
  font-size: 12px;
}
</style>