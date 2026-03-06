<script setup>
import { onMounted, ref,watchEffect} from "vue"
import Swal from "sweetalert2"
import AuthService from "../services/AuthServices"
import PasswordForm from '../components/PasswordForm.vue'
import ObtenerFecha from '../composables/obtenerFecha';
import FormatearFecha from '../composables/formatearFecha'

const service = new AuthService()
const Bd   = service.getFuentesData()

const usuario = ref()
const password = ref('')
const nombreusuario = ref()
const idUsuario = ref('')

const objUser =  $cookies.get('auth')
const userName = objUser.user

watchEffect(() => {


})


onMounted ( async () => {
  await service.GetDataUser(userName)
  nombreusuario.value = Bd.value[0]?.Nombre
  usuario.value = Bd.value[0]?.Usuario
  idUsuario.value = Bd.value[0]?.Id
})


 function updateDataUser(event){

  event.preventDefault()

  if(nombreusuario?.value!='' && usuario?.value!=''){  

    const formData = {
          Id: idUsuario.value,
          Nombre: nombreusuario.value,
          Usuario:usuario.value,
          Password:password.value,
          Sucursal:'',
          Sede:'',
          Activo: 1,
          UsrCrea: userName,
          FecCrea: ObtenerFecha()                  
          }

     service.UpdateUsuario(formData) 
     service.UpdateAuth(formData) 

    Swal.fire({
          position: 'top-end',
          icon: 'success',
          title: 'Datos Actualizados, inicia sesión nuevamente ',
          showConfirmButton: false,
          timer: 1500
          })

          $cookies.remove('auth')
         RefreshData();
  
  }else{

      return Swal.fire({
      icon: "error",
      title: "Error!",
      text: "Sin datos requeridos",
      showConfirmButton: true,
    });


  }

}

function onInputValue(value) {
  password.value = value;
}


function RefreshData(){

setTimeout(() => {
  window.location.reload()
}, "2000");

}

</script>

<template>
   <div class="row">
  <div class="col-md-8 mb-4">
    <div class="card mb-4">
      <div class="card-header py-3">
        <h5 class="mb-0">Datos de perfil </h5>
      </div>
      <div class="card-body">
        <form v-on:submit.prevent="updateDataUser">
         
          <div class="row mb-4">
            <div class="col">
              <div class="form-outline">
                <input type="email" id="usuario" required v-model="usuario" class="form-control form-control-lg" />
                <label class="form-label" for="usuario">Nombre de Usuario</label>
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
            <label class="form-label" for="nombreusuario">Nombre Personal</label>
          </div>

          <button type="submit"  class="btn btn-primary btn-lg btn-block">
          Actualizar Datos
        </button>
        
        </form>
      </div>
    </div>
  </div>

  <div class="col-md-4 mb-4">
    <div class="card mb-4">
      <div class="card-header py-3">
        <h5 class="mb-0">Sumario</h5>
      </div>
      <div class="card-body">
        <ul class="list-group list-group-flush">
          <li class="list-group-item d-flex justify-content-between align-items-center border-0 px-0 pb-0">
            Usuario Activo
            <span>{{Bd[0]?.Activo === 1 ? 'Si' : 'No'}}</span>
          </li>
          <li class="list-group-item d-flex justify-content-between align-items-center px-0">
            Creado por
            <span>{{Bd[0]?.UsrCrea}}</span>
          </li>
          <li class="list-group-item d-flex justify-content-between align-items-center px-0">
           Fecha Creación
            <span>{{FormatearFecha(Bd[0]?.FecCrea)}}</span>
          </li>
          <li class="list-group-item d-flex justify-content-between align-items-center border-0 px-0 mb-3">
            <div>
              <strong>Identificador</strong>
              <strong>
                <p class="mb-0">{{Bd[0]?.Id}}</p>
              </strong>
            </div>
          
          </li>
        </ul>
      </div>
    </div>
</div>
</div>


</template>

<style scoped>

.required-field {
  color: red;
  font-size: small;
}

</style>
