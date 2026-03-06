<script setup>
import { computed, onMounted, ref } from "vue"
import Swal from "sweetalert2"
import VueDatePicker from "@vuepic/vue-datepicker"
import "@vuepic/vue-datepicker/dist/main.css"
import ObtenerFecha from '../composables/obtenerFecha'
import ValidaCedula from '../composables/validarCedula'
import Service from "../services/Candidatos"
import esMayorDeEdad from '../composables/fechaNacimiento'
import ConsultarPersona from "../services/ConsultarPersona"
import UploadComponent from "../components/CropperFileUpload.vue"
import ButtonFormAdd from "../components/ButtonFormAdd.vue"
import ButtonFormClear from "@/components/ButtonFormClear.vue"
import ErrorConnectios from '../composables/errorsConnection'
import CandidatosPaginado from '../components/Pagination/Candidatos.vue'
import States from "../components/Select/ListStates.vue"
import DetailEntrevistas from '@/components/DetailEntrevistas'
import ServiceForeignInquiries from "../services/ForeignInquiries"
import Loader from "@/components/Loader.vue"
import { toast } from 'vue3-toastify';


const consultaPersona = new ConsultarPersona()

const service = new Service()
const bd = service.getFuentesData()
//const columns = service.getFuentesColumn()

const serviceState = new ServiceForeignInquiries()
const bdStates = serviceState.getFuentesData()

const serviceInterview = new Service()

const operation = ref('Registrar')
const operationReset = ref('Limpiar')
const classOperation = ref('btn m-2')
const classOperationReset = ref('btn btn-clear m-2')

const myInput = ref(null)
const cedula = ref()
const nombre = ref()
const apellido = ref()
const telefono = ref()
const nacionalidad = ref("")
const fecnacimiento = ref(null)
const estadoResidencia = ref("")
const direccionResidencia = ref("")
const estadoCivil = ref("")
const email = ref("")
const modalButton = ref() 
let search_cedula = ref()
const isButtonDisabled = ref(false)
let isButtonSubmit = computed(() => {
  return isButtonDisabled.value ? isButtonDisabled.value : isButtonSubmit.value
})
let loading = ref(true)

const bdEdit = ref(null)  //identifica el reg a actualizar
const urlFoto = ref(null)

const objUser = $cookies.get('auth')
const userName = objUser.user
const token = objUser.token


onMounted(() => {

  if (!navigator.onLine) {

      const { messageError } = ErrorConnectios(600,null)
    
  }

})

onMounted ( async () => {
  
  try {
  //await service.fetchAll()
  await serviceState.states('VEN')
  loading.value = false
  focusInput()
  } catch (error) {
    toast.error("Error inicializando maestros. Actualiza la pagina e intenta nuevamente", {
    position: toast.POSITION.BOTTOM_CENTER,
    autoClose: 5000,
  });
  }


})


function refreshData(){

  window.location.reload()

}

async function addData(event) {

      if(
        !nombre.value || 
        !nacionalidad.value || 
        !apellido.value || 
        !fecnacimiento.value || 
        !telefono.value ||
        !estadoResidencia.value ||
        !direccionResidencia.value ||
        !estadoCivil.value ||
        !email.value   
      ){

    return Swal.fire({
      icon: "error",
      title: "Error!",
      text: "Todos los campos son requeridos",
      showConfirmButton: true,
    });
  }

  isButtonDisabled.value = true

  if (bdEdit.value == null) {

         const formData = {
          Nacionalidad: nacionalidad.value,
          Cedula: cedula.value,
          Nombre: nombre.value,
          Apellido: apellido.value,
          Telefono: telefono.value,
          FecNacimiento: fecnacimiento.value,
          EstadoResidencia: estadoResidencia.value,
          DireccionResidencia: direccionResidencia.value,
          EstadoCivil: estadoCivil.value,
          Email: email.value,
          UsrCrea: userName,
          FecCrea: ObtenerFecha(),
          }
          
    //Aqui Guardamos en el Backend
   // await service.fetchPost(formData)
   await service.create({ data: formData, token: token })
    clearFields()
    focusInput()

    Swal.fire({
      position: 'top-end',
      icon: 'success',
      title: 'Datos Registrados',
      showConfirmButton: false,
      timer: 1500
    })
    refreshData()
  } else {

    Swal.fire({
      title: '¿Quieres actualizar los cambios?',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: 'Actualizar',
      denyButtonText: `No Actualizar`,
    }).then(async (result) => {
      /* Read more about isConfirmed, isDenied below */
      if (result.isConfirmed) {

            const where = {
              Id: bdEdit.value,
            }
            const formData = {
            Nacionalidad: nacionalidad.value,
            Cedula: cedula.value,
            Nombre: nombre.value,
            Apellido: apellido.value,
            Telefono: telefono.value,
            FecNacimiento: fecnacimiento.value,
            EstadoResidencia: estadoResidencia.value,
            DireccionResidencia: direccionResidencia.value,
            EstadoCivil: estadoCivil.value,
            Email: email.value,
            FecAct: ObtenerFecha(),
            UsrAct: userName
          }

        //Aqui Actualizamos en el Backend
        //await service.fetchPostUpdate(formData)
        await service.update({ data: formData, params: where, token: token })
        bdEdit.value = null
        clearFields()
        focusInput()
        operation.value = 'Registrar'
        operationReset.value = 'Limpiar'
        Swal.fire('Actualizado!', '', 'success')
        refreshData()
      } else if (result.isDenied) {
        bdEdit.value = null
        operation.value = 'Registrar'
        operationReset.value = 'Limpiar'
        clearFields()
        Swal.fire('Los cambios no se guardaron', '', 'info')
      }
    })

  }
}


async function searchInterview(id) {

  await serviceInterview.searchInterview(id)
  let foundData = serviceInterview.getFuentesData()
  let response = true
  if (foundData.value.length >= 1) {

     Swal.fire({
      icon: "error",
      title: "Error!",
      text: "El candidato que desea eliminar, mantiene un historial de entrevistas, por lo que no se puede eliminar",
      showConfirmButton: true,
    });

    response = false
  }

  return response
}


async function deleteData(id) {


 const del = await searchInterview(id)
 if(!del) return

  Swal.fire({
    icon: "warning",
    title: "¿Estas Seguro?",
    text: "Esta accion es irreversible!",
    showCancelButton: true,
    confirmButtonText: "Yes, Eliminar!",
    cancelButtonText: "No, cancelar!",
  }).then(async (result) => {
    if (result.value) {

      const where = {
        Id: id
    }

      //Aqui Eliminamos en el Backend
      //await service.fetchPut(id)
      await service.remove({ params: where, token: token })
      focusInput()

      Swal.fire({
        icon: "success",
        title: "Eliminado!",
        text: "El registro a sido eliminado",
        showConfirmButton: false,
        timer: 1500,
      });
      refreshData()
    }
  });
}

async function editData(id) {

  operation.value = 'Actualizar Datos'
  operationReset.value = 'Cancelar'

  document.getElementById("camera").style.display = 'block'
focusInput()
  await service.selected(id) //aqui busco por el candidato a traves de la cedula

  const foundData = bd.value

  nacionalidad.value = foundData[0].Nacionalidad
  cedula.value = foundData[0].Cedula
  nombre.value = foundData[0].Nombre
  apellido.value = foundData[0].Apellido
  telefono.value = foundData[0].Telefono
  fecnacimiento.value = foundData[0].FecNacimiento?.split('/').reverse().join('-')
  
estadoResidencia.value = foundData[0].EstadoResidencia == 'null' ? '' : foundData[0].EstadoResidencia
$('#states').val(estadoResidencia.value).trigger('change');

direccionResidencia.value = foundData[0].DireccionResidencia
estadoCivil.value = foundData[0].EstadoCivil
email.value = foundData[0].Email

bdEdit.value = foundData[0].Id
  urlFoto.value = foundData[0].UrlFoto

  
}


function clearFields() {

  cedula.value = ''
  nacionalidad.value = ''
  nombre.value = ''
  apellido.value = ''
  telefono.value = ''
  fecnacimiento.value = ''

  $('#states').val("").trigger('change')
  estadoResidencia.value = '',
  direccionResidencia.value = ''
  estadoCivil.value = ''
  email.value = ''
  bdEdit.value = null
  operation.value = 'Registrar'
  operationReset.value = 'Limpiar'
  document.getElementById("camera").style.display = "none";
  isButtonDisabled.value = false
}

const focusInput = () => {
  myInput.value.focus();
};


async function searchPersona(cedula) {

  await consultaPersona.ConsultarPersona(cedula)
  let foundData = consultaPersona.getFuentesData()

  if (foundData.value.length >= 1 && !bdEdit.value) {

    Swal.fire({
      title: 'El candidato a registrar ya ha trabajado en la organización',
      width: 600,
      padding: '3em',
      color: '#fff',
      //background: '#fff url(../img/LogoDakaAuthP.png)',
      background: '#00c6ff',  /* fallback for old browsers */
      background: '-webkit-linear-gradient(to right, #0072ff, #00c6ff)',  /* Chrome 10-25, Safari 5.1-6 */
      background: 'linear-gradient(to right, #0072ff, #00c6ff)', /* W3C, IE 10+/ Edge, Firefox 16+, Chrome 26+, Opera 12+, Safari 7+ */

      backdrop: `
    rgba(44, 83, 100, 1)
    url("")
    left top
    no-repeat
  `
    })

  }

}

async function search() {

const documento = cedula.value
const isValid = ValidaCedula(documento)
if (isValid) await service.selected(documento)
const FindData = [...bd.value]

if (!isValid && documento >= 0) {

  cedula.value = ''

  return Swal.fire({
    icon: 'error',
    title: 'Oops...',
    text: `El formato de la cédula es invalido`,
  })

}



if (FindData.length == 1 && bdEdit.value == null) {


  Swal.fire({
    icon: 'error',
    title: 'Oops...',
    text: `El Candidato con la cédula Nro:${FindData[0].Cedula} ya se encuentra registrado`,
  })

  search_cedula.value = FindData[0].Cedula
  buttonModal()
  //return

}

searchPersona(documento)

}

function validaFecha(fecha) {

  const valida = esMayorDeEdad(fecha)

  //  if(!valida) {
  //       fecnacimiento.value = ''
  //       return Swal.fire({
  //                 icon: 'error',
  //                 title: 'Oops...',
  //                 text: `El candidato debe ser Mayor de Edad. Verifique la Fecha de Nacimiento`,
  //                 })
  //   }

}

 function valueState(value) {

estadoResidencia.value = value //lleno el valor


}

function buttonModal(){ 

const event = new MouseEvent('click', {
  view: window,
  bubbles: true,
  cancelable: true
})

modalButton.value.dispatchEvent(event)
}


function clear(){

cedula.value = ''
search_cedula.value = null
isButtonDisabled.value = false
}

window.deleteData = deleteData;
window.editData = editData;


</script>

<template>

<Loader v-if="loading"/>

  <div class="container py-5 h-100">
    <div class="row d-flex justify-content-center align-items-center h-100">
      <div class="col col-xl-10">

        <div class="bg-light rounded h-100 p-4">
          <h6 class="mb-4 text-uppercase">Registrar Candidatos

          </h6>

          <form v-on:submit.prevent="addData">


            <div class="mb-3">
              <label for="ciudad" class="form-label">Nacionalidad<span style="color: red;">*</span></label>
              <select v-model="nacionalidad" ref="myInput" class="form-select" @change="addRequired" required>
                <option value=''>Seleccione una opción</option>
                <option value="V">Venezolano</option>
                <option value="E">Extranjero</option>

              </select>
            </div>

            <div class="mb-3">
              <label for="cedula" class="form-label">Cédula<span style="color: red;">*</span></label>
              <input type="number" id="cedula" required class="form-control" @change="search"
                aria-describedby="cedulaHelp" v-model="cedula">
            </div>


            <div class="mb-3">
              <label for="nombre" class="form-label">Nombre<span style="color: red;">*</span></label>
              <input type="text" id="nombre" class="form-control" required title="Por favor, ingrese solo letras"
                aria-describedby="nombreHelp" v-model="nombre">

            </div>

            <div class="mb-3">
              <label for="apellido" class="form-label">Apellido<span style="color: red;">*</span></label>
              <input type="text" id="apellido" class="form-control" required pattern="[A-Za-z ]+"
                title="Por favor, ingrese solo letras" aria-describedby="apellidoHelp" v-model="apellido">
            </div>




            <div class="mb-3">
              <div class="col-12">
                <label class="order-form-label" for="fecnacimiento">Fecha de Nacimiento<span style="color: red;">*</span></label>
              </div>
              <div class="col-12">
                <VueDatePicker v-model="fecnacimiento" required @update:model-value="validaFecha(fecnacimiento)" dark
                  format="dd/MM/yyyy" :timezone="'Asia/Shanghai'" locale="es" id="fecnacimiento"></VueDatePicker>
              </div>
            </div>


            <div class="mb-3">
              <label for="telefono" class="form-label">Teléfono<span style="color: red;">*</span></label>
              <input type="number" id="telefono" class="form-control" pattern="[0-9]+" required
                title="Por favor, ingrese solo números enteros" aria-describedby="telefonoHelp" v-model="telefono">

            </div>

            <div class="mb-3">
              <label for="estado" class="form-label">Estado donde Reside<span style="color: red;">*</span></label>
              <component :is='States' :states=bdStates @value="valueState" />
            </div>

            <div class="mb-3">
              <label for="direccionResidencia" class="form-label">Dirección de Residencia<span style="color: red;">*</span></label>
              <input type="text" id="direccionResidencia" class="form-control" required title="Por favor, ingrese la direccion donde habita el candidato"
                 v-model="direccionResidencia">

            </div>

            <div class="mb-3">
              <label for="ciudad" class="form-label">Estado Civil<span style="color: red;">*</span></label>
              <select v-model="estadoCivil"  class="form-select" required>
                <option value=''>Seleccione una opción</option>
                <option value="Soltero(a)">Soltero(a)</option>
                <option value="Casado(a)">Casado(a)</option>
                <option value="Divorciado(a)">Divorciado(a)</option>
                <option value="Viudo(a)">Viudo(a)</option>

              </select>
            </div>


            <div class="mb-3">
              <label for="email" class="form-label">Email<span style="color: red;">*</span></label>
              <input type="email" id="email" class="form-control" required 
                title="Por favor, ingrese un correo electronico"  v-model="email">
            </div>

            <div class="d-md-flex justify-content-md-start botoneras">

              <ButtonFormAdd  :clase=classOperation :operation=operation :isButtonDisabled="isButtonSubmit" />

              <button type="button" class="btn btn-primary" style="display: none;" data-bs-toggle="modal"
                data-bs-target="#exampleModal" id="camera"> <i class="bi bi-camera"></i> Cargar Foto</button>

                <ButtonFormClear :clase=classOperationReset :operation=operationReset @clear=clearFields />
            </div>

            <p class="required-field text-wrap">(*) Campos Obligatorios</p>

          </form>

        </div>
      </div>
    </div>
    <hr />

    <CandidatosPaginado 
    @sayUpdate="editData" 
    @sayDelete="deleteData" />

  </div>



  <!-- Modal Carga de Fotos -->
  <div class="modal fade" id="exampleModal" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="exampleModalLabel">Adjuntar foto del candidato en el sistema</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">

          <!-- aqui componente upload Para el Proceso de carga de la foto -->
          <UploadComponent :Id=bdEdit :Url=urlFoto />


        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
        </div>
      </div>
    </div>
  </div>


<!-- Button trigger modal -->
<button type="button" class="btn btn-primary" hidden="true" ref="modalButton" data-bs-toggle="modal" data-bs-target="#staticBackdrop5">

</button>

<!-- Modal -->
<div class="modal top fade" id="staticBackdrop5" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
  <div class="modal-dialog modal-dialog-centered modal-xl">
    <div class="modal-content">

      <div class="modal-header">
        <h5 class="modal-title" id="exampleModalLabel">Historial de Entrevistas</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"  @click="clear()" aria-label="Close"></button>
      </div>

      <div v-if="search_cedula" class="modal-body">

        <DetailEntrevistas v-if="search_cedula"
        :Id ="search_cedula"
        />
      </div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" @click="clear()" data-bs-dismiss="modal">Cerrar</button>
      </div>

    </div>
  </div>
</div>
<!-- Modal -->


</template>



<style scoped>
.bg-light {

  background-color: #f9f7f3 !important;
  box-shadow: 0.5 1px 4px rgb(0, 0, 0, 0.5);
  background-color: #f9f7f3;

}

.required-field {
  color: red;
  font-size: small;
}




.botoneras {
  display: flex;
  justify-content: center;
  align-items: center;
}

#candidatosTable {
  text-transform: uppercase !important;
}
</style>