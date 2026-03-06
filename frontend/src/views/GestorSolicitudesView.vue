<script setup>
import { ref, onMounted} from 'vue';
import Swal from 'sweetalert2'
import {useRoute,useRouter} from 'vue-router'
import Service from '../services/DocumentacionService'
import ObtenerFecha from '../composables/obtenerFecha'
import Random from '../composables/random'
import FileUpload from '../components/Fileupload'
import GestorSolicitudes from '../services/GestorSolicitudes'
import Notificaciones from '../services/NotificacionesService'
import axios from 'axios';
import Entorno from '../composables/entorno'
import ServiceCandidatos from "../services/Candidatos"
import ServiceEntrevistas from "../services/Entrevistas"
import AuthService from "../services/AuthServices"
import Spinner from '../components/Spinner.vue'
import  ErrorConnectios from '../composables/errorsConnection'

//import InputTypeFile from '../components/input-type-file.vue'

const { RUTA } = Entorno();
 
const serviceNotificaciones = new Notificaciones()

const serviceGestorSolicitudes = new GestorSolicitudes()
// const Bd   = serviceGestorSolicitudes.getFuentesData()
// const columns = serviceGestorSolicitudes.getFuentesColumn()

const service = new Service()

const serviceentrevista = new ServiceEntrevistas()
const BdEntrevistas   = serviceentrevista.getFuentesData()

const serviceCandidatos = new ServiceCandidatos()
const BdCandidatos   = serviceCandidatos.getFuentesData() 

const Authservice = new AuthService()
const BdAuth   = Authservice.getFuentesData() 

const { RUTA_UPLOAD } = Entorno();

//PARAMETRO OPCIONAL PARA QUE EL USER NO REESCRIBA LA CEDULA EN CADA PANTALLA
const route = useRoute()
const router = useRouter()
const param = ref()
const myInput = ref()
param.value = route.params?.param
const asunto = ref('')
const tiposolicitud = ref('')
const emisor = ref('')
const receptor = ref('')
const cedula =  ref(param.value)
const comentario = ref('')
const file = ref('')
const idEntrevista = ref('')

let requiredFile = ref(true)

let isFilterPorSede = ref()
let isFilterPorSucursal = ref()

let loading = ref(true)
let LoadingSolicitud = ref(false)
let hiddenButton = ref(false)

let DataCandidato = ref([])

const UrlDefault = RUTA_UPLOAD

///LOGIN USER///
const objUser =  $cookies.get('auth')
const userName = objUser.user

onMounted ( () => {
  focusInput()

})

onMounted( ()=>{

if(!navigator.onLine) {

    const { messageError } = ErrorConnectios(600,null)
  
}
})

onMounted ( async () => {
  
  await Authservice.GetDataUser(userName)
  //await serviceGestorSolicitudes.read(userName,0)
  await serviceCandidatos.selected(cedula.value)
  //await serviceentrevista.filtro(BdAuth.value[0]?.Sucursal)
  await serviceentrevista.selected(BdCandidatos.value[0].Id)

  isFilterPorSede = BdAuth.value[0]?.Sede
  isFilterPorSucursal = BdAuth.value[0]?.Sucursal

  loading.value = false

  SearchCandidatos()
})


const focusInput = () => {
        myInput.value?.focus();
      };




async function uploadDocumentacionLoad(num){

      const formData = new FormData()
      let response = null

      formData.append('file',file.value)

      const url = `${RUTA}/Documentacion`

      await axios.post(url,formData).then(resp=>{

        response = resp

      })

      return response

}

function isRequiredFile() {

  const notValidEmails = {
    'psicologia@tiendasdaka.com': [1, 4 , 0],
    'medica@tiendasdaka.com': [1, 4, 27, 12, 13, 28, 42, 0]
  };

  const notValidList = notValidEmails[receptor.value];

  if (notValidList && notValidList.includes(isFilterPorSucursal)) {
    requiredFile.value = false;
  }
}


 async function addData(event) {

  event.preventDefault()
  //requiredFile.value = true
  SearchCandidatos()
  isRequiredFile()

  if (requiredFile.value) {

    const Toast = Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
      }
    });
    Toast.fire({
      icon: "warning",
      title: "Debe cargar el expediente del candidato"
    });

    return

  }

  hiddenButton.value = true

  //Creamos el numero de solicitud que relacione la tabla GestorSolicitudes con Documentacion
  let numSolicitud = Random(1, 10000000)

  const formData = {
    NumSolicitud: numSolicitud,
    IdEntrevista: idEntrevista.value,
    TipoSolicitud: tiposolicitud.value,
    Asunto: asunto.value,
    Emisor: emisor.value,
    Receptor: receptor.value,
    Cedula: cedula.value,
    Comentario: comentario.value,
    Estatus: 4,
    UsrCrea: userName,
    FecCrea: ObtenerFecha()

  }


  const formDataNotificacion = {
    EmailUser: receptor.value,
    Fecha: ObtenerFecha(),
    Mensaje: emisor.value,
    DetalleMensaje: `Solicitud Nro: ${numSolicitud}`,
    Estatus: 'LN',
    IdNum: numSolicitud,
    UsrCrea: userName,
    FecCrea: ObtenerFecha()

  }

  // Aqui guardamos el expediente
  LoadingSolicitud.value = true

  if(file.value){
    
    const upload = await uploadDocumentacionLoad(numSolicitud)


      if (upload.status == 200) {

        const filename = upload.data["file"].filename

            //guardamos el nombre del archivo en la Bases de Datos
        const formDataDocumento = {
          NumSolicitud: numSolicitud,
          NombreDocumento: filename,
          UsrCrea: userName,
          FecCrea: ObtenerFecha()
        }

        //Aqui Guardamos en el Documento
        await service.Documentacion(formDataDocumento)

      }

}

    //Aqui guardamos la Solicitud
   await serviceGestorSolicitudes.add(formData)

    // Aqui guardamos la Notificacion
   await serviceNotificaciones.add(formDataNotificacion)
    LoadingSolicitud.value = false

    const swalWithBootstrapButtons = Swal.mixin({
      customClass: {
        confirmButton: 'btn btn-success',
        cancelButton: 'btn btn-danger'
      },
      buttonsStyling: false
    })

    swalWithBootstrapButtons.fire({
      title: 'Gestor de Solicitudes',
      text: "La solicitud a sido procesada y enviada",
      icon: 'success',
      showCancelButton: false,
      confirmButtonText: 'OK',
      allowOutsideClick: false, //esta confi no permite dar clic afuera y salir
      allowEscapeKey:false, //esta confi no permite con el boton Esc salir
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {

        asunto.value = ref('')
        tiposolicitud.value = ''
        emisor.value = ''
        idEntrevista.value = ''
        receptor.value = ''
        cedula.value = ''
        comentario.value = ''
        file.value = ''
        LoadingSolicitud.value = false

        //Aqui refrescamos
        router.push({ name: 'entrevistas', params: {id:param.value} });

//        RefreshData()


      }

    })

  } 

function onInputFile(value) {

  file.value = value;
  if(file.value) requiredFile.value = false

}


function RefreshData(){

setTimeout(() => {
  window.location.reload()
}, "500");

}

function SearchCandidatos(){  

if(cedula.value) {

    const FindCandidato = BdCandidatos.value.filter(data => data.Cedula == cedula.value) 
    DataCandidato.value = [...FindCandidato]

    if (FindCandidato.length < 1){
        cedula.value = ''
        return Swal.fire({
            icon: 'error',
            title: '¡ATENCIÓN!',
            text: `El candidato  No se encuentra registrado`,
            })
    }

    //const FindEntrevista = BdEntrevistas.value.filter(data => data.IdCandidato == FindCandidato[0].Id && data.Estatus ===2)    
     const FindEntrevista = BdEntrevistas.value.filter(data => data.IdCandidato == FindCandidato[0].Id && data.Estatus === 2 && (isFilterPorSucursal ? data.IdSucursal == isFilterPorSucursal : true) && (isFilterPorSede ? data.IdSede == isFilterPorSede : true));
    
     if (FindEntrevista.length < 1){
        cedula.value = ''
        focusInput()
    return Swal.fire({
        icon: 'error',
        title: '¡ATENCIÓN!',
        text: `El candidato con la cédula Nro:${FindCandidato[0].Cedula} No tiene entrevistas En Proceso`,
        })
    }else{

      idEntrevista.value = FindEntrevista[0].Id
      
    }

}
}


const back = () =>  {
  
  router.push({ name: 'entrevistas', params: {id:param.value} });

  }
</script>

<template>

 <div v-if="loading"> <Spinner /></div>

 <div class="d-grid gap-2 d-md-flex justify-content-md-end">
    <button type="button" @click="back()" class="btn btn-primary "><i class="bi bi-backspace"></i> Volver Atras</button>
  </div>

<div  v-if="param > 0" class="container-fluid mt-5">


  <!-- CUADRO DE FOTO -->
  <div class="row g-3" style="justify-content: center;">
        <div class="col-lg-4">
            <div class="card mb-4">
                    <div class="card-body text-center">
                          <div v-if="DataCandidato[0]?.UrlFoto">
                            <img :src= UrlDefault+DataCandidato[0]?.UrlFoto alt="foto"  class="img-fluid foto"> 
                          </div>

                          <div v-else >
                            <img src="../assets/img/Profile-Candidato.png"  alt="foto" class="rounded-circle img-fluid">
                          </div> 

                          <h4 class="mb-2">{{ DataCandidato[0]?.Nombre }} {{ DataCandidato[0]?.Apellido }}</h4>
                    </div>
            </div>
        </div>
  </div> <!-- FIN CUADRO DE FOTO -->

        <div class="container-fluid">
          <div class="card">
            <div class="card-body">
              <h5 class="card-title fw-semibold mb-4">Datos de la solicitud</h5>
              <div v-if="!loading" class="card">
                <div class="card-body">
                  <form id="msform" v-on:submit.prevent="addData">
                    <div class="mb-3">
                      <label for="asunto"  class="form-label">Asunto:</label>
                      <input type="text" title="ejemplo: Solicitud para el puesto de Contadora" required v-model="asunto"   class="form-control" id="asunto" aria-describedby="Asunto">
                    </div>

                    <div class="mb-3">
                        <select id="tiposolicitud" class="form-select" v-model ="tiposolicitud" required>
                          <option  value=''>Seleccione el tipo de solicitud</option>
                          <option value="SR">Solicitud de revisión de documentos SIR</option>
                        </select>

                     </div>

                     <div class="mb-3">
                      <label for="cedula" class="form-label">Cédula del candidato:</label>
                      <div>
                        <input type="text" title="Debes ingresar solo cédulas de candidatos con entrevistas en proceso" ref="myInput"  @change="SearchCandidatos"  @blur="SearchCandidatos" v-model="cedula"  style="background-color: rgb(35, 36, 36); width: 20%;" readonly class="form-control" id="cedula" aria-describedby="cedula">
                      </div>
                      
                    
                    </div>

                     <div class="mb-3">
                        <select id="emisor" class="form-select" v-model ="emisor" required>
                          <option  value=''>Seleccione el emisor</option>
                          <option :value=userName>{{userName}}</option>
                        </select>

                     </div>

                     <div class="mb-3">
                        <select id="receptor" class="form-select" v-model ="receptor" required>
                          <option  value=''>Seleccione el receptor</option>  
                          <option value="psicologia@tiendasdaka.com">Dpto.Psicología</option>
                          <option value="medica@tiendasdaka.com">Dpto.Serv.Médico</option>
                        </select>
                     </div>

                    <div class="mb-3">
                      <textarea
                        class="form-control"
                        title="Escribe un comentario breve y detallado de la solicitud"
                        v-model="comentario"
                        placeholder="Comentario"
                        id="observAp"
                        style="height: 150px"
                      ></textarea>

                      <div class="m-2">
                   
                          <FileUpload  
                          @input-value="onInputFile"
                          />

                      
                          <!-- componente completo donde funciona el arrastrar  
                            <InputTypeFile  
                          @input-value="onInputFile"
                          /> -->
                      </div>

                    </div>

                    <button type="submit" class="btn btn-primary btn-lg" :hidden="hiddenButton"> Generar Solicitud </button>
                    <div v-if="LoadingSolicitud"> <Spinner /></div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

 
  <!-- <div class="m-2">
      <DataTableComponent 
    :bd = Bd 
    :Columns = columns
    :Loading = loading
    />
  </div> -->

</template>


<style scoped>

</style>