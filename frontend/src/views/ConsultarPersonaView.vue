<script setup>
import { ref, onMounted } from 'vue';
import Swal from "sweetalert2"
import FormatearFecha from '../composables/formatearFecha'
import ConsultarPersona from "../services/ConsultarPersona"
import ServiceCandidatos from "../services/Candidatos"
import Entorno from '../composables/entorno'
import Spinner from '../components/Spinner.vue'
import quitarPuntos from '../composables/quitarPuntos'
import  ErrorConnectios from '../composables/errorsConnection'

const { RUTA_UPLOAD } = Entorno(); 

const ConsultaPersona = new ConsultarPersona()


const serviceCandidatos = new ServiceCandidatos()
const bdCandidatos   = serviceCandidatos.getFuentesData()


const UrlDefault = ref(RUTA_UPLOAD)


const cedula = ref('')
const modalButton = ref() 
let bdPersona = ref()
const IsSearch = ref(true)
const IsCandidato = ref(false)
let loading = ref(false)

onMounted( () => {

  if(!navigator.onLine) {

  const { messageError } = ErrorConnectios(600,null)

  }
  ButtonModal()

})


function ButtonModal(){
  //IsCandidato.value = false
  
const event = new MouseEvent('click', {
  view: window,
  bubbles: true,
  cancelable: true
})

modalButton.value.dispatchEvent(event)
}

async function SearchPersona(){
    
  IsCandidato.value = false 

    if(cedula.value) {
        loading.value = true
        cedula.value = quitarPuntos(cedula.value);
        await serviceCandidatos.selected(cedula.value) 

        //aqui busco por el candidato a traves de la cedula
        const findCandidato = [...bdCandidatos.value]

        findCandidato.length === 1 ? IsCandidato.value = true :  IsCandidato.value = false 

        await ConsultaPersona.ConsultarPersona(cedula.value)
        bdPersona.value  = ConsultaPersona.getFuentesData()
        let foundData = ConsultaPersona.getFuentesData()
        IsSearch.value = false
        loading.value = false
        ButtonModal()
        cedula.value = ''
        if (foundData.value.length < 1){

            return Swal.fire({
                icon: 'error',
                title: '¡ATENCIÓN!',
                text: `No se encontraron registros en la Bases de Datos de SPI(INFOCENT)`,
                })

        }
    } else { 

        return Swal.fire({
            icon: "error",
            title: "Error!",
            text: "Debe introducir la cédula del candidato",
            showConfirmButton: true,
            });
    
}

    
}
</script>


<template>

<div class="card-header d-flex justify-content-between align-items-center p-3">
            <h5 class="mb-0"> <i class="bi bi-person-bounding-box"></i> Consultar Expedientes de Personas</h5>
            <button type="button" class="btn btn-primary btn-sm" @click="ButtonModal" data-mdb-ripple-color="dark"><i class="bi bi-search"></i> Volver a Consultar</button>
</div>




<section class="vh-100" style="background-color: #f4f5f7;" :hidden="IsSearch">

  <div class="container py- h-100">
    <div class="row d-flex justify-content-center align-items-center h-100">
      <div class="col col-lg-6 mb-4 mb-lg-0">

        <div v-if="IsCandidato" class="alert alert-danger alert-dismissible fade show mt-2" bg-danger role="alert">
            <strong><i class="bi bi-exclamation-diamond-fill"></i></strong> Esta persona se encuentra registrada como candidato. puede consultar en registrar candidatos por el numero de cédula
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>

        <div class="card mb-3" style="border-radius: .5rem;">

            <div v-if="!bdPersona?.value[0]?.FECHA_RETIRO && bdPersona?.value[0]?.CEDULA" class="alert alert-success text-center bg-success text-white" role="alert">
                 Trabajador Activo en Nómina
            </div>

            <div v-if="bdPersona?.value[0]?.FECHA_RETIRO && bdPersona?.value[0]?.CEDULA" class="alert mt-2 alert-danger text-center bg-danger text-white" role="alert">
                        Trabajador Egresado
            </div>
          <div class="row g-0">
            <div class="col-md-4 gradient-custom text-center"
              style="border-top-left-radius: .5rem; border-bottom-left-radius: .5rem;">

            <div v-if="bdCandidatos[0]?.UrlFoto" class="imgresponsive"> 
            <img :src="UrlDefault+bdCandidatos[0]?.UrlFoto" alt="foto"
              class="img-fluid" style="width: 150px;">
          
            </div>

            <div v-else> 
            <img src="../assets/img/Profile-Candidato.png" alt="foto" class="img-fluid" style="width: 150px;">
            </div>



              <p class="text-black">{{ parseInt(bdPersona?.value[0]?.CEDULA).toLocaleString("es-VE") }}</p>
              <h5>{{ bdPersona?.value[0]?.PRIMER_NOMBRE }}</h5>
              <h5>{{ bdPersona?.value[0]?.PRIMER_APELLIDO }}</h5>
              <i class="far fa-edit mb-5"></i>
            </div>
            <div class="col-md-8">
              <div class="card-body p-4">
                <h6 class="text-white bgfondo">Información del ultimo Expediente</h6>
                <hr class="mt-0 mb-4">
                <div class="row pt-1">
                  <div class="col-6 mb-3">
                    <h6>Fecha Ingreso</h6>
                    <p class="text-muted">{{ FormatearFecha(bdPersona?.value[0]?.FECHA_INGRESO) }}</p>
                  </div>
                  <div class="col-6 mb-3">
                    <h6>Fecha de Egreso</h6>
                    <p class="text-muted">{{ FormatearFecha(bdPersona?.value[0]?.FECHA_RETIRO) }}</p>
                  </div>
                  <div v-if="bdPersona?.value[0]?.FECHA_RETIRO" class="col-6 mb-3">
                    <h6>Motivo del Egreso</h6>
                    <p class="text-muted">{{ bdPersona?.value[0]?.MOT_FINIQUITO }}</p>
                  </div>
                </div>


                <h6 class="text-white bgfondo">Ultimo Desempeño Laboral</h6>
                <hr class="mt-0 mb-4">
                <div class="row pt-1">
                  <div class="col-6 mb-3">
                    <h6>Departamento</h6>
                    <p class="text-muted">{{ bdPersona?.value[0]?.NOMBRE_DPTO }}</p>
                  </div>
                  <div class="col-6 mb-3">
                    <h6>Nombre del Cargo</h6>
                    <p class="text-muted">{{ bdPersona?.value[0]?.NOM_CARGO }}</p>
                  </div>
                </div>

                <h6 class="text-white bgfondo">Lugar de Trabajo</h6>
                <hr class="mt-0 mb-4">

                <div class="row pt-1">
                  <div class="col-6 mb-3">
                    <h6>Empresa</h6>
                    <p class="text-muted">{{ bdPersona?.value[0]?.NOMBRE_ABREV }}</p>
                  </div>

                  <div class="col-6 mb-3">
                    <h6>Nómina</h6>
                    <p class="text-muted">{{ bdPersona?.value[0]?.DESC_NOMINA }}</p>
                  </div>
                  <div class="col-6 mb-3">
                    <h6>SUCURSAL</h6>
                    <p class="text-muted">{{ bdPersona?.value[0]?.SUCURSAL }}</p>
                  </div>
                </div>
                
              </div>
            </div>
          </div>
        </div>
       
      </div>
    </div>

  </div>

</section>



<!-- Button trigger modal -->
<button type="button" class="btn btn-primary" hidden="true" ref="modalButton" data-bs-toggle="modal" data-bs-target="#staticBackdrop5">
</button>

<!-- Modal -->
<div class="modal top fade" id="staticBackdrop5" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true" data-bs-backdrop="true" data-bs-keyboard="true">
    <div class="modal-dialog modal-dialog-centered text-center d-flex justify-content-center">
        <div class="modal-content w-75">
            <div class="modal-body p-4">
                <img src="../assets/img/Profile-Candidato.png" alt="avatar" class="rounded-circle position-absolute top-0 start-50 translate-middle h-50" />

                    <div>
                        <h5 class="pt-5 my-3">Introduzca cédula de la Persona</h5>

                        <div v-if="loading"> <Spinner /></div>

                        <!-- cedula input -->
                        <div v-if="!loading" class="form-outline mb-4">
                            <input type="text" id="cedula" v-model="cedula" class="form-control" />
                        </div>

                        <!-- Submit button 
                        <button  @click="SearchPersona" class="btn btn-primary">  <i class="fa fa-search"></i>  Buscar Expedientes</button>
                        -->
                        <div v-if="!loading" class="modal-footer">
                        <button type="button" @click="SearchPersona" class="btn btn-primary"> <i class="fa fa-search"></i> Buscar Expedientes</button>
                        <button type="button" class="btn btn-clear" data-bs-dismiss="modal">Salir</button>
                        </div>
                    
                    
                      </div>
                
            </div>
        </div>
    </div>
</div>
<!-- Modal -->

</template>



<style scoped>

.bgfondo{


    background-color: #004390;
}


</style>