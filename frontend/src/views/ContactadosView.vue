<script setup>
import { onMounted, ref, watch} from "vue"
import Swal from 'sweetalert2';
import initializeMeses from '../composables/meses';
import initializeDataTable from '../composables/myTable';
import ServiceSucursales from "../services/Sucursales"
import AuthService from "../services/AuthServices"
import ServiceCargos from "../services/Cargos"
import Select2 from '../composables/select2'
import Service from "../services/Contactados"
import ObtenerFecha from '../composables/obtenerFecha';
import DataTableComponent from '../components/DataTable.vue'
import Spinner from '../components/Spinner.vue'
import  ErrorConnectios from '../composables/errorsConnection'
 
const service = new Service()
const Bd   = service.getFuentesData()
const columns = service.getFuentesColumn()

const serviceSucursales = new ServiceSucursales()
const BdSucursales   = serviceSucursales.getFuentesData()

const serviceCargos = new ServiceCargos()
const BdCargoVacante   = serviceCargos.getFuentesData()

const Authservice = new AuthService()
const BdAuth   = Authservice.getFuentesData()

const operation = ref('Registrar')
const operationReset = ref('Limpiar')

const ano = ref('')
const mes = ref('')
const sucursal = ref('')
const cargo = ref('')
const cantidad = ref(0)
let loading = ref(true)

const myInput = ref(null);

const BdEdit = ref(null)  //identifica el reg a actualizar

///LOGIN USER///
const objUser =  $cookies.get('auth')
const userName = objUser.user
const token = objUser.token

let changeData = ref(0)

watch(changeData, async (changeData, changeOld) => {
    loading.value = true
    try {
      await service.fetchAll(BdAuth.value[0]?.Sucursal, BdSucursales.value, BdCargoVacante.value)
      loading.value = false
    } catch (error) {
      console.log('Error! Could not reach the API. ' + error)
    } finally {
      loading.value = false
    }

})

onMounted( ()=>{

if(!navigator.onLine) {

    const { messageError } = ErrorConnectios(600,null)
  
}
})

onMounted ( async () => {
await Authservice.GetDataUser(userName) 
await serviceSucursales.fetchAll(BdAuth.value[0]?.Sucursal,token)
await serviceCargos.fetchAll(token)
await service.fetchAll(BdAuth.value[0]?.Sucursal, BdSucursales.value, BdCargoVacante.value)

initializeDataTable()

      // Obtener el año actual
      var anoActual = new Date().getFullYear();

      // Obtener el elemento select por su id
      var select = document.getElementById('ano');

      // Añadir las opciones al select
      for (var i = anoActual; i >= 2020; i--) {
          var option = document.createElement('option');
          option.value = i;
          option.text = i;
          select.appendChild(option);
      }

loading.value = false

})

function RefreshData(){

window.location.reload()

}


function dataForm(event){

event.preventDefault()

      if(!ano.value || !mes.value || !sucursal.value || !cargo.value || cantidad.value == 0){

        return Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Todos los campos con (*) son requeridos",
          showConfirmButton: true,
        });
      }

      const found = searchRecord()
      if (found && BdEdit.value == null) return Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Los datos que estas intentando registrar, ya existe!",
          showConfirmButton: true,
        });
      
     if(BdEdit.value == null){ //REGISTRAR

          const formData = {
          Ano: ano.value,
          Mes: mes.value,
          IdSucursal: sucursal.value,
          IdCargo: cargo.value,
          Cantidad: cantidad.value,
          UsrCrea: userName,
          FecCrea: ObtenerFecha()
          }

          //Aqui Guardamos en el Backend
          service.add(formData)
          changeData.value++ //siguientes cambios reactivos
          clearFields()
          focusInput()
          Swal.fire({
          position: 'top-end',
          icon: 'success',
          title: 'Datos Registrados',
          showConfirmButton: false,
          timer: 1500
          })
//           RefreshData()
     } else { //ACTUALIZAR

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
          Ano: ano.value,
          Mes: mes.value,
          IdSucursal: sucursal.value,
          IdCargo: cargo.value,
          Cantidad: cantidad.value,
          UsrAct: userName,
          FecAct: ObtenerFecha()
          }
          //Aqui Actualizamos en el Backend
          service.update(formData)  
          changeData.value++ //siguientes cambios reactivos
          BdEdit.value = null
          clearFields()
          focusInput()
          operation.value = 'Registrar'
          operationReset.value = 'Limpiar'
            Swal.fire('Actualizado!', '', 'success')
//             RefreshData()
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
  
  ano.value = ''
  mes.value = ''
  sucursal.value = ''
  cargo.value = ''
  cantidad.value = 0
  BdEdit.value = null
  operation.value = 'Registrar'
  operationReset.value = 'Limpiar'
  focusInput()
}

function deleteData(id) {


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
    service.deletePostulados(id)
    service.delete(id) 
    changeData.value++ //siguientes cambios reactivos
    focusInput()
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
ano.value = foundData[0].Ano
mes.value = foundData[0].Mes 
sucursal.value = foundData[0].IdSucursalReg
cargo.value = foundData[0].IdCargoReg
$('#cargo').val(cargo.value).trigger('change');
cantidad.value = foundData[0].Cantidad
BdEdit.value = id
focusInput()
}

const focusInput = () => {
      myInput.value.focus();
    };


Select2()

$(document).ready(function() {
    $('#cargo').on('change', function() {
        var valorSeleccionado = $(this).val()
        cargo.value = valorSeleccionado

      });

    });


// window.onload = function() {
//     // Obtener el año actual
//     var anoActual = new Date().getFullYear();

//     // Obtener el elemento select por su id
//     var select = document.getElementById('ano');

//     // Añadir las opciones al select
//     for (var i = anoActual; i >= 2020; i--) {
//         var option = document.createElement('option');
//         option.value = i;
//         option.text = i;
//         select.appendChild(option);
//     }
// }


function searchRecord(){

  const foundData = Bd.value.filter(data => data.Ano == ano.value && data.Mes == mes.value && data.IdSucursalReg == sucursal.value && data.IdCargoReg == cargo.value  )
  if (foundData.length > 0)  return true
 
}
    
</script>

 
<template>


<div class="bg-light rounded h-100 p-4">
        <h6 class="mb-4 text-uppercase">Contactados</h6>
                  <form v-on:submit.prevent="dataForm">  


                          <div class="mb-3">
                                <label for="ano" class="form-label">Año*</label>
                                <select class="form-select" ref="myInput" id="ano" required  aria-label="Floating label select example" v-model="ano">
                                <option value="">Seleccione una opción</option>
                                </select>
                          </div>


                            <div class="mb-3">
                                  <label for="mes" class="form-label">Mes*</label>
                                  <select v-model="mes" class="form-select">
                                  <option value=''>Seleccione una opción</option>
                                  <option v-for="mes in initializeMeses()" :key="mes" :value="mes">{{ mes }}</option>
                                  </select>
                          </div>

                          <div class="mb-3">
                                <label for="sucursal" class="form-label">Sucursal*</label>
                                <select class="form-select" id="sucursal" required  aria-label="Floating label select example" v-model="sucursal">
                                <option value="">Seleccione una opción</option>
                                <option v-for="Sucursal in BdSucursales" :key="Sucursal.Id" :value="Sucursal.Id">{{ Sucursal.Nombre }}</option>
                                </select>
                          </div>


                          <div class="mb-3">
                                <label for="cargo" class="form-label">Cargo*</label>
                                <select class="form-select js-example-basic-single "  id="cargo" required  aria-label="Floating label select example" v-model="cargo">
                                <option value="">Seleccione una opción</option>
                                <option v-for="cargos in BdCargoVacante" :key="cargos.Id" :value="cargos.Id">{{ cargos.Nombre }}</option>
                                </select>
                          </div>


                            <!-- Text input -->
                            <div class="form-outline mb-4">
                              <input type="text" id="cantidad" style="background-color: rgb(35, 36, 36); width: 20%;" required v-model="cantidad" class="form-control form-control-lg" />
                              <label class="form-label" for="cantidad">Cantidad Contactados*</label>
                            </div>

                      



                            <input type="submit" :class="['btn m-2', operation=='Registrar' ? 'btn-submit' : 'btn-success']"  v-bind:value="operation" />
                            <input type="button" @click="clearFields" class="btn btn-clear m-2" v-bind:value="operationReset" />
                           <p class="required-field text-wrap">(*) Campos Obligatorios</p>
                   </form>         
                           
</div>

  <hr />

  <div>
    <div v-if="loading"> <Spinner /></div>
    <DataTableComponent 
    :bd = Bd
    :Columns = columns
    @sayUpdate="editData" 
    @sayDelete="deleteData"
    />
  </div>


</template>


<style scoped>

.required-field {
  color: red;
  font-size: small;
}

</style>