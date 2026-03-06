<script setup>
import { ref, onMounted, defineProps } from 'vue';
import Swal from "sweetalert2"
import {useRoute,useRouter} from 'vue-router'
import "@vuepic/vue-datepicker/dist/main.css";
import Service from "../services/Evaluaciones"
import ObtenerFecha from '../composables/obtenerFecha'
import ServiceEntrevistas from "../services/Entrevistas"
import GestorSolicitudes from '../services/GestorSolicitudes'
import Notificaciones from '../services/NotificacionesService'
import { useBroadcastChannel } from '../composables/useBroadcastChannel';

const { sendMessage } = useBroadcastChannel('gestor_solicitudes');

const service = new Service()

const serviceNotificaciones = new Notificaciones()

const serviceEntrevistas = new ServiceEntrevistas()

const BdEntrevistas   = serviceEntrevistas.getFuentesData()

const solicitudesService = new GestorSolicitudes()
const BdSolicitudes   = solicitudesService.getFuentesData()

const props = defineProps({
    IdEvaluacion: {

         },
    IdEntrevista: {

    },

    NumSolicitud:{

    },
})


const evaluaciones =  ref([])
const encabezado = ref('')
const objUser =  $cookies.get('auth')
const userName = objUser.user
const FindEntrevista = ref([])

const route = useRoute()
const router = useRouter()

onMounted ( async () => {

await service.fetchAll()
//await serviceEntrevistas.fetchAll()
await serviceEntrevistas.fetchADetalleEntrevista(props?.IdEntrevista)

if(props.NumSolicitud) await solicitudesService.allUnique(props.NumSolicitud)

if(props?.IdEvaluacion == 1 ) encabezado.value = 'Psicologicas'
if(props?.IdEvaluacion == 2 ) encabezado.value = 'Medica'
if(props?.IdEvaluacion == 3 ) encabezado.value = 'Tecnica'


FindEntrevista.value = BdEntrevistas.value.filter(data => data.IdEntrevista == props?.IdEntrevista)
})

function limpiarDatos(){
evaluaciones =  ref([])
encabezado = ref('')
FindEntrevista = ref([])

}

function RefreshData(){

setTimeout(() => {
  window.location.reload()
}, "1000");
}


function addEvaluacion(){

evaluaciones.value.push({
        fecha: null,
        asistio: null,
        aprobo: null,
        observacion: null
      })
    }


async function addData(event){

    const inputProducts = event.target.getElementsByTagName('input');

    let obj = 0


    //AQUI CERRAMOS LA SOLICITUD GENERADA 

    if(props.NumSolicitud){

        const data = {
        Id:props.NumSolicitud,
        Estatus:5, //estatus del sistema que pertenece a CERRADO tabla statusSystem
        UsrAct:userName,
        FecAct:ObtenerFecha()
        }

    //NOTIFICAMOS EL CIERRE 
        const formDataNotificacion = {
              EmailUser:BdSolicitudes.value[0]?.Emisor,
              Fecha:ObtenerFecha(),
              Mensaje:`Solicitud Nro ${props.NumSolicitud}`,
              DetalleMensaje:`Ha sido respondida y cerrada por ${BdSolicitudes.value[0].Receptor}`,
              Estatus:'LN',
              IdNum: props.NumSolicitud,
              UsrCrea:userName,
              FecCrea:ObtenerFecha()

        }

        //Actualizamos el estatus
       await solicitudesService.updateEstatus(data)

      // Aqui generamos la Notificacion de Cierre
      await serviceNotificaciones.add(formDataNotificacion)

    }

    for (const evaluaciones of inputProducts ){

        const fecha = document.getElementById(`fecha${obj}`).value
        const asistio = document.getElementById(`asistio${obj}`).value
        const aprobo = document.getElementById(`aprobo${obj}`).value
        const observacion = document.getElementById(`observacion${obj}`).value

        const formData = {
            IdEvaluacion:props?.IdEvaluacion,
            IdEntrevista:props?.IdEntrevista,
            Fecha:fecha,
            Asistio:asistio,
            Aprobo:aprobo,
            Observacion:observacion,
            UsrCrea:userName,
            FecCrea:ObtenerFecha()
        }




   if(fecha && asistio){

          if((FindEntrevista.value[0].FechaPsico = '' || FindEntrevista.value[0].FechaPsico == null && props?.IdEvaluacion === 1) || (FindEntrevista.value[0].FechaEvalMedica = '' || FindEntrevista.value[0].FechaEvalMedica == null && props?.IdEvaluacion === 2)){

              //Aqui Actualizamos en el Backend
               await serviceEntrevistas.fetchPostUpdateEvaluaciones(formData) //Tabla Entrevistas

          }else{  

              //Aqui Actualizamos en el Backend
               await service.fetchPost(formData) //Tabla Evaluaciones
          }


          


          const swalWithBootstrapButtons = Swal.mixin({
                      customClass: {
                      confirmButton: 'btn btn-success',
                      cancelButton: 'btn btn-danger'
                      },
                      buttonsStyling: false
                      })

                
                      swalWithBootstrapButtons.fire({
                        title: 'Nuevas Evaluaciones!',
                      text: `La(s) Evaluaciones han sido Guardada`,
                      icon: 'success',
                      showCancelButton: false,
                      confirmButtonText: 'OK',
                      reverseButtons: true
                      }).then( async (result) => {
                     if (result.isConfirmed) {
                      sendMessage(props.NumSolicitud)
                      await solicitudesService.deleteTempSolicitudes(props.NumSolicitud)
                      //router.push({ name: 'bandejasolicitudes', params:{} });
                      window.close();
                      }

                  })             

    }
    
        obj++
    }
}

</script>

<template>

        <div class="card m-4">
          <div class="card-header p-3">
            <h5 class="mb-0"><i class="fas fa-tasks me-2"></i>Evaluaciones {{ encabezado }} </h5>
          </div>
          <!-- <div class="card-body" data-bs-perfect-scrollbar="true" style="position: relative; height: 400px"> -->
    
    
     
    
            <form id="msform" v-on:submit.prevent="addData">
        <div class="card-body">
            <table class="table mb-0">
              <thead>
                <tr>
                  <th scope="col">Fecha</th>
                  <th scope="col">¿Asistio?</th>
                  <th scope="col">¿Aprobo?</th>
                  <th scope="col">Observación</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="evaluacion,index in evaluaciones" class="fw-normal" :key="index">
                  <th>
                    <input type="date" :id="'fecha' + index" :name="'fecha' + index"  class="form-control" pattern="-d{2}--d{2}--d{4}"/>
                  </th>

                  <td class="fw-normal">
                    <select
                      class="form-select"
                      :id="'asistio' + index"
                      :name="'asistio' + index"
                      ref="MyRefevalpsico"
                      aria-label="Floating label select example"
                    >
                    <option value = ''>Seleccione una opción</option>
                      <option value="S">Si</option>
                      <option value="N">No</option>
                    </select>
                  </td>
                  <td class="fw-normal">
                    <select
                      class="form-select"
                      :id="'aprobo' + index"
                      :name="'aprobo' + index"
                      aria-label="Floating label select example"
                    >
                    <option value = ''>Seleccione una opción</option>
                      <option value="S">Si</option>
                      <option value="N">No</option>
                    </select>
                  </td>
                  <td class="fw-normal">
                    <textarea
                          class="form-control"
                          :id="'observacion' + index"
                          :name="'observacion' + index"
                          placeholder="Observacion"
                          id="observacion"
                        ></textarea>
                  </td>
                </tr>
                
              </tbody>
            </table>
        

          </div>
          <div class="card-footer text-end">
            <button class="me-2 btn btn-link" type="submit" id="sendMessageBroadcastChannel">Guardar Evaluación</button>
            <button class="btn btn-primary" type="button" @click="addEvaluacion">Agregar Evaluación</button>
          </div>
        </form>
        </div>

</template>


<style scoped>

</style>