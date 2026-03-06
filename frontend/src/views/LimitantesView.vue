<script setup>
import { onMounted, ref,watch} from "vue"
import Swal from "sweetalert2"
import initializeDataTable from '../composables/myTable';
import Service from "../services/Limitantes"
import ObtenerFecha from '../composables/obtenerFecha';
import DataTableComponent from '../components/DataTable.vue'
import ButtonFormAdd from "../components/ButtonFormAdd.vue"
import ButtonFormClear from "@/components/ButtonFormClear.vue"

const service = new Service()
const Bd   = service.getFuentesData()
const columns = service.getFuentesColumn()

const operation = ref('Registrar')
const operationReset = ref('Limpiar')
const classOperation = ref('btn m-2')
const classOperationReset = ref('btn btn-clear m-2')

const myInput = ref(null);
const nombre = ref()
let loading = true

const BdEdit = ref(null)  //identifica el reg a actualizar

const objUser =  $cookies.get('auth')
const userName = objUser.user
const token = objUser.token

let changeData = ref(0)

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
  focusInput()
  initializeDataTable()
  loading = false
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
          text: "Todos los campos son requeridos",
          showConfirmButton: true,
        });
      }


         
     if(BdEdit.value === null){

          const formData = {
          Nombre: nombre.value,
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
//          RefreshData()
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
//    RefreshData()
  }
});
}

function editData(id){
operation.value = 'Actualizar Datos'
operationReset.value = 'Cancelar'
const foundData = Bd.value.filter(data => data.Id == id)
nombre.value = foundData[0].Nombre
BdEdit.value = id
focusInput()
}


function clearFields(){
  nombre.value = ''
  BdEdit.value = null
  operation.value = 'Registrar'
  operationReset.value = 'Limpiar'
  focusInput()

}

const focusInput = () => {
      myInput.value.focus();
    };


</script>


<template>
                    
    <div class="bg-light rounded h-100 p-4">
        <h6 class="mb-4 text-uppercase">Limitantes</h6>

<form v-on:submit.prevent="addData">    

       <div class="mb-3">
                <label for="nombre" class="form-label">Descripción<span style="color: red;">*</span></label>
                <input
                type="text"
                class="form-control"
                id="nombre"
                ref="myInput"
                required
                v-model="nombre"
                aria-describedby="nombreHelp"
          />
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


  <hr />


  <div>
    <DataTableComponent 
    :bd = Bd
    :Columns = columns
    @sayUpdate="editData" 
    @sayDelete="deleteData"
    />
    <!-- <table id="myTable" class="display table">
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
