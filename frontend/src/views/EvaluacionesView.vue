<script setup> 
import { ref, onMounted, onUnmounted } from 'vue'
import {useRoute, useRouter} from 'vue-router'
import ServiceCandidatos from "../services/Candidatos"
import GestorSolicitudes from '../services/GestorSolicitudes'
import Service from "../services/Entrevistas"
import Spinner from '../components/Spinner.vue'
import Swal from "sweetalert2"
import Evaluaciones from "../components/Evaluaciones.vue"
import ListadoEvaluaciones from "../components/ListadoEvaluaciones.vue"
import Entorno from '../composables/entorno'
import AuthService from "../services/AuthServices"
import quitarPuntos from '../composables/quitarPuntos'

//PARAMETRO OPCIONAL PARA QUE EL USER NO REESCRIBA LA CEDULA EN CADA PANTALLA
const route = useRoute()
const router = useRouter()

const param = ref()
const paramSolicitud = ref()

let loading = ref(true)

param.value = route.params?.param

paramSolicitud.value = route.params?.idsolicitud

const { RUTA_UPLOAD } = Entorno();

const service = new Service()

const bdEntrevistas   = service.getFuentesData()

const serviceCandidatos = new ServiceCandidatos()
const bdCandidatos   = serviceCandidatos.getFuentesData() 

const Authservice = new AuthService()
const bdAuth   = Authservice.getFuentesData() 

const serviceGestorSolicitudes = new GestorSolicitudes()

const cedula = ref(param.value)
const modalButton = ref() 
let dataCandidato = ref([])
const bdEntrevCandidato = ref([])

const isCandidato = ref(false)

const myInput = ref(null)

const urlDefault = ref(RUTA_UPLOAD)

let isFilterPorSede = ref()
let isFilterPorSucursal = ref()

///LOGIN USER///
const objUser =  $cookies.get('auth')
const userName = objUser.user
const token = objUser.token

const tipEvaluacion = userName == 'medica@tiendasdaka.com' ? 2 : 1

onMounted ( async () => {
//await service.fetchAll()
//await serviceCandidatos.fetchAll()
isFilterPorSede = bdAuth.value[0]?.Sede
isFilterPorSucursal = bdAuth.value[0]?.Sucursal
loading.value = false

})

onMounted( () => {

  //aqui hacemos el registro de TempSolicitudes
  if(paramSolicitud.value > 0) serviceGestorSolicitudes.addTempSolicitudes(paramSolicitud.value, userName)
 
  buttonModal()


})

onUnmounted ( () => {

    //aqui eliminamos el registro de TempSolicitudes
    if(paramSolicitud.value > 0) serviceGestorSolicitudes.deleteTempSolicitudes(paramSolicitud.value)

})

const focusInput = () => {
        myInput.value?.focus();
      };


function buttonModal(){ 

const event = new MouseEvent('click', {
  view: window,
  bubbles: true,
  cancelable: true
})

modalButton.value.dispatchEvent(event)
}

async function searchCandidatos(){  

if(cedula.value) {

    cedula.value = quitarPuntos(cedula.value);

    const whereCandidato = {
      Cedula:cedula.value
    }
    await serviceCandidatos.unique({ params: whereCandidato, token: token})  //aqui busco por el candidato a traves de la cedula
    const findCandidato = bdCandidatos.value.filter(data => data.Cedula == cedula.value) 
    if (findCandidato.length < 1){

        return Swal.fire({
            icon: 'error',
            title: '¡ATENCIÓN!',
            text: `El candidato con la cédula Nro:${cedula.value} No se encuentra registrado`,
            })
    }

    const where = {
      IdCandidato:findCandidato[0].Id
    }
    //si el candidato existe busco la entrevista
    await service.unique({ params: where, token: token}) 
    //await service.selected(FindCandidato[0].Id)
   
    const findEntrevista = bdEntrevistas.value.filter(data => data.IdCandidato == findCandidato[0].Id && data.Estatus === 2 && (isFilterPorSucursal ? data.IdSucursal == isFilterPorSucursal : true) && (isFilterPorSede ? data.IdSede == isFilterPorSede : true));
   
    if (findEntrevista.length < 1){ 
        cedula.value = ''
        focusInput()
    return Swal.fire({
        icon: 'error',
        title: '¡ATENCIÓN!',
        text: `El candidato con la cédula Nro:${findCandidato[0].Cedula} No tiene entrevistas En Proceso`,
        })
    }

    dataCandidato.value = [...findCandidato]
    bdEntrevCandidato.value = [...findEntrevista]
    isCandidato.value = true

    buttonModal()


}
}

function back(){

paramSolicitud.value > 0 ? goOut() : router.go(-1)
//router.go(-1)

}


function goOut(){

 router.push({ name: 'bandejasolicitudes', params:{} });
}



window.addEventListener('unload', function (e) { //Ejecuta cuando cierra el navegador
 
   if(paramSolicitud.value > 0) serviceGestorSolicitudes.deleteTempSolicitudes(paramSolicitud.value)

});


</script>


<template>

<div class="row">
      <div class="col">
        <nav aria-label="breadcrumb" class="bg-light rounded-3 p-3 mb-4">
        
            <button type="button" @click="back" class="btn btn-outline-primary ms-1">Volver</button>  
           
        </nav>
      </div>
    </div>


<div v-if="isCandidato" class="container py-5 h-100">

     <!-- CUADRO DE FOTO -->
  <div class="row g-3" style="justify-content: center;">
        <div class="col-lg-4">
            <div class="card mb-4">
                    <div class="card-body text-center">
                          <div v-if="dataCandidato[0]?.UrlFoto">
                            <img :src= urlDefault+dataCandidato[0]?.UrlFoto alt="foto"  class="img-fluid foto"> 
                          </div>

                          <div v-else >
                            <img src="../assets/img/Profile-Candidato.png"  alt="foto" class="rounded-circle img-fluid">
                          </div> 

                          <h4 class="mb-2">{{ dataCandidato[0]?.Nombre }} {{ dataCandidato[0]?.Apellido }}</h4>
                    </div>
            </div>
        </div>
  </div> <!-- FIN CUADRO DE FOTO -->
  </div>


<div v-if="isCandidato && paramSolicitud > 0" > 
<!-- <div v-if="isCandidato">  -->
<Evaluaciones 
  :IdEvaluacion = tipEvaluacion
  :IdEntrevista = bdEntrevCandidato[0]?.Id
  :NumSolicitud = paramSolicitud
  />
</div>

<div v-if="isCandidato">
<ListadoEvaluaciones
:IdEvaluacion = tipEvaluacion
:IdEntrevista = bdEntrevCandidato[0]?.Id
/>
</div>
<!-- Button trigger modal -->
<button type="button" class="btn btn-primary" hidden="true" ref="modalButton" data-bs-toggle="modal" data-bs-target="#staticBackdrop5">
 
</button>

<!-- Modal -->
<div class="modal fade" id="staticBackdrop5" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
  <div class="modal-dialog modal-dialog-centered text-center d-flex justify-content-center">
        <div class="modal-content w-75">
            <div class="modal-body p-4">
                <img src="../assets/img/Profile-Candidato.png" alt="avatar" class="rounded-circle position-absolute top-0 start-50 translate-middle h-50" />

                    <div>
                        <h5 class="pt-5 my-3">Introduzca cédula del Candidato</h5>

                        <div v-if="loading"> <Spinner /></div>
                        <!-- cedula input -->
                        <div v-if="!loading" class="form-outline mb-4">
                            <input type="text" id="cedula" ref="myInput" v-model="cedula" class="form-control" />
                        </div>

                        <!-- Submit button 
                        <button  @click="searchCandidatos" class="btn btn-primary">  <i class="fa fa-search"></i> Buscar Candidato</button>
                        -->
                        <div v-if="!loading" class="modal-footer">
                        <button type="button" @click="searchCandidatos" class="btn btn-primary"> <i class="fa fa-search"></i> Buscar Candidato</button>
                        <button type="button" class="btn btn-clear" data-bs-dismiss="modal" @click="goOut">Salir</button>
                        </div>
                    
                      </div>
                
            </div>
        </div>
    </div>
</div>
<!-- Modal -->
</template>



<style scoped>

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

  #foto {
    position: relative;
    top: 0;
    left: 0;
    right: 0;
 
  }
</style>