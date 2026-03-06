<script setup>
import { onMounted, ref, watch} from "vue"
import Swal from "sweetalert2"
import AuthService from "../services/AuthServices"
import PasswordForm from '../components/PasswordForm.vue'
import DataTableComponent from '../components/DataTable.vue'
import initializeDataTable from '../composables/myTable';
import ObtenerFecha from '../composables/obtenerFecha';
import ServiceSucursales from "../services/Sucursales"
import ServiceSedes from "../services/Sede"
import ButtonFormAdd from "../components/ButtonFormAdd.vue"
import ButtonFormClear from "@/components/ButtonFormClear.vue"

const service = new AuthService()
const Bd   = service.getFuentesData()
const columns = service.getFuentesColumn()

const serviceSucursales = new ServiceSucursales()
const BdSucursales   = serviceSucursales.getFuentesData()

const serviceSedes = new ServiceSedes()
const BdSedes   = serviceSedes.getFuentesData()

const operation = ref('Registrar')
const operationReset = ref('Limpiar')
const classOperation = ref('btn m-2')
const classOperationReset = ref('btn btn-clear m-2')

const usuario = ref()
const password = ref()
const nombreusuario = ref()
const activo = ref('')
const sucursal = ref('0')
const sede = ref('0')

const objUser =  $cookies.get('auth')
const userName = objUser.user
const token = objUser.token

let changeData = ref(0)

let loading = true
const myInput = ref(null);
const BdEdit = ref(null)  //identifica el reg a actualizar



watch(changeData, async (changeData, changeOld) => {
    loading = true
    try {
      await service.fetchAll(token)
    } catch (error) {
      console.log('Error! Could not reach the API. ' + error)
    } finally {
      loading = false
    }

})


onMounted ( async () => {
  await service.fetchAll(token)
  await serviceSucursales.fetchAll(null,token)
  await serviceSedes.fetchAll(null,token)
  focusInput()
  initializeDataTable()

})


function addData(event){

event.preventDefault()

if(!usuario.value || !nombreusuario.value || !activo.value){

        return Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Todos los campos son requeridos",
          showConfirmButton: true,
        });
      }

      let existUser = Bd.value.some(user => user.Usuario === usuario.value);

      if (existUser && BdEdit.value == null) {
          usuario.value = ''
          return Swal.fire({
          icon: "error",
          title: "Error!",
          text: "El nombre de Usuario, ya se encuentra registrado",
          showConfirmButton: true,
        });
      }

         
     if(BdEdit.value == null){

      const formData = {
          Nombre: nombreusuario.value,
          Usuario:usuario.value,
          Password:password.value,
          Activo: activo.value,
          Sucursal: sucursal.value,
          Sede: sede.value,
          UsrCrea: userName,
          FecCrea: ObtenerFecha()                  
          }

          //Aqui Guardamos en el Backend
          service.InsertUserData(formData)
          clearFields()
          focusInput()
          changeData.value++ //siguientes cambios reactivos
          Swal.fire({
          position: 'top-end',
          icon: 'success',
          title: 'Usuario Creado',
          showConfirmButton: false,
          timer: 1500
          })
          RefreshData()
     } else {
              Swal.fire({
          title: '¿Quieres actualizar los cambios?',
          showDenyButton: true,
          showCancelButton: true,
          confirmButtonText: 'Actualizar',
          denyButtonText: `No Actualizar`,
        }).then((result) => {
          /* Read more about isConfirmed, isDenied below */
          if (result.isConfirmed) {

          
        const formData = {
          Id: BdEdit.value,
          Nombre: nombreusuario.value,
          Usuario:usuario.value,
          Password:password.value,
          Activo: activo.value,
          Sucursal: sucursal.value,
          Sede: sede.value,
          UsrCrea: userName,
          FecCrea: new Date().toLocaleDateString('es-VE')             
          }

           //Aqui Actualizamos en el Backend
          service.UpdateUsuario(formData) 
          service.UpdateAuth(formData) 
          changeData.value++ //siguientes cambios reactivos
          BdEdit.value = null
          clearFields()
          focusInput()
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

function deleteData(id) {

if(id === 1){

  return Swal.fire({
          icon: "error",
          title: "Error!",
          text: "No puedes eliminar el Usuario Administrador",
          showConfirmButton: true,
        });
}

Swal.fire({
  icon: "warning",
  title: "¿Estas Seguro?",
  text: "Esta acción es irreversible!",
  showCancelButton: true,
  confirmButtonText: "Yes, Eliminar!",
  cancelButtonText: "No, cancelar!",
}).then((result) => {
  if (result.value) {
 
     //Aqui Eliminamos en el Backend
     service.DeleteUser(id) 
     service.DeleteAuth(id) 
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

function editData(id){
operation.value = 'Actualizar Datos'
operationReset.value = 'Cancelar'
const foundData = Bd.value.filter(data => data.Id == id)
usuario.value = foundData[0].Usuario
nombreusuario.value = foundData[0].Nombre
sucursal.value = foundData[0].Sucursal
sede.value = foundData[0].Sede
password.value = ''
activo.value = foundData[0].Activo
BdEdit.value = id
focusInput()
}


function clearFields(){
  usuario.value = ''
  password.value = ''
  nombreusuario.value = ''
  activo.value = ''
  BdEdit.value = null
  operation.value = 'Registrar'
  operationReset.value = 'Limpiar'
  focusInput()

}

const focusInput = () => {
      myInput.value.focus();
    };

  
function onInputValue(value) {
  password.value = value;
}

function RefreshData(){

window.location.reload()

}

</script>

<template>
   <div class="row justify-content-center align-items-center h-100">
  <div class="col-md-12 mb-4 ">
    <div class="card mb-4">
      <div class="card-header py-3">
        <h5 class="mb-0">Creación De Usuarios</h5>
      </div>
      <div class="card-body">
        <form v-on:submit.prevent="addData">
         
          <div class="row mb-4">
            <div class="col">
              <div class="form-outline">
                <input type="email" id="usuario"  ref="myInput" required v-model="usuario" class="form-control form-control-lg" />
                <label class="form-label" for="usuario">Usuario<span style="color: red;">*</span></label>
              </div>
            </div>
            <div class="col">
              <div class="form-outline">           
               <PasswordForm 
               @input-value="onInputValue"
               />
              </div>
            </div>
          </div>

           <!-- Text input -->
           <div class="form-outline mb-4">
            <input type="text" id="nombreusuario" required v-model="nombreusuario" class="form-control form-control-lg" />
            <label class="form-label" for="nombreusuario">Nombre<span style="color: red;">*</span></label>
          </div>

            <!-- Select -->
        <div class="form-outline mb-4">
          <select
              class="form-select"
              id="sucursal"
              aria-label="Floating label select example"
              v-model="sucursal"
            >
            <option value=0>Todas las Sucursales</option>
            <option v-for="sucursal in BdSucursales" :key="sucursal.Id" :value="sucursal.Id">{{ sucursal.Nombre }}</option>
            </select>
        <label class="form-label" for="nombreusuario">Rol por Sucursales</label>
       </div>


         <!-- Select -->
          <div class="form-outline mb-4">
            <select
              class="form-select"
              id="sede"
              aria-label="Floating label select example"
              v-model ="sede"
            >
            <option value=0>Todas las Sedes</option>
            <option v-for="sede in BdSedes" :key="sede.Id" :value="sede.Id">{{ sede.Nombre }}</option>
            </select>
            <label class="form-label" for="nombreusuario">Rol por Sedes</label>
          </div>


                <!-- Select -->
          <div class="form-outline mb-4">
            <select class="form-select" id="activo" required  v-model ="activo" aria-label="Floating label select example">
                  <option value = ''>Seleccione una opción</option>
                    <option value= 1>Si</option>
                    <option value= 2>No</option>
            </select>
            <label class="form-label" for="nombreusuario">Activo<span style="color: red;">*</span></label>
          </div>

          <!-- <input type="submit" :class="['btn m-2', operation=='Registrar' ? 'btn-submit' : 'btn-success']"  v-bind:value="operation" />
          <input type="button" @click="clearFields" class="btn btn-clear m-2" v-bind:value="operationReset" /> -->
          <ButtonFormAdd 
        :clase = classOperation
        :operation = operation
        />
        
        <ButtonFormClear 
        :clase = classOperationReset
        :operation = operationReset
        @clear = clearFields
        />
         <p class="required-field text-wrap">(*) Campos Obligatorios</p>
        
        </form>
      </div>
    </div>
  </div>

</div>

<hr />
    <div>
      
      <DataTableComponent 
    :bd = Bd
    :Columns = columns
    @sayUpdate="editData" 
    @sayDelete="deleteData"
    />
   </div>

</template>

<style scoped>

</style>
