<script setup>
import {onMounted, ref} from 'vue'
import {useRoute} from 'vue-router'
import { useRouter } from 'vue-router';
import Service from "../services/Entrevistas"
import FormatearFecha from '../composables/formatearFecha'
import calcularEdad from '../composables/calcularEdad'
import Entorno from '../composables/entorno'
import ServiceEvaluaciones from "../services/ListadoEvaluaciones"
import Swal from "sweetalert2"
import ObtenerFecha from '../composables/obtenerFecha'
import ServiceEvaluacion from "../services/Evaluaciones"
import { generatePDF }  from "../composables/imprimirFicha"

///LOGIN USER///
const objUser =  $cookies.get('auth')
const userName = objUser.user
const token = objUser.token


const { RUTA_UPLOAD } = Entorno();

const router = useRouter()
const route = useRoute()


const IduserData = ref()
IduserData.value = route.params.id


const service = new Service()
const BdEntrevistas   = service.getFuentesData()

const serviceEvaluaciones = new ServiceEvaluaciones()
const BdEvaluaciones = serviceEvaluaciones.getFuentesData()

const serviceEvaluacion = new ServiceEvaluacion()

let BdEvaluacionesPsico   = ref([])
let BdEvaluacionesMedicas   = ref([])
let BdEvaluacionesTecnicas   = ref([])

const UrlDefault = ref(RUTA_UPLOAD)

const barra = ref(0) 

onMounted ( async() => {
  
    await service.fetchADetalleEntrevista(IduserData.value)
    await serviceEvaluaciones.fetchAll()

    BdEvaluacionesPsico.value = BdEvaluaciones.value.filter(evaluacion => evaluacion?.IdEntrevista == IduserData.value && evaluacion?.IdEvaluacion === 1).reduce( (prev, current) => (prev?.FecCrea > current?.FecCrea) ? prev : current,[])
    BdEvaluacionesMedicas.value = BdEvaluaciones.value.filter(evaluacion => evaluacion?.IdEntrevista == IduserData.value && evaluacion?.IdEvaluacion === 2).reduce( (prev, current) => (prev?.FecCrea > current?.FecCrea) ? prev : current,[])
    BdEvaluacionesTecnicas.value = BdEvaluaciones.value.filter(evaluacion => evaluacion?.IdEntrevista == IduserData.value && evaluacion?.IdEvaluacion === 3).reduce( (prev, current) => (prev?.FecCrea > current?.FecCrea) ? prev : current,[])


})



 function back(){

     router.go(-1)
}


async function DetalleReg(){

  let estatusReg = ''
  let asistenciaReg = ''

  if(BdEntrevistas.value[0].Asistencia === 'N'){

    estatusReg = 1
    asistenciaReg = ''

  }else{
    asistenciaReg = 'S'
    estatusReg = 2
  } 

  const swalWithBootstrapButtons = Swal.mixin({
                    customClass: {
                    confirmButton: 'btn btn-success',
                    cancelButton: 'btn btn-danger'
                    },
                    buttonsStyling: false
                    })
                    
                    swalWithBootstrapButtons.fire({
                      title: 'Activar Entrevista',
                      text: "Se procedera a cambiar el estatus de la entrevista a (En Proceso), borrando los datos de Resultado final de la entrevista. ¿Estás completamente seguro de que deseas proceder con la activación?",
                      icon: 'warning',
                      showCancelButton: true,
                      confirmButtonText: 'Si, activar!',
                      cancelButtonText: 'No',
                      reverseButtons: true
                    }).then( async (result) => {
                    if (result.isConfirmed) {

                      const formData = {
                      Estatus:estatusReg,
                      Asistencia:asistenciaReg,
                      Contratado:null,
                      FechaContratado:null,
                      ObservContratado:null,
                      Limitante:null,
                      ObservFinal:null,
                      UsrAct:userName,
                      FecAct:ObtenerFecha()
                      }
                      
                      //Aqui Actualizamos en el Backend
                    //  await service.activarEntrevista(formData)

                      const where = {
                      Id: BdEntrevistas.value[0].IdEntrevista,
                      }

                      //Aqui Actualizamos en el Backend
                      await service.update({data:formData, params: where, token: token})
                 
                       router.push({ name: 'entrevistas', params:{id:BdEntrevistas.value[0].Cedula} });

                      Swal.fire({
                      position: 'top-end',
                      icon: 'success',
                      title: 'La entrevista ha sido reactivada!',
                      showConfirmButton: false,
                      timer: 1500
                      })


                    }

                  })
}


async function deleteReg(){

  const swalWithBootstrapButtons = Swal.mixin({
                    customClass: {
                    confirmButton: 'btn btn-success',
                    cancelButton: 'btn btn-danger'
                    },
                    buttonsStyling: false
                    })
                    
                    swalWithBootstrapButtons.fire({
                      title: 'Eliminar Entrevista',
                      text: "Esta acción eliminara la entrevista por completo, por lo que deberá volver a programar la entrevista nuevamente para este candidato. ¿Estás completamente seguro de que deseas proceder con la eliminación?",
                      icon: 'warning',
                      showCancelButton: true,
                      confirmButtonText: 'Si, Eliminar!',
                      cancelButtonText: 'No Eliminar',
                      reverseButtons: true
                    }).then(async (result) => {
                    if (result.isConfirmed) {
    
                      const where = {
                      Id: BdEntrevistas.value[0].IdEntrevista
                      }

                      const whereEvaluacion = {
                      IdEntrevista: BdEntrevistas.value[0].IdEntrevista
                      }

                      //Aqui Eliminamos en el Backend
                      await service.remove({ params: where, token: token })
                      await serviceEvaluacion.remove({ params: whereEvaluacion, token: token })
                      router.push({ name: 'entrevistas', params:{id:BdEntrevistas.value[0].Cedula} });

                      Swal.fire({
                      position: 'top-end',
                      icon: 'success',
                      title: 'La entrevista ha sido eliminada!',
                      showConfirmButton: false,
                      timer: 1500
                      })


                    }

                  })


}


const flagColorFinalizado = 'background-color:#eee;'
const flagColor  = 'background-color:#feda02'

const users = ['psicologia@tiendasdaka.com','medica@tiendasdaka.com'];


const print = (data) => {

const profileImage = data.UrlFoto ? UrlDefault.value+data.UrlFoto : UrlDefault.value+'Profile-Candidato.png' ; // Ruta a la imagen de perfil

generatePDF(data, profileImage);

}

</script>

<template>



<div class="row">
      <div class="col">
        <nav aria-label="breadcrumb" class="bg-light rounded-3 p-3 mb-4">
        
            <button type="button" @click="back" class="btn btn-outline-primary ms-1">Volver</button>  
           
        </nav>
      </div>
    </div>

<section :style=" BdEntrevistas[0]?.Estatus < 3 ? flagColor : flagColorFinalizado">
  <div class="container py-5">
   


    <div class="progress bg-info " style="height: 20px;">
                 <div class="progress-bar" role="progressbar" :style="BdEntrevistas[0]?.Estatus == 3 ? 'width: 100%;' : 'width: 50%;'" aria-valuenow="25" aria-valuemin="0" aria-valuemax="100">
                    <span v-if="BdEntrevistas[0]?.Estatus == 3">100% Completado...</span>
                    <span v-if="BdEntrevistas[0]?.Estatus != 3">50% Completado...</span>
                </div>
        </div>


        <div class="d-flex justify-content-center align-items-center">
          <button class="print-btn mt-2" @click="print(BdEntrevistas[0])">
                <span class="printer-wrapper">
                  <span class="printer-container">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 92 75">
                      <path
                        stroke-width="5"
                        stroke="black"
                        d="M12 37.5H80C85.2467 37.5 89.5 41.7533 89.5 47V69C89.5 70.933 87.933 72.5 86 72.5H6C4.067 72.5 2.5 70.933 2.5 69V47C2.5 41.7533 6.75329 37.5 12 37.5Z"
                      ></path>
                      <mask fill="white" id="path-2-inside-1_30_7">
                        <path
                          d="M12 12C12 5.37258 17.3726 0 24 0H57C70.2548 0 81 10.7452 81 24V29H12V12Z"
                        ></path>
                      </mask>
                      <path
                        mask="url(#path-2-inside-1_30_7)"
                        fill="black"
                        d="M7 12C7 2.61116 14.6112 -5 24 -5H57C73.0163 -5 86 7.98374 86 24H76C76 13.5066 67.4934 5 57 5H24C20.134 5 17 8.13401 17 12H7ZM81 29H12H81ZM7 29V12C7 2.61116 14.6112 -5 24 -5V5C20.134 5 17 8.13401 17 12V29H7ZM57 -5C73.0163 -5 86 7.98374 86 24V29H76V24C76 13.5066 67.4934 5 57 5V-5Z"
                      ></path>
                      <circle fill="black" r="3" cy="49" cx="78"></circle>
                    </svg>
                  </span>

                  <span class="printer-page-wrapper">
                    <span class="printer-page"></span>
                  </span>
                </span>
                          Imprimir
          </button>
        </div>


    <div class="row p-4">
      <div class="col-lg-4">
        <div class="card mb-2">
          <div class="card-body">

            <div v-if="BdEntrevistas[0]?.UrlFoto" class="imgresponsive text-center"> 
            <img :src= UrlDefault+BdEntrevistas[0]?.UrlFoto alt="foto"
              class="img-fluid" style="width: 150px;">
          
            </div>

            <div v-if="!BdEntrevistas[0]?.UrlFoto" class="imgresponsive text-center"> 
            <img src="../assets/img/Profile-Candidato.png" alt="foto" class="img-fluid" style="width: 150px;">
            </div>
            <div class="text-center">
            <h5 class="my-3">{{ BdEntrevistas[0]?.Nombre }}</h5>
            <h5 class="my-3">{{ BdEntrevistas[0]?.Apellido }}</h5>
          </div>
         
            <ul class="list-group list-group-flush">
              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Cédula:</p>
                <p class="mb-0">{{ BdEntrevistas[0]?.Nacionalidad }}{{ BdEntrevistas[0]?.Cedula.toLocaleString("es-VE") }}</p>
              </li>
              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Fecha Nacimiento:</p>
                <p class="mb-0">{{ FormatearFecha(BdEntrevistas[0]?.FecNacimiento) }}</p>
              </li>
              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Estado Residencia:</p>
                <p class="mb-0">{{ BdEntrevistas[0]?.EstadoResidencia }}</p>
              </li>

              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Dirección Residencia:</p>
                <p class="mb-0">{{ BdEntrevistas[0]?.DireccionResidencia }}</p>
              </li>

              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Estado Civil:</p>
                <p class="mb-0">{{ BdEntrevistas[0]?.EstadoCivil }}</p>
              </li>
              
              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Teléfono:</p>
                <p class="mb-0">{{ BdEntrevistas[0]?.Telefono }}</p>
              </li>

              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Edad:</p>
                <p class="mb-0">{{ calcularEdad(FormatearFecha(BdEntrevistas[0]?.FecNacimiento)) }}</p>
              </li>

              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Email: </p>
                <p class="mb-0 " style="font-size: .80rem;">{{ BdEntrevistas[0]?.Email }}</p>
              </li>

            </ul>
          
        
          </div>
        </div>
        <div class="card mb-4 mb-lg-0 ">
          <div class="card-body p-0">
            <ul class="list-group list-group-flush rounded-3">
              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Sucursal:</p>
                <p class="mb-0">{{ BdEntrevistas[0]?.NombreSucursal }}</p>
              </li>
              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Región:</p>
                <p class="mb-0">{{ BdEntrevistas[0]?.NombreRegion }}</p>
              </li>
              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Sede:</p>
                <p class="mb-0">{{ BdEntrevistas[0]?.NombreSede }}</p>
              </li>
              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Fuente:</p>
                <p class="mb-0">{{ BdEntrevistas[0]?.NombreFuente }}</p>
              </li>
              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Reclutador:</p>
                <p class="mb-0">{{ BdEntrevistas[0]?.NombrePersonal }}</p>
              </li>
            </ul>
          </div>
        </div>

        <div class="card mt-2">
          <div class="card-body p-0">
            <ul class="list-group list-group-flush rounded-3">
              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Referido:</p>
                <p class="mb-0">{{ BdEntrevistas[0]?.Referido }}</p>
              </li>
              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Sueldo que aspira:</p>
                <p class="mb-0">{{ BdEntrevistas[0]?.AspiraSueldo }} {{ BdEntrevistas[0]?.TipoMoneda }}</p>
              </li>
              <li class="list-group-item d-flex justify-content-between align-items-center p-3">
                <p class="text-muted mb-1">Bonificación/Bono:</p>
                <p class="mb-0">{{ BdEntrevistas[0]?.BonifComision }}</p>
              </li>
              
            </ul>
          </div>
        </div>

      </div>
      <div class="col-lg-8">
        <div class="card mb-4">
          <div class="card-body">
            <div class="row">
                <p class="mb-4 justify-content-between"><span class="text-primary font-italic me-1">Gestion</span> Humana</p>
              <div class="col-sm-3">
                <p class="mb-0">Fecha Vacante:</p>
              </div>
              <div class="col-sm-9">
                <p class="text-muted mb-0">{{ FormatearFecha(BdEntrevistas[0]?.FechaVacante) }}</p>
              </div>
            </div>
            <hr>
            <div class="row">
              <div class="col-sm-3">
                <p class="mb-0">Fecha Entrevista:</p>
              </div>
              <div class="col-sm-9">
                <p class="text-muted mb-0">{{ FormatearFecha(BdEntrevistas[0]?.FechaEntrevista) }}</p>
              </div>
            </div>
            <hr>
            <div class="row">
              <div class="col-sm-3">
                <p class="mb-0">Hora Entrevista:</p>
              </div>
              <div class="col-sm-9">
                <p class="text-muted mb-0">{{BdEntrevistas[0]?.HoraEntrevista}}</p>
              </div>
            </div>
            <hr>
            <div class="row">
              <div class="col-sm-3">
                <p class="mb-0">Cargo:</p>
              </div>
              <div class="col-sm-9">
                <p class="text-muted mb-0">{{BdEntrevistas[0]?.NombreCargo}}</p>
              </div>
            </div>

            <hr>
            <div class="row">
              <div class="col-sm-3">
                <p class="mb-0">Botas Seguridad:</p>
              </div>
              <div class="col-sm-9">
                <p class="text-muted mb-0">{{BdEntrevistas[0]?.BotasSeguridad}}</p>
              </div>
            </div>

            <hr>
            <div class="row">
              <div class="col-sm-3">
                <p class="mb-0">Asistio:</p>
              </div>
              <div class="col-sm-9">
                <p class="text-muted mb-0">{{BdEntrevistas[0]?.Asistencia?.replace('S','Si')?.replace('N','No')}}</p>
              </div>
            </div>

            <hr>
            <div class="row">
              <div class="col-sm-3">
                <p class="mb-0">Resultado:</p>
              </div>
              <div class="col-sm-9">
                <p class="text-muted mb-0">{{BdEntrevistas[0]?.EstatusEntrevista}}</p>
              </div>
            </div>

            <hr>
            <div class="row">
              <div class="col-sm-3">
                <p class="mb-0">Observación Gestión Humana:</p>
              </div>
              <div class="col-sm-9">
                <p class="text-muted mb-0">{{BdEntrevistas[0]?.ObservFinal}}</p>
              </div>
            </div>

            <hr>
            <div class="row">
              <div class="col-sm-3">
                <p class="mb-0">Contratado:</p>
              </div>
              <div class="col-sm-9">
                <p class="text-muted mb-0">{{BdEntrevistas[0]?.Contratado?.replace('S','Si')?.replace('N','No')}}</p>
              </div>
            </div>

          </div>
        </div>
        <div class="row">
          <div class="col-md-6">
            <div class="card mb-4 mb-md-0">
              <div class="card-body">
                <p class="mb-4"><span class="text-primary font-italic me-1">Evaluación</span> Psícologica
                </p>

                <p class="mb-1" style="font-size: .77rem;">Fecha Evaluación</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">{{ BdEvaluacionesPsico.Id ? FormatearFecha(BdEvaluacionesPsico.Fecha): FormatearFecha(BdEntrevistas[0]?.FechaPsico) }}</p>
                </div>

                <p class="mb-1" style="font-size: .77rem;">¿Asistio a la Evaluación Psicológica?</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">{{ BdEvaluacionesPsico.Id ? BdEvaluacionesPsico.Asistio?.replace('S','Si')?.replace('N','No') : BdEntrevistas[0]?.EvalPsico?.replace('S','Si')?.replace('N','No') }}</p>
                </div>
                
               
                <p class="mb-1" style="font-size: .77rem;">¿Aprobo la Evaluación Psicológica?</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">
                  {{ BdEvaluacionesPsico.Id ? BdEvaluacionesPsico.Aprobo?.replace('S','Si')?.replace('N','No') : BdEntrevistas[0]?.AproboEvalPsico?.replace('S','Si')?.replace('N','No') }}
                </p>
                </div>


              
                <p class="mb-1" style="font-size: .77rem;">Observación</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">
                  {{ BdEvaluacionesPsico.Id ? BdEvaluacionesPsico.Observacion : BdEntrevistas[0]?.ObservPsico }}
                  </p>
                </div>

                <!-- ya no es necesario por el modulo de gestion de solicitudes -->
                <!-- <div v-if="userName == 'psicologia@tiendasdaka.com'" class="d-grid gap-2 d-md-flex justify-content-md-end">
                  <button type="button" @click = "respond" class="btn btn-primary btn-sm ">Evaluar</button>
                </div> -->




            </div>
            </div>
          </div>
          <div class="col-md-6">
            <div class="card mb-4 mb-md-0">
              <div class="card-body">
                <p class="mb-4"><span class="text-primary font-italic me-1">Evaluación</span> Técnica
                </p>

                <p class="mb-1" style="font-size: .77rem;">Fecha Evaluación</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">
                  {{ BdEvaluacionesTecnicas.Id ? FormatearFecha(BdEvaluacionesTecnicas.Fecha) : FormatearFecha(BdEntrevistas[0]?.FechaEvalTecnica)}}
                 
                </p>
                </div>

                <p class="mb-1" style="font-size: .77rem;">¿Asistio a la Evaluación Técnica?</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">
                  {{ BdEvaluacionesTecnicas.Id ? BdEvaluacionesTecnicas.Asistio?.replace('S','Si')?.replace('N','No') : BdEntrevistas[0]?.EvalTecnica?.replace('S','Si')?.replace('N','No')}}

                </p>
                </div>
                
               
                <p class="mb-1" style="font-size: .77rem;">¿Aprobo la Evaluación Técnica?</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">
                  {{ BdEvaluacionesTecnicas.Id ? BdEvaluacionesTecnicas.Aprobo?.replace('S','Si')?.replace('N','No') : BdEntrevistas[0]?.AproboEvalTecnica?.replace('S','Si')?.replace('N','No')}}
      
                </p>
                </div>


              
                <p class="mb-1" style="font-size: .77rem;">Observación</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">
                  {{ BdEvaluacionesTecnicas.Id ? BdEvaluacionesTecnicas.Observacion : BdEntrevistas[0]?.ObservTecnica }}  

                
                </p>
                </div>

              </div>
            </div>
          </div>
          
          <div class="col-md-6 p-2">
            <div class="card mb-4 mb-md-0">
              <div class="card-body">
                <p class="mb-4"><span class="text-primary font-italic me-1">Verificación</span> AP
                </p>

                <p class="mb-1" style="font-size: .77rem;">Fecha Revisión de Ap</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">{{ FormatearFecha(BdEntrevistas[0]?.FechaVerifAp) }}</p>
                </div>

                <p class="mb-1" style="font-size: .77rem;">¿Es Apto?</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">{{ BdEntrevistas[0]?.AptoAp?.replace('S','Si')?.replace('N','No') }}</p>
                </div>
                
   
                <p class="mb-1" style="font-size: .77rem;">Observación</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">{{ BdEntrevistas[0]?.ObservAp }}</p>
                </div>

              </div>
            </div>
          </div>


          <div class="col-md-6 p-2">
            <div class="card mb-4 mb-md-0">
              <div class="card-body">
                <p class="mb-4"><span class="text-primary font-italic me-1">Evaluación</span> Médica
                </p>

                <p class="mb-1" style="font-size: .77rem;">Fecha Evaluación Médica</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">
                  {{ BdEvaluacionesMedicas.Id ? FormatearFecha(BdEvaluacionesMedicas.Fecha) : FormatearFecha(BdEntrevistas[0]?.FechaEvalMedica)}}
                  
                </p>
                </div>

                <p class="mb-1" style="font-size: .77rem;">¿Asistio a la Evaluación Médica?</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">
                  {{ BdEvaluacionesMedicas.Id ? BdEvaluacionesMedicas.Asistio?.replace('S','Si')?.replace('N','No') : BdEntrevistas[0]?.EvalMedica?.replace('S','Si')?.replace('N','No')}}
                  
                </p>
                </div>

                <p class="mb-1" style="font-size: .77rem;">¿Aprobo la Evaluación Médica?</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">
                  {{ BdEvaluacionesMedicas.Id ? BdEvaluacionesMedicas.Aprobo?.replace('S','Si')?.replace('N','No') : BdEntrevistas[0]?.AproboEvalMedica?.replace('S','Si')?.replace('N','No')}}
                  
                </p>
                </div>
                
   
                <p class="mb-1" style="font-size: .77rem;">Observación</p>
                <div class="col-sm-9">
                <p class="mb-1"  style="font-size: .77rem;">
                  {{ BdEvaluacionesMedicas.Id ? BdEvaluacionesMedicas.Observacion : BdEntrevistas[0]?.ObservMedica }}
                </p>
                </div>
                <!-- ya no es necesario por el modulo de gestion de solicitudes -->
                <!-- <div v-if="userName == 'medica@tiendasdaka.com'" class="d-grid gap-2 d-md-flex justify-content-md-end">
                  <button type="button" class="btn btn-primary btn-sm ">Evaluar</button>
                </div> -->

              </div>
            </div>
          </div>

        </div>
      </div>
      
      <div v-if="BdEntrevistas[0]?.Estatus == 3 && !users.includes(userName)" class="d-grid gap-2 mt-2">
          <button class="btn btn-primary" @click="DetalleReg()" type="button"><i class="bi bi-pencil"></i> [ Modificar Entrevista ]</button>
      </div>

      &nbsp;
      <div v-if="BdEntrevistas[0]?.Estatus !== 3 && !users.includes(userName)" class="d-grid gap-2 mt-2">
      <button class="btn btn-danger" @click="deleteReg()" type="button"><i class="bi bi-x-circle-fill"></i> Eliminar Entrevista</button>
      </div>
    </div>
  </div>
 
</section>





</template>

<style scoped>

.print-btn {
  width: 100px;
  height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: white;
  border: 1px solid rgb(213, 213, 213);
  border-radius: 10px;
  gap: 10px;
  font-size: 16px;
  cursor: pointer;
  overflow: hidden;
  font-weight: 500;
  box-shadow: 0px 10px 10px rgba(0, 0, 0, 0.065);
  transition: all 0.3s;
}
.printer-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 100%;
}
.printer-container {
  height: 50%;
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.printer-container svg {
  width: 100%;
  height: auto;
  transform: translateY(4px);
}
.printer-page-wrapper {
  width: 100%;
  height: 50%;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}
.printer-page {
  width: 70%;
  height: 10px;
  border: 1px solid black;
  background-color: white;
  transform: translateY(0px);
  transition: all 0.3s;
  transform-origin: top;
}
.print-btn:hover .printer-page {
  height: 16px;
  background-color: rgb(239, 239, 239);
}
.print-btn:hover {
  background-color: rgb(239, 239, 239);
}


.imgresponsive {
    width:auto;
    height: 200px; /* ajusta la altura según tus necesidades */
    overflow: hidden;
  }
  
  .imgresponsive img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
  }
</style>