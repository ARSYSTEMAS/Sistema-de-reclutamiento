<script setup>
import { ref } from 'vue'
import DataTableEntrevistas from '@/components/Pagination/GestorSolicitudes.vue'
import { useRouter, useRoute } from 'vue-router'
import GestorSolicitudes from '@/services/GestorSolicitudes'
import Swal from 'sweetalert2'
import Spinner from '@/components/Spinner.vue'
import exportFromJSON from 'export-from-json'
import ErrorConnectios from '@/composables/errorsConnection'


const serviceGestorSolicitudes = new GestorSolicitudes()
const bd_serviceGestorSolicitudes = serviceGestorSolicitudes.getFuentesData()

const route = useRoute()
const router = useRouter();

const sort = route.name;

let loading = ref(false)

const objUser = $cookies.get('auth')
const userName = objUser.user
const token = objUser.token

async function detalleReg(id) {

  const serviceGestorSolicitudesRespond = new GestorSolicitudes()
  try {
    await serviceGestorSolicitudesRespond.tempSolicitudes()

    const bdTemSolicitudesRespond = serviceGestorSolicitudesRespond.getFuentesData()
    const findSolicitudRespond = bdTemSolicitudesRespond.value.filter(data => data.NumSolicitud == id)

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
      
      //permite abrir otra pestana
      let url = router.resolve({ name: 'detailSolicitudes', params: { id: id  } }).href;
      if (id) window.open(url, '_blank');

      //if (id) router.push({ name: 'detailSolicitudes', params: { id: id } });

    }

  } catch (error) {
    ErrorConnectios(null, error)
  }


}

function review(param) {

   //permite abrir otra pestana
  let url = router.resolve({ name: 'evaluaciones', params: { param: param } }).href;
   window.open(url, '_blank');
  // if (param) router.push({ name: 'evaluaciones', params: { param: param } });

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

   //permite abrir otra pestana
   let url = router.resolve({ name: 'detalleentrevistas', params: { id: id} }).href;
   if (id) window.open(url, '_blank');

  //if (id) router.push({ name: 'detalleentrevistas', params: { id: id } });
  

}

function RefreshData() {

  setTimeout(() => {
    window.location.reload()
  }, "2000");

}

async function download() {

  try {
    loading.value = true
    await serviceGestorSolicitudes.filter(userName, 1)
    loading.value = false
    const data = bd_serviceGestorSolicitudes.value
    const fileName = 'Historico:' + Date.now()
    const exportType = exportFromJSON.types.xls
    exportFromJSON({ data, fileName, exportType })
  } catch (error) {
    ErrorConnectios(null, error)
  }

}

</script>

<template>

  <div class="d-flex align-items-end row">
    <div class="col-sm-7">
      <div class="card-body">
        <h5 class="card-title text-primary"><i class="bi bi-inbox"></i> Bandeja de Solicitudes</h5>
        <p class="mb-4">
          Bandeja entrada de evaluaciones de candidatos
        </p>
      </div>
    </div>
    <div class="col-sm-5 text-center text-sm-left">
      <div class="card-body pb-0 px-0 px-md-4">
        <img src="../assets/img/illustrations/man-with-laptop-light.png" height="140" alt="View Badge User"
          data-app-dark-img="illustrations/man-with-laptop-dark.png"
          data-app-light-img="illustrations/man-with-laptop-light.png" />

      </div>
    </div>
  </div>


  <i class="bi bi-printer-fill" style="color: brown; cursor: pointer;" @click="exportToPDF" title="Exportar a PDF"></i>
  <i class="fas fa-file-excel m-1" style="color: green; cursor: pointer;" @click="download"
    title="Exportar a EXCEL"></i>

  <div v-if="loading">
    <Spinner />
  </div>

  <DataTableEntrevistas @viewReg=detalleReg @review="review" @eye="eye" @open="open" />

</template>

<style scoped>
.btn.bg-gradient-dark {
  box-shadow: 0 3px 3px 0 rgba(52, 71, 103, 0.15), 0 3px 1px -2px rgba(52, 71, 103, 0.2), 0 1px 5px 0 rgba(52, 71, 103, 0.15);
}
</style>