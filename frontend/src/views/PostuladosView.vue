<script setup>
import { ref, onMounted } from 'vue';
import Swal from "sweetalert2"
import "@vuepic/vue-datepicker/dist/main.css";
import Service from "../services/Postulados"
import ObtenerFecha from '../composables/obtenerFecha'
import {useRoute,useRouter} from 'vue-router'
import ServiceFuentes from "../services/FuentesReclutamientoServices"

const service = new Service()

const BdPostulados   = service.getFuentesData()


const serviceFuentes = new ServiceFuentes()
const BdFuentes   = serviceFuentes.getFuentesData()


//PARAMETROS 
const route = useRoute()
const router = useRouter()

const IdContactado = ref()
IdContactado.value = route.params?.id

//IdContactado.value = 1

const postulaciones =  ref([])
const encabezado = ref('')
const objUser =  $cookies.get('auth')
const userName = objUser.user
const token = objUser.token


const Bd = ref([])

onMounted ( async () => {
  
await service.fetchAll()
await serviceFuentes.fetchAll(token)
Bd.value = BdPostulados.value.filter(data => data.IdContactado == IdContactado.value)

})



function addEvaluacion(){

    postulaciones.value.push({})
    
      
}


function addData(event){

    const inputPostulados = event.target.getElementsByTagName('input');

    let obj = 0

    for (const postulaciones of inputPostulados ){

        const fuente = document.getElementById(`fuente${obj}`).value
        const cantidad = document.getElementById(`cantidad${obj}`).value

            console.log('la cantidad es ', cantidad)
        const formData = {
            IdContactado:IdContactado.value,
            IdFuente:fuente,
            Cantidad:cantidad,
            UsrCrea:userName,
            FecCrea:ObtenerFecha()
        }

        

   if( fuente && cantidad !=''){

            Bd.value.push(formData)
              //Aqui Actualizamos en el Backend
              service.add(formData) //Tabla Postulaciones

          const swalWithBootstrapButtons = Swal.mixin({
                      customClass: {
                      confirmButton: 'btn btn-success',
                      cancelButton: 'btn btn-danger'
                      },
                      buttonsStyling: false
                      })
                      swalWithBootstrapButtons.fire(
                        'Nuevas Postulaciones!',
                        'La(s) Postulaciones han sido Guardada',
                        'success'
                      )   
                                        
    }
    
        obj++
    }
    postulaciones.value = []
}


function deletePostulacion(id){

  Bd.value = Bd.value.filter(data => data.Id != id);
  
  service.delete(id)

  const swalWithBootstrapButtons = Swal.mixin({
                      customClass: {
                      confirmButton: 'btn btn-success',
                      cancelButton: 'btn btn-danger'
                      },
                      buttonsStyling: false
                      })
                      swalWithBootstrapButtons.fire(
                        'Eliminando Postulación!',
                        'La Postulación ha sido Eliminada',
                        'success'
                      )   

   
}

function nameFuenteReclutamiento(id){
    const found = BdFuentes.value.filter(data => data.Id == id)
    return found[0]?.Nombre
}

function back(){

router.go(-1)

}
</script>



<template>

<div class="d-grid gap-2 d-md-flex justify-content-md-end">
    <button type="button" @click="back()" class="btn btn-primary "><i class="bi bi-backspace"></i> Volver Atras</button>
</div>


<div class="row justify-content-center align-items-center h-100">
  <div class="col-md-8 mb-4 ">
        <div class="card mb-4">
            <div class="card-header py-3">
                <h5 class="mb-0">Formulario</h5>
            </div>
                <div>
                    <form id="msform" v-on:submit.prevent="addData">
                        
                        <div  class="card-body">
                            <table class="table">
                                    <thead>
                                            <tr>
                                                <th scope="col">Fuente de Reclutamiento</th>
                                                <th scope="col">Cantidad de Postulados</th>
                                            </tr>
                                    </thead>

                                <tbody>

                                            <tr v-for="postulacion,index in postulaciones" class="fw-normal" :key="index">

                                                <th>

                                                    <div class="mb-3">
                                                        <select class="form-select" :id="'fuente' + index" :name="'fuente' + index">
                                                        <option v-for="fuentes in BdFuentes" :key="fuentes.Id" :value="fuentes.Id">{{ fuentes.Nombre }}</option>
                                                        </select>
                                                    </div>
                                                </th>

                                                <th>
                                        
                                                        <div class="mb-3">
                                                            
                                                            <input type="number" :id="'cantidad' + index"  :name="'cantidad'" class="form-control " placeholder="Cantidad" />
                                                
                                                        </div>
                                                </th>

                                            </tr>

                                    </tbody>
                            </table>
                        

                        </div>
                        <button class="btn btn-primary btn-lg" type="button" @click="addEvaluacion"><i class="bi bi-save"></i>Agregar </button>
                            
                                <button class="btn btn-success btn-lg" type="submit" ><i class="bi bi-plus-square"></i> Guardar </button>

                            
                    </form>
                </div>
            </div>
        </div>
    </div>


                <div class="card m-4">
                        <div class="card-header p-3">
                            <h5 class="mb-0"><i class="fas fa-tasks me-2"></i>Postulados</h5>
                        </div>
                    <table class="table">
                        <thead>
                        <tr>
                            <th scope="col">Codigo</th>
                            <th scope="col">Fuente de Reclutamiento</th>
                            <th scope="col">Cantidad de Postulados</th>
                            <th scope="col"></th>
                        </tr>
                        </thead>
                        <tbody>
                        <tr v-for="obj ,index in Bd" class="fw-normal" :key="index">
                            <td>{{ obj.IdFuente }}</td>
                            <td>{{ nameFuenteReclutamiento(obj.IdFuente) }}</td>
                            <td>{{ obj.Cantidad }}</td>
                            <td><i class="bi bi-trash-fill" style="cursor: pointer;" @click="deletePostulacion(obj.Id)"></i></td>
                        </tr>
                        </tbody>
                    </table>
                </div>

</template>


<style scoped>

</style>