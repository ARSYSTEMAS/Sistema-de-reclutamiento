<script setup>
import { onMounted, ref } from "vue"
import { useRoute, useRouter } from 'vue-router'
import GestorSolicitudes from '../services/GestorSolicitudes'
import DocumentacionService from '../services/DocumentacionService'
import ServiceNotificaciones from "../services/NotificacionesService"
import Auth from '../services/AuthServices'
import PdfComponent from '../components/PdfComponent.vue';
// import PdfComponent from '../components/PdfComponent-Dist.vue';
import Entorno from '../composables/entorno'
import ObtenerFecha from '../composables/obtenerFecha'
import Swal from "sweetalert2"
import ServiceCandidatos from "../services/Candidatos"
import Spinner from '../components/Spinner.vue'
import ModalNotifications from '@/components/Modal/Notifications.vue'

const objUser = $cookies.get('auth')
const userName = objUser.user

const { RUTA_UPLOAD, RUTA } = Entorno();

const UrlDefault = RUTA_UPLOAD

const solicitudesService = new GestorSolicitudes()
const Bd = solicitudesService.getFuentesData()

const serviceNotificaciones = new ServiceNotificaciones()
const BdNotificaciones = serviceNotificaciones.getFuentesData()

const Users = new Auth()
const BdUsers = Users.getFuentesData()

const serviceDocumentacion = new DocumentacionService()
const BdDocumentos = serviceDocumentacion.getFuentesData()

const serviceGestorSolicitudes = new GestorSolicitudes()
const BdTemSolicitudes = serviceGestorSolicitudes.getFuentesData()

const serviceCandidatos = new ServiceCandidatos()
const BdCandidatos = serviceCandidatos.getFuentesData()

const IduserData = ref()
const route = useRoute()
const router = useRouter()
IduserData.value = route.params.id

const isDocument = ref(null)

const asunto = ref('')
const tiposolicitud = ref('')
const cedula = ref('')
const emisor = ref('')
const receptor = ref('')
const comentario = ref('')
const estatus = ref('')

const numSolicitud = ref('')

let DataCandidato = ref([])

let loading = ref(false)

const openModal = ref(false)

const users = ['psicologia@tiendasdaka.com', 'medica@tiendasdaka.com']
const usersFind = ref(users.includes(userName))

const listaNotificaciones = ref([])

onMounted(async () => {

  loading.value = true
  await solicitudesService.allUnique(IduserData.value)

  await serviceDocumentacion.fetchAll()

  await Users.All()

  asunto.value = Bd.value[0]?.Asunto
  tiposolicitud.value = Bd.value[0]?.TipoSolicitud
  emisor.value = Bd.value[0]?.Emisor
  receptor.value = Bd.value[0]?.Receptor
  comentario.value = Bd.value[0]?.Comentario
  numSolicitud.value = Bd.value[0]?.NumSolicitud
  cedula.value = Bd.value[0]?.Cedula
  estatus.value = Bd.value[0]?.Estatus

  await serviceCandidatos.selected(cedula.value)
  await serviceGestorSolicitudes.tempSolicitudes()
  const findSolicitud = BdTemSolicitudes.value.filter(data => data.NumSolicitud == IduserData.value)

  if (findSolicitud.length > 0) {

    const Toast = Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 1000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
      },
      didClose: () => {
        back()
      }
    });


    Toast.fire({
      icon: "error",
      title: "Solicitud Tomada..."
    });

  }

  const FindCandidato = BdCandidatos.value.filter(data => data.Cedula == cedula.value)
  DataCandidato.value = [...FindCandidato]

  const nameDocument = BdDocumentos.value.filter(data => data.NumSolicitud === numSolicitud.value)
  const name = nameDocument[0]?.NombreDocumento

  if (name) isDocument.value = `${UrlDefault}${name}`

  await serviceNotificaciones.notificaciones()
  listaNotificaciones.value = BdNotificaciones.value.filter(data => data.IdNum == numSolicitud.value && data.EmailUser === userName)


  readNotification(listaNotificaciones.value[0]?.Id, numSolicitud?.value)

  if (estatus.value === 4) searchRequestSolicitud() //Validamos si ese candidato ya ha tenido evaluaciones anteriores

  loading.value = false
})



function back() {

  router.go(-1)
}


async function searchRequestSolicitud() {

  const params = {
    cedula: cedula.value,
    estatus: 5, //Solicitudes cerradas
    receptor: userName
  }

  await serviceGestorSolicitudes.filterUnique({ params: params })
  const bdSolicitudes = serviceGestorSolicitudes.getFuentesData()

  if (bdSolicitudes.value.length >= 1) openModal.value = true

}

async function respond() {

  const serviceGestorSolicitudesRespond = new GestorSolicitudes()
  await serviceGestorSolicitudesRespond.tempSolicitudes()
  const BdTemSolicitudesRespond = serviceGestorSolicitudesRespond.getFuentesData()
  const findSolicitudRespond = BdTemSolicitudesRespond.value.filter(data => data.NumSolicitud == IduserData.value)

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

    router.push({ name: 'evaluaciones', params: { param: cedula.value, idsolicitud: numSolicitud.value } });

  }
}


function readNotification(id, idNum) {

  const formData = {
    Id: id,
    Estatus: 'L',
    UsrAct: userName,
    FecAct: ObtenerFecha()
  }

  if (listaNotificaciones.value.length > 0) serviceNotificaciones.UpdateNotificacion(formData)
}

const closeModal = () => openModal.value = false

</script>


<template>

  <div v-if="loading">
    <Spinner />
  </div>

  <ModalNotifications 
  :title="'Notificación de evaluación'"
  :description="'Atención: Este candidato ya ha tenido evaluaciones anteriores. Puede Consultar en su bandeja de entrada a traves de la cédula, y verificar dicha información'"
  :openModal=openModal>

    <template v-slot:content>
      <div class="actions">

        <button class="pref" @click="back">
          Bandeja de Entrada
        </button>

        <button class="accept" @click="closeModal">
          Aceptar
        </button>

      </div>
    </template>
  </ModalNotifications>

  <div class="d-grid gap-2 d-md-flex justify-content-md-end">
    <button type="button" @click="back()" class="btn btn-primary "><i class="bi bi-backspace"></i> Volver Atras</button>
  </div>


  <div class="container-fluid mt-5">

    <!-- CUADRO DE FOTO -->
    <div class="row g-3" style="justify-content: center;">
      <div class="col-lg-4">
        <div class="card mb-4">
          <div class="card-body text-center">
            <div v-if="DataCandidato[0]?.UrlFoto">
              <img :src="UrlDefault + DataCandidato[0]?.UrlFoto" alt="foto" class="img-fluid foto">
            </div>

            <div v-else>
              <img src="../assets/img/Profile-Candidato.png" alt="foto" class="rounded-circle img-fluid">
            </div>

            <h4 class="mb-2">{{ DataCandidato[0]?.Nombre }} {{ DataCandidato[0]?.Apellido }}</h4>
          </div>
        </div>
      </div>
    </div> <!-- FIN CUADRO DE FOTO -->



    <div class="container-fluid">
      <div class="card">
        <div class="card-body">

          <h5 class="card-title fw-semibold mb-4">Consulta de la Solicitud Nro: {{ numSolicitud }}</h5>
          <div class="card">
            <div class="card-body">

              <div class="mb-3">
                <label for="asunto" class="form-label">Asunto:</label>
                <input type="text" disabled readonly required v-model="asunto" class="form-control" id="asunto">
              </div>

              <div class="mb-3">
                <label for="asunto" class="form-label">Tipo de Solicitud:</label>
                <select id="tiposolicitud" disabled readonly class="form-select" v-model="tiposolicitud" required>
                  <option value=''>Seleccione el Tipo de Solicitud</option>
                  <option value="SR">Solicitud de Revisión de Documentos</option>
                </select>

              </div>

              <div class="mb-3">
                <label for="cedula" class="form-label">Cédula del Candidato:</label>
                <input type="text" disabled readonly v-model="cedula" style="width: 20%;" class="form-control"
                  id="cedula" aria-describedby="cedula">
              </div>

              <div class="mb-3">
                <label for="asunto" class="form-label">Emisor:</label>
                <select id="emisor" disabled readonly class="form-select" v-model="emisor" required>
                  <option value=''>Seleccione el Emisor</option>
                  <option v-for="listUser in BdUsers" :key="listUser.Id" :value="listUser.Usuario">{{ listUser.Usuario
                    }}</option>
                </select>

              </div>



              <div class="mb-3">
                <label for="asunto" class="form-label">Receptor:</label>
                <select id="receptor" disabled readonly class="form-select" v-model="receptor" required>
                  <option value=''>Seleccione el Receptor</option>
                  <option value="psicologia@tiendasdaka.com">Dpto.Psicologia</option>
                  <option value="medica@tiendasdaka.com">Dpto.Serv.Medico</option>
                </select>
              </div>

              <div class="mb-3">
                <label for="asunto" class="form-label">Comentario:</label>
                <textarea disabled readonly class="form-control" v-model="comentario" placeholder="Comentario"
                  id="observAp" style="height: 150px"></textarea>

              </div>

              <div v-if="usersFind && estatus != 5">
                <button type="button" @click="respond" class="btn btn-warning btn-lg ">Responder Evaluación</button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="isDocument" class="m-2">
      <PdfComponent :namePdf=isDocument />

    </div>
  </div>




</template>

<style scoped>
.pref {
  font-size: 0.75rem;
  line-height: 1rem;
  color: rgb(9, 89, 201);
  -webkit-text-decoration-line: underline;
  text-decoration-line: underline;
  transition: all .3s cubic-bezier(0.4, 0, 0.2, 1);
  border: none;
  background-color: transparent;
}

.pref:hover {
  color: rgb(156 163 175);
}

.pref:focus {
  outline: 2px solid transparent;
  outline-offset: 2px;
}

.actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 1rem;
  -moz-column-gap: 1rem;
  column-gap: 1rem;
  flex-shrink: 0;
}

.accept {
  font-size: 0.75rem;
  line-height: 1rem;
  background-color: rgb(17 24 39);
  font-weight: 500;
  border-radius: 0.5rem;
  color: #fff;
  padding-left: 1rem;
  padding-right: 1rem;
  padding-top: 0.625rem;
  padding-bottom: 0.625rem;
  border: none;
  transition: all .15s cubic-bezier(0.4, 0, 0.2, 1);
}

.accept:hover {
  background-color: rgb(55 65 81);
}

.accept:focus {
  outline: 2px solid transparent;
  outline-offset: 2px;
}
</style>