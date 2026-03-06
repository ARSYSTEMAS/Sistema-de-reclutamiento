<script setup>
import { onMounted, ref, watch} from "vue"
import Swal from 'sweetalert2';
import initializeDataTable from '../composables/myTable';
import ObtenerFecha from '../composables/obtenerFecha';
import ServiceRegiones from "../services/Regiones"
import Service from "../services/Sucursales"
import DataTableComponent from '../components/DataTable.vue'
import ButtonFormAdd from "../components/ButtonFormAdd.vue"
import ButtonFormClear from "@/components/ButtonFormClear.vue"

import Countries from "../components/Select/ListCountries.vue"
import States from "../components/Select/ListStates.vue"
import ListCities from "@/components/Select/ListCities.vue";
import Obpl from "@/components/Select/ListObpl.vue";
import ServiceForeignInquiries from "../services/ForeignInquiries"

const service = new Service()
const Bd   = service.getFuentesData()
const columns = service.getFuentesColumn()

const operation = ref('Registrar')
const operationReset = ref('Limpiar')
const classOperation = ref('btn m-2')
const classOperationReset = ref('btn btn-clear m-2')

const serviceState = new ServiceForeignInquiries()
const BdStates = serviceState.getFuentesData()

const serviceCitie = new ServiceForeignInquiries()
const BdCities = serviceCitie.getFuentesData()


const codigo = ref()
const myInput = ref(null);
const nombre = ref(null)
const direccion = ref('')
const ciudad = ref('')
const estado = ref('')
const pais = ref('')
const region = ref('')
const obpl = ref('')


const actCodigo = ref(null)

const BdEdit = ref(null)  //identifica el reg a actualizar

const serviceRegiones = new ServiceRegiones()
const BdRegiones   = serviceRegiones.getFuentesData()
let loading = true

const objUser =  $cookies.get('auth')
const userName = objUser.user
const token = objUser.token
 
let changeData = ref(0)

onMounted ( async () => {
  await service.fetchAllForeign(token)
  await serviceRegiones.fetchAll(token)
  focusInput()
  initializeDataTable() 
  loading = false

})



watch(changeData, async (changeData, changeOld) => {
    loading = true
    try {
      await service.fetchAllForeign(token)
    } catch (error) {
      console.log('Error! Could not reach the API. ' + error)
    } finally {
      loading = false
    }

})


function RefreshData(){

 window.location.reload()

}


function addData(event){

event.preventDefault()
      
      if(!nombre.value){

        return Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Todos los campos con (*) son requeridos",
          showConfirmButton: true,
        });
      }
      
     if(BdEdit.value == null){

          const formData = {
          Nombre: nombre.value,
          Direccion: direccion.value,
          Ciudad: ciudad.value,
          Estado: estado.value,
          Pais: pais.value,
          IdRegion:region.value,
          BPLId:obpl.value,
          UsrCrea: userName,
          FecCrea: ObtenerFecha()
          }

          //Aqui Guardamos en el Backend
          service.fetchPost(formData)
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
            Nombre: nombre.value,
            Direccion: direccion.value,
            Ciudad: ciudad.value,
            Estado: estado.value,
            Pais: pais.value,
            IdRegion:region.value,
            BPLId:obpl.value,
            UsrAct: userName,
            FecAct: new Date().toLocaleDateString()
          }
          //Aqui Actualizamos en el Backend
          service.fetchPostUpdate(formData)  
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
    service.fetchPut(id) 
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

async function editData(id){
operation.value = 'Actualizar Datos'
operationReset.value = 'Cancelar'
const foundData = Bd.value.filter(data => data.Id == id)
nombre.value = foundData[0].Nombre
direccion.value = foundData[0].Direccion == 'null' ? '': foundData[0].Direccion

pais.value = foundData[0].Cod_Pais == 'null' ? '' : foundData[0].Cod_Pais
  $('#countries').val(pais.value).trigger('change');


estado.value = foundData[0].Cod_Estado == 'null' ? '' : foundData[0].Cod_Estado
await serviceState.states(pais.value)
$('#states').val(estado.value).trigger('change');


ciudad.value = foundData[0].Cod_Ciudad == 'null' ? '' : foundData[0].Cod_Ciudad
await serviceCitie.cities(pais.value, estado.value)
$('#cities').val(ciudad.value).trigger('change');


obpl.value = foundData[0].BPLId == 'null' ? '' : foundData[0].BPLId
  $('#obpl').val(obpl.value).trigger('change');

region.value = foundData[0].IdRegion
BdEdit.value = id
focusInput()
}


function clearFields(){
  
  nombre.value = ''
  direccion.value = ''
  ciudad.value= ''
  $('#cities').val("").trigger('change')
  estado.value= ''
  $('#states').val("").trigger('change')
  pais.value= ''
  $('#countries').val("").trigger('change')
  region.value =''
  obpl.value =''
  $('#obpl').val("").trigger('change')
  BdEdit.value = null
  operation.value = 'Registrar'
  operationReset.value = 'Limpiar'
  focusInput()
}

const focusInput = () => {
      myInput.value.focus();
    };



async function valueCountries(value) {

  pais.value = value //lleno el valor
  await serviceState.states(pais.value)

}

async function valueState(value) {

  estado.value = value //lleno el valor
  await serviceCitie.cities(pais.value, estado.value)

}

async function valueObpl(value) {

obpl.value = value //lleno el valor

}

const valueCities = (value) => ciudad.value = value
</script>

<template>

  <div class="bg-light rounded h-100 p-4">
    <h6 class="mb-4 text-uppercase">Sucursales</h6>
    <form v-on:submit.prevent="addData">

      <div class="mb-3">
        <label for="nombre" class="form-label">Nombre<span style="color: red;">*</span></label>
        <input type="text" ref="myInput" class="form-control" id="nombre" aria-describedby="NombreHelp" v-model=nombre
          required>
        <div id="nombrehelp" class="form-text"></div>
      </div>

      <div class="mb-3">
        <label for="pais" class="form-label">Región<span style="color: red;">*</span></label>
        <select class="form-select" id="region" required aria-label="Floating label select example" v-model="region">
          <option value=''>Seleccione una opción</option>
          <option v-for="region in BdRegiones" :key="region.Id" :value="region.Id">{{ region.Nombre }}</option>
        </select>
      </div>

      <div class="mb-3">
        <label for="direccion" class="form-label">Dirección</label>
        <input type="text" class="form-control" id="direccion" aria-describedby="direccionHelp" v-model=direccion>
        <div id="direccionhelp" class="form-text"></div>
      </div>

      <div class="mb-3">
        <label for="pais" class="form-label">Pais <span style="color: red;">*</span></label>
        <component :is='Countries' @value="valueCountries" />
      </div>

      <div class="mb-3">
        <label for="estado" class="form-label">Estado <span style="color: red;">*</span></label>
        <component :is='States' :states=BdStates @value="valueState" />
      </div>

      <div class="mb-3">
        <label for="ciudad" class="form-label">Ciudad/Municipio <span style="color: red;">*</span></label>
        <component :is='ListCities' :cities=BdCities @value="valueCities" />
      </div>

      <div class="mb-3">
        <label for="obpl" class="form-label">Sucursal asociada SAP/HANA</label>
        <component :is='Obpl' @value="valueObpl" />
      </div>


      <!-- <input type="submit" :class="['btn m-2', operation=='Registrar' ? 'btn-submit' : 'btn-success']"  v-bind:value="operation" />
                            <input type="button" @click="clearFields" class="btn btn-clear m-2" v-bind:value="operationReset" /> -->
      <ButtonFormAdd :clase=classOperation :operation=operation />

      <ButtonFormClear :clase=classOperationReset :operation=operationReset @clear=clearFields />
      <p class="required-field text-wrap">(*) Campos Obligatorios</p>
    </form>

  </div>

  <hr />



  <div>
    <DataTableComponent :bd=Bd :Columns=columns @sayUpdate="editData" @sayDelete="deleteData" />
    <!-- <table id="myTable" class="display">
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
    </table> -->
  </div>


</template>



<style scoped>

.required-field {
  color: red;
  font-size: small;
}

</style>
