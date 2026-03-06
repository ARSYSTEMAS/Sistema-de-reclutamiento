<script setup>
import { ref, onMounted, watch } from 'vue'
import Swal from "sweetalert2"
import VueDatePicker from "@vuepic/vue-datepicker"
import ButtonUpdate from "../components/ButtonsUpdateData.vue"
import ButtonDelete from "../components/ButtonsDeleteData.vue"
import "@vuepic/vue-datepicker/dist/main.css"
import ServiceCandidatos from "../services/Candidatos"
import ServiceCargos from "../services/Cargos"
import ServiceSucursales from "../services/Sucursales"
import ServiceRegiones from "../services/Regiones"
import ServiceSedes from "../services/Sede"
import ServiceFuentes from "../services/FuentesReclutamientoServices"
import ServicePersonalGh from "../services/PersonalGh"
import ObtenerFecha from '../composables/obtenerFecha'
import initializeDataTable from '../composables/myTable';
import AuthService from "../services/AuthServices"
import Select2 from '../composables/select2'
import FormatearFecha from '../composables/formatearFecha'
import Spinner from '../components/Spinner.vue'
import quitarPuntos from '../composables/quitarPuntos'
import  ErrorConnectios from '../composables/errorsConnection'
import Service from "../services/Entrevistas"

const service = new Service()

const Bd   = service.getFuentesData()
const columns = service.getFuentesColumn()

const serviceEntrevistas = new Service()
const BdEntrevistas   = serviceEntrevistas.getFuentesData()

const serviceCargos = new ServiceCargos()
const BdCargoVacante   = serviceCargos.getFuentesData()

const serviceSucursales = new ServiceSucursales()
const BdSucursales   = serviceSucursales.getFuentesData()

const serviceRegiones = new ServiceRegiones()
const BdRegiones   = serviceRegiones.getFuentesData()

const serviceSedes = new ServiceSedes()
const BdSedes   = serviceSedes.getFuentesData()

const serviceFuentes = new ServiceFuentes()
const BdFuentes   = serviceFuentes.getFuentesData()

const servicePersonalGh = new ServicePersonalGh()
const BdPersonalGh   = servicePersonalGh.getFuentesData()


const serviceCandidatos = new ServiceCandidatos()
const BdCandidatos   = serviceCandidatos.getFuentesData()

const Authservice = new AuthService()
const BdAuth   = Authservice.getFuentesData()


const operation = ref('Registrar')
const operationReset = ref('Limpiar')

const myInput = ref(null) 
const modalButton = ref() 

const cedula = ref()
const fechaentrevista = ref()
const fechavacante = ref()
const cargoVacante = ref('')
const sucursal = ref('')
const region = ref('')
const sede = ref('')
const fuente = ref('')
const referido = ref('')
const personalgh = ref('')
const horaEntrevista = ref();

const UrlDefault = ref(process.env.VUE_APP_URL_PUBLIC)


const nombreCandidato = ref('')
let dataCandidato = ref([])
let loading = ref(true)

const IsCandidato = ref(true)
const IsReferido = ref(true)
const IsRegister = ref(true)
const isFoto = ref(false)

const BdEdit = ref(null)  //identifica el reg a actualizar

///LOGIN USER///
const objUser =  $cookies.get('auth')
const userName = objUser.user
const token = objUser.token

let changeData = ref(0)


onMounted( () => {

ButtonModal()



})
onMounted ( async () => {

  if(!navigator.onLine) {

    const { messageError } = ErrorConnectios(600,null)
        
    }


  try {
      await Authservice.GetDataUser(userName) 
      await serviceCargos.fetchAll(token)
      await serviceSucursales.fetchAll(BdAuth.value[0]?.Sucursal,token)
      await serviceRegiones.fetchAll(token)
      await serviceSedes.fetchAll(BdAuth.value[0]?.Sede,token)
      await serviceFuentes.fetchAll(token)
      await servicePersonalGh.fetchAll(token)

      await service.fetchFilterProgram(BdAuth.value[0]?.Sucursal,BdAuth.value[0]?.Sede)
} catch (error) {
            
      console.error('error', error);
}

loading.value = false
initializeDataTable()

//BdPersonalGh.value = BdPersonalGh.value.filter(data => data.Estatus === 'Activa')

})


watch(changeData, async (changeData, changeOld) => {
    loading.value = true
    try {
      await service.fetchFilterProgram(BdAuth.value[0]?.Sucursal,BdAuth.value[0]?.Sede)
      loading.value = false
    } catch (error) {
      console.log('Error! Could not reach the API. ' + error)
    } finally {
      loading.value = false
    }

})

function ButtonModal(){ 

    const event = new MouseEvent('click', {
      view: window,
      bubbles: true,
      cancelable: true
    })

    modalButton.value.dispatchEvent(event)
}


async function SearchCandidatos(){  

if(cedula.value) {
        await serviceCandidatos.selected(cedula.value)
        cedula.value = quitarPuntos(cedula.value)
        const FindData = [...BdCandidatos.value]
   
        if (FindData.length == 1){
            await serviceEntrevistas.selected(FindData[0].Id)
           const FindDataProgram = BdEntrevistas.value.filter(data => data.IdCandidato == FindData[0].Id &&  data.Estatus != 3) 
      
              if (FindDataProgram.length >= 1){

               return Swal.fire({
              icon: 'error',
              title: '¡¡¡ATENCIÓN!!!',
              text: `El candidato con la cédula Nro:${cedula.value} mantiene ${FindDataProgram.length} entrevista Programada o en Proceso. Debe finalizar la entrevista para programar otra.`,
              })


              }

                Swal.fire({
                  title: '¿Quieres cargar la Programación?',
                  showDenyButton: true,
                  showCancelButton: false,
                  confirmButtonText: 'Sí Cargar',
                }).then((result) => {
                  /* Read more about isConfirmed, isDenied below */

                  if (result.isConfirmed) {
                    nombreCandidato.value = FindData[0].Nombre + ' ' + FindData[0].Apellido
                    UrlDefault.value = UrlDefault.value+FindData[0].UrlFoto
                    if(FindData[0].UrlFoto!= null) isFoto.value = true
                    dataCandidato.value = [...FindData]
                    IsCandidato.value = false
                    IsRegister.value = false
                    cedula.value = ''
                    ButtonModal()
                  } else if (result.isDenied) {

                  //  console.log('No carga la entrevista')
                  }

                })

            
        } else {

            return Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: `El candidato con la cédula Nro:${cedula.value} no se encuentra registrado`,
            //footer: <RouterLink to="/Candidatos" >Registrar Candidato</RouterLink>
           // footer: '<a href="http://localhost:8080/candidatos#/candidatos">Haga Clic aqui para Registrar Candidato</a>'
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




function RefreshData(){

setTimeout(() => {
  window.location.reload()
}, "2000");


}


function searchReferido(){

if( fuente.value === 10){
  IsReferido.value = false
} else {
  referido.value = ''
  IsReferido.value = true
}
}

async function addData(event){

event.preventDefault()

if(!fechaentrevista.value || !horaEntrevista.value || !fechavacante.value  || !sucursal.value || !region.value  || !sede.value || !fuente.value || !personalgh.value){

return Swal.fire({
  icon: "error",
  title: "Error!",
  text: "Todos los campos son requeridos",
  showConfirmButton: true,
});
}

if(BdEdit.value == null){

const formData = {
       idCandidato: dataCandidato.value[0].Id,
       fechaentrevista: fechaentrevista?.value,
       horaEntrevista: horaEntrevista.value,
       fechavacante:  fechavacante.value,
       cargoVacante:  cargoVacante.value,
       sucursal:  sucursal.value,
       region: region.value,
       sede: sede.value,
       fuente: fuente.value,
       referido: referido.value,
       personalgh: personalgh.value,
       estatus: 1,//  1 = PROGRAMADO  2 = EN PROCESO  3 = FINALIZADO
       usrCrea: userName,
       fecCrea: ObtenerFecha()
      }
         
          //Aqui Guardamos en el Backend
          await service.fetchPost(formData)
          changeData.value++ //siguientes cambios reactivos
          clearFields()
          Swal.fire({
          position: 'top-end',
          icon: 'success',
          title: 'Datos de la Programación Registrados',
          showConfirmButton: false,
          timer: 1500
          })
//          RefreshData()
        } else {
          Swal.fire({
          title: '¿Quieres actualizar los cambios?',
          showDenyButton: true,
          showCancelButton: false,
          confirmButtonText: 'Actualizar',
          denyButtonText: `No Actualizar`,
        }).then(async (result) => {
          /* Read more about isConfirmed, isDenied below */
          if (result.isConfirmed) {
          const formData = {
          Id: BdEdit.value,
          FechaEntrevista: fechaentrevista.value,
          HoraEntrevista: horaEntrevista.value,
          FechaVacante:  fechavacante.value,
          CargoVacante:  cargoVacante.value,
          Sucursal:  sucursal.value,
          Region: region.value,
          Sede: sede.value,
          Fuente: fuente.value,
          Referido: referido.value,
          PersonalGh: personalgh.value,
          UsrAct: userName,
          FecAct: ObtenerFecha()
          }
           //Aqui Actualizamos en el Backend
          await service.fetchPostUpdate(formData)  
          changeData.value++ //siguientes cambios reactivos
          BdEdit.value = null
          clearFields()
          operation.value = 'Registrar'
          operationReset.value = 'Limpiar'
       
            Swal.fire('Actualizado!', '', 'success')
//            RefreshData()
          } else if (result.isDenied) {
            BdEdit.value = null
            operation.value = 'Registrar'
            operationReset.value = 'Limpiar'
            clearFields()
            Swal.fire('Los cambios no se guardaron', '', 'info')
          }
        })
        
        }

}


function clearFields(){

dataCandidato.value = []
fechaentrevista.value = ''
horaEntrevista.value = ''
fechavacante.value = ''
cargoVacante.value = ''
$('#cargo').val("").trigger('change')
sucursal.value = ''
region.value = ''
sede.value = ''
fuente.value = ''
referido.value = ''
personalgh.value = ''
$('#personalgh').val("").trigger('change')
IsCandidato.value = true
IsRegister.value = true
operation.value = 'Registrar'
}


async function deleteData(id) {

Swal.fire({
  icon: "warning",
  title: "¿Estas Seguro?",
  text: "Esta acción es irreversible!",
  showCancelButton: true,
  confirmButtonText: "Yes, Eliminar!",
  cancelButtonText: "No, cancelar!",
}).then( async (result) => {
  if (result.value) {
 
     //Aqui Eliminamos en el Backend
   //  await service.fetchPut(id)  

    const where = {
          Id: id
    }
    //Aqui Eliminamos en el Backend
    await service.remove({ params: where, token: token })

     changeData.value++ //siguientes cambios reactivos
    Swal.fire({
      icon: "success",
      title: "Eliminado!",
      text: "El registro a sido eliminado",
      showConfirmButton: false,
      timer: 1500,
    });
//      RefreshData()
  }
});
}

async function editData(id){

clearFields()
operation.value = 'Actualizar Datos'
operationReset.value = 'Cancelar'
IsRegister.value = false

const entrevistas = new Service()
await entrevistas.fetchADetalleEntrevista(id)
const filterEntrevistas   = entrevistas.getFuentesData()
const foundData = filterEntrevistas

fechaentrevista.value = foundData.value[0]?.FechaEntrevista
horaEntrevista.value =  foundData.value[0]?.HoraEntrevista
fechavacante.value =  foundData.value[0]?.FechaVacante
cargoVacante.value =  foundData.value[0]?.IdCargo
$('#cargo').val(cargoVacante.value).trigger('change');
sucursal.value =  foundData.value[0]?.IdSucursal
region.value =  foundData.value[0]?.IdRegion
sede.value =   foundData.value[0]?.IdSede
fuente.value = foundData.value[0]?.IdFuente
referido.value = foundData.value[0]?.Referido
personalgh.value =  foundData.value[0]?.IdPersonaGh
$('#personalgh').val(personalgh.value).trigger('change');
BdEdit.value = id
focusInput()
}

const focusInput = () => {
      myInput.value.focus();
    };


async function searchRegion(sucursal){
  //buscamos la Region de la sucursal
  const IdRegionSucursal = BdSucursales.value.filter(data => data.Id == sucursal)   

  await serviceRegiones.fetchAll(token)
  const BdRegiones   = serviceRegiones.getFuentesData()

  //filtramos la region a la que pertenece por sucursal
  BdRegiones.value = BdRegiones.value.filter(data => data.Id == IdRegionSucursal[0].IdRegion)   
  region.value = IdRegionSucursal[0].IdRegion


}


Select2()


$(document).ready(function() {
    $('#cargo').on('change', function() {
        var valorSeleccionado = $(this).val()
        cargoVacante.value = valorSeleccionado

      });

      $('#personalgh').on('change', function() {
        var valorSeleccionado = $(this).val()
        personalgh.value = valorSeleccionado

      });
});

function validateDate(fecha){
  
//hay que restar la fecha
const formatterFecha = FormatearFecha(fecha)
const fechaActual = new Date();

// Convertir las cadenas de texto en objetos Date
const fecha1 = new Date(formatterFecha.split('/').reverse().join('-'));
const fecha2 = new Date(fechaActual);

// Comparar las fechas
  if (fecha1 > fecha2 && fecha) {
    fechavacante.value = ''
      return Swal.fire({
                  icon: 'error',
                  title: '¡ATENCIÓN!',
                  text: `La fecha Vacante no puede ser mayor a la fecha actual`,
                  })

  }
  

}
</script>

<template>
  <div class=" d-flex justify-content-between align-items-center p-3">
            <h5 class="mb-0"> </h5>
            <button type="button" class="btn btn-primary btn-sm" @click="ButtonModal" data-mdb-ripple-color="dark"><i class="bi bi-search"></i> Volver a Consultar</button>
</div>
<section>

  <div class="row">
    <div class="col-md-12 mb-4 ">
      <div class="card mb-4 ">
        <div class="card-header">
          <h5 >PROGRAMAR ENTREVISTA</h5>
        </div>
        <div :hidden="IsCandidato">
        <h4  class="alert alert d-grid gap-2 d-md-flex justify-content-md-center" style="color: #004390;"><i class="bi bi-person-circle"></i> {{nombreCandidato}} </h4>
        </div>

        <div>
            <div v-if="isFoto" class="flex-shrink-0" style="text-align: center;">
                    <img :src="UrlDefault"
                      alt="Foto Candidato" class="img-fluid"
                      style="width: 180px; height: 200px; border-radius: 10px;">
            </div>


        </div>
      
<div class="card-body">

<form id="msform" v-on:submit.prevent="addData"> 

<!-- PROGRAMAR ENTREVISTA-->
<fieldset  id="primero-fieldset">  
<div class="form-card">


  <div class="row mt-3 mx-4">
        <div class="col-12">
          <label class="order-form-label" for="fechavacante"
            >Fecha Inicio Vacante<span style="color: red;">*</span></label> 
        </div>
        <div class="col-12">
          <VueDatePicker v-model="fechavacante" @update:model-value="validateDate(fechavacante)" dark :timezone="'Asia/Shanghai'"  locale="es" required format="dd/MM/yyyy"></VueDatePicker> 
          <!-- <input type="text" class="form-control"  v-model="fechavacante" id="fechavacante" />  -->
        </div>
      </div>



<div class="row mt-3 mx-4 ">
        <div class="col-12">
          <label class="order-form-label" for="fechaentrevista"
            >Fecha Entrevista<span style="color: red;">*</span></label>
        </div>
        <div class="col-12">
          <VueDatePicker v-model="fechaentrevista" dark format="dd/MM/yyyy" :timezone="'Asia/Shanghai'"  locale="es" required id="datetimepicker"></VueDatePicker>
          <!-- <input type="text" class="form-control"  v-model="fechaentrevista" id="fechaentrevista" /> -->
        </div>
      </div>

      <div class="row mt-3 mx-4">
            <div class="col-12">
              <div class="form-outline">
                    <label for="referido" class="form-label"
                      >Hora Pautada De La Entrevista<span style="color: red;">*</span></label
                    >
                    <input type="time" class="form-control" ref="myInput" required  v-model="horaEntrevista" id="horaEntrevista" />
          </div>
        </div>
      </div>




      <div class="row mt-3 mx-4">
        <div class="col-12">
          <div class="form-outline">
        <div class="col-12">
          <label class="order-form-label" for="cargoVacante"
            >Cargo Vacante<span style="color: red;">*</span></label >
        </div>

           <select class="form-select js-example-basic-single " 
              id="cargo"
              required
              aria-label="Floating label select example"
              v-model="cargoVacante"
              name="cargo"
            >
            <option value="">Seleccione una opción</option>
            <option v-for="cargos in BdCargoVacante" :key="cargos.Id" :value="cargos.Id">{{ cargos.Nombre }}</option>
            </select>
          
          </div>
        </div>
      </div>

      <div class="row mt-3 mx-4">
        <div class="col-12">
          <div class="form-outline">

        <div class="col-12">
          <label class="order-form-label" for="sucursal"
            >Sucursal<span style="color: red;">*</span></label >
        </div>

            <select
              class="form-select"
              id="sucursal"
              required
             @change="searchRegion(sucursal)"
              aria-label="Floating label select example"
              v-model="sucursal"
            >
            <option value="">Seleccione una opción</option>
            <option v-for="sucursal in BdSucursales" :key="sucursal.Id" :value="sucursal.Id">{{ sucursal.Nombre }}</option>
            </select>
           
          </div>
        </div>
      </div>



      <div class="row mt-3 mx-4">
        <div class="col-12">
          <div class="form-outline">

        <div class="col-12">
          <label class="order-form-label" for="region"
            >Región<span style="color: red;">*</span></label >
        </div>

            <select
              class="form-select"
              id="region"
              required
              aria-label="Floating label select example"
              v-model="region"
            >
            <option value="">Seleccione una opción</option>
            <option v-for="region in BdRegiones" :key="region.Id" :value="region.Id">{{ region.Nombre }}</option>
            </select>
           
          </div>
        </div>
      </div>

      <div class="row mt-3 mx-4">
        <div class="col-12">

      <div class="col-12">
          <label class="order-form-label" for="sede"
            >Sede<span style="color: red;">*</span></label >
        </div>
            <select
              class="form-select"
              id="sede"
              required
              ref="myInputSede"
              aria-label="Floating label select example"
              v-model ="sede"
            >
            <option value="">Seleccione una opción</option>
            <option v-for="sede in BdSedes" :key="sede.Id" :value="sede.Id">{{ sede.Nombre }}</option>
            </select>
          </div>
        </div>
      </div>

      <div class="row mt-3 mx-4">
            <div class="col-12">
              <div class="form-outline">

            <div class="col-12">
              <label class="order-form-label" for="personalgh"
                >Reclutador<span style="color: red;">*</span></label >
            </div>

            <select class="form-select js-example-basic-single" 
                id="personalgh"
                required
                aria-label="Floating label select example"
                v-model="personalgh"
                name="personalgh"
              >
              <option value="">Seleccione una opción</option>
                <option v-for="personalghs in BdPersonalGh" :key="personalghs.Id" :value="personalghs.Id">{{ personalghs.Nombre+ ' '+personalghs.Apellido }}</option>
                </select>
               
              </div>
            </div>
          </div>

          <div class="row mt-3 mx-4">
            <div class="col-12">
          
              <div class="col-12">
              <label class="order-form-label" for="fuente"
                >Fuente De Reclutamiento<span style="color: red;">*</span></label >
            </div>
              <select
                class="form-select"
                id="fuente"
                required
                @change="searchReferido"
                aria-label="Floating label select example"
                v-model="fuente"
              >
              <option value="">Seleccione una opción</option>
                <option v-for="fuentes in BdFuentes" :key="fuentes.Id" :value="fuentes.Id">{{ fuentes.Nombre }}</option>
                </select>
              </div>
            </div>

            <div class="row mt-3 mx-4">
            <div class="col-12">
              <div class="form-outline">
                    <label for="referido" class="form-label"
                      >Referido Por:</label
                    >
                    <input type="text" :disabled =IsReferido class="form-control" v-model="referido" id="referido" />
          </div>
        </div>
      </div>
</fieldset>  <!-- FIN-->
<hr/>
        
        <input type="submit" :class="['btn m-2', operation=='Registrar' ? 'btn-submit' : 'btn-success']"  v-bind:value="operation" :disabled="IsRegister" />
        <input type="button" @click="clearFields" class="btn btn-clear m-2" v-bind:value="operationReset" />
        <p class="required-field text-wrap">(*) Campos Obligatorios</p>

</form>
</div>
</div>
</div>
</div>
</section>

<div>
  <div v-if="loading"> <Spinner /></div>
  <table id="myTable" class="display">
    <thead>
      <tr>
        <th class="text-uppercase" v-for="column in columns" :key="column">{{ column }}</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(row, index) in Bd" :key="index">
        <td class="text-uppercase" v-for="column in columns" :key="column">{{ row[column] }}</td>

        <td class="d-grid gap-2 d-md-flex justify-content-md-end">            
          <ButtonUpdate @sayUpdate="editData"   :dataField="row.Id" />
          <ButtonDelete @sayDelete="deleteData" :dataField="row.Id" />
        </td>
      </tr>
    </tbody>
  </table>
</div>

<!-- Button trigger modal -->
<button type="button" class="btn btn-primary" hidden="true" ref="modalButton" data-bs-toggle="modal" data-bs-target="#staticBackdrop5">
    Launch modal login form
</button>

<!-- Modal -->
<div class="modal top fade" id="staticBackdrop5" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true" data-bs-backdrop="true" data-bs-keyboard="true">
    <div class="modal-dialog modal-dialog-centered text-center d-flex justify-content-center">
        <div class="modal-content w-75">
            <div class="modal-body p-4">
                <img src="../assets/img/Profile-Candidato.png" alt="avatar" class="rounded-circle position-absolute top-0 start-50 translate-middle h-50" />

                    <div>
                        <h5 class="pt-5 my-3">Introduzca Cédula Del Candidato</h5>

                        <div v-if="loading"> <Spinner /></div>
                        <!-- cedula input -->
                        <div v-if="!loading" class="form-outline mb-4">
                            <input type="text" id="cedula" v-model="cedula" class="form-control" />
                        </div>

                        <!-- Submit button 
                        <button  @click="SearchCandidatos" class="btn btn-primary">  <i class="fa fa-search"></i> Buscar Candidato</button>
                          -->
                        <div v-if="!loading" class="modal-footer">
                        <button type="button" @click="SearchCandidatos" class="btn btn-primary"> <i class="fa fa-search"></i> Buscar Candidato</button>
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

.required-field {
  color: red;
  font-size: small;
}

.alert{
    background-color: #feda02;
}

.imgresponsive {
    /* width:auto;
    height: 400px; ajusta la altura según tus necesidades */
    overflow: hidden;
    text-align: center;
    width: 200px;
    height: 200px;
  }
  
  .imgresponsive img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
  }

</style>