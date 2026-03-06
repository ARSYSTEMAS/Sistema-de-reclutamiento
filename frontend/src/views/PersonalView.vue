<script setup>
import { onMounted, ref, watch, computed } from "vue"
import Swal from "sweetalert2"
import initializeDataTable from '../composables/myTable';
import ObtenerFecha from '../composables/obtenerFecha';
import DataTableComponent from '../components/DataTable.vue'
import Service from "../services/PersonalGh"
import ButtonFormAdd from "../components/ButtonFormAdd.vue"
import ButtonFormClear from "@/components/ButtonFormClear.vue"
import Countries from "../components/Select/ListCountries.vue"
import States from "../components/Select/ListStates.vue"
import ListCities from "@/components/Select/ListCities.vue";
import ServiceForeignInquiries from "../services/ForeignInquiries"


const service = new Service()
const Bd = service.getFuentesData()
const columns = service.getFuentesColumn()

const serviceState = new ServiceForeignInquiries()
const BdStates = serviceState.getFuentesData()

const serviceCitie = new ServiceForeignInquiries()
const BdCities = serviceCitie.getFuentesData()

const operation = ref('Registrar')
const operationReset = ref('Limpiar')
const classOperation = ref('btn m-2')
const classOperationReset = ref('btn btn-clear m-2')

const myInput = ref(null)
const cedula = ref('')
const nombre = ref('')
const apellido = ref('')
const telefono = ref()
const direccion = ref('')
const ciudad = ref('')
const estado = ref('')
const pais = ref('')
const estatus = ref('')
let loading = true

const BdEdit = ref(null)  //identifica el reg a actualizar

const objUser = $cookies.get('auth')
const userName = objUser.user
const token = objUser.token

let changeData = ref(0)

onMounted(async () => {
  await service.fetchAllForeign(token)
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

function RefreshData() {

  window.location.reload()

}

function addData(event) {

  event.preventDefault()

  if (!cedula.value || !nombre.value || !apellido.value) {

    return Swal.fire({
      icon: "error",
      title: "Error!",
      text: "Todos los campos son requeridos",
      showConfirmButton: true,
    });
  }


  if (BdEdit.value == null) {

    const formData = {
      Cedula: cedula.value,
      Nombre: nombre.value,
      Apellido: apellido.value,
      Telefono: telefono.value,
      Direccion: direccion.value,
      Ciudad: ciudad.value,
      Estado: estado.value,
      Pais: pais.value,
      Estatus: estatus.value,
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
          Cedula: cedula.value,
          Nombre: nombre.value,
          Apellido: apellido.value,
          Telefono: telefono.value,
          Direccion: direccion.value,
          Ciudad: ciudad.value,
          Estado: estado.value,
          Pais: pais.value,
          Estatus: estatus.value,
          FecAct: new Date().toLocaleDateString(),
          UsrAct: userName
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
      //     RefreshData()
    }
  });
}


async function editData(id) {
  operation.value = 'Actualizar Datos'
  operationReset.value = 'Cancelar'
  const foundData = Bd.value.filter(data => data.Id == id)
  cedula.value = foundData[0].Cedula
  nombre.value = foundData[0].Nombre == 'null' ? '' : foundData[0].Nombre
  apellido.value = foundData[0].Apellido == 'null' ? '' : foundData[0].Apellido
  telefono.value = foundData[0].Telefono == 'null' ? '' : foundData[0].Telefono
  direccion.value = foundData[0].Direccion == 'null' ? '' : foundData[0].Direccion

  pais.value = foundData[0].Cod_Pais == 'null' ? '' : foundData[0].Cod_Pais
  $('#countries').val(pais.value).trigger('change');


  estado.value = foundData[0].Cod_Estado == 'null' ? '' : foundData[0].Cod_Estado
  await serviceState.states(pais.value)
  $('#states').val(estado.value).trigger('change');

  ciudad.value = foundData[0].Cod_Ciudad == 'null' ? '' : foundData[0].Cod_Ciudad
  await serviceCitie.cities(pais.value, estado.value)
  $('#cities').val(ciudad.value).trigger('change');

  estatus.value = foundData[0].Estatus == 'null' ? '' : foundData[0].Estatus
  BdEdit.value = id
  focusInput()
}


function clearFields() {

  cedula.value = ''
  nombre.value = ''
  apellido.value = ''
  telefono.value = ''
  direccion.value = ''
  ciudad.value = ''
  $('#cities').val("").trigger('change')
  estado.value = ''
  $('#states').val("").trigger('change')
  pais.value = ''
  $('#countries').val("").trigger('change')
  estatus.value = ''
  BdEdit.value = null
  operation.value = 'Registrar'
  operationReset.value = 'Limpiar'
  focusInput()
}

const focusInput = () => {
  myInput.value.focus();
};


function searchPersonal() {


  const FindData = Bd.value.filter(data => data.Cedula == cedula.value)

  if (FindData.length == 1 && BdEdit.value == null) {

    cedula.value = ''
    focusInput()
    return Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: `El Personal (GH) con la cédula Nro:${FindData[0].Cedula} ya se encuentra registrado`,
    })



  }

}


async function valueCountries(value) {

  pais.value = value //lleno el valor
  await serviceState.states(pais.value)

}

async function valueState(value) {

  estado.value = value //lleno el valor
  await serviceCitie.cities(pais.value, estado.value)

}


const valueCities = (value) => ciudad.value = value

</script>

<template>

  <div class="bg-light rounded h-100 p-4">
    <h6 class="mb-4 text-uppercase">Personal de Gestión Humana</h6>
    <form v-on:submit.prevent="addData">

      <div class="mb-3">
        <label for="cedula" class="form-label">Cédula<span style="color: red;">*</span></label>
        <input type="number" id="cedula" ref="myInput" class="form-control" @blur="searchPersonal" required
          aria-describedby="cedulaHelp" v-model="cedula">
      </div>


      <div class="mb-3">
        <label for="nombre" class="form-label">Nombre<span style="color: red;">*</span></label>
        <input type="text" id="nombre" class="form-control" required pattern="[A-Za-z ]+"
          title="Por favor, ingrese solo letras" aria-describedby="nombreHelp" v-model="nombre">

      </div>

      <div class="mb-3">
        <label for="nombre" class="form-label">Apellido<span style="color: red;">*</span></label>
        <input type="text" id="apellido" class="form-control" required pattern="[A-Za-z ]+"
          title="Por favor, ingrese solo letras" aria-describedby="apellidoHelp" v-model="apellido">

      </div>

      <div class="mb-3">
        <label for="telefono" class="form-label">Teléfono</label>
        <input type="number" id="telefono" class="form-control" pattern="[0-9]+"
          title="Por favor, ingrese solo números enteros" aria-describedby="telefonoHelp" v-model="telefono">
      </div>

      <div class="mb-3">
        <label for="direccion" class="form-label">Dirección</label>
        <input type="text" class="form-control" id="direccion" aria-describedby="direccionHelp" v-model=direccion>
      </div>



      <div class="mb-3">
        <label for="pais" class="form-label">Pais<span style="color: red;">*</span></label>
        <component :is='Countries' @value="valueCountries" />
      </div>

      <div class="mb-3">
        <label for="estado" class="form-label">Estado<span style="color: red;">*</span></label>
        <component :is='States' :states=BdStates @value="valueState" />
      </div>


      <div class="mb-3">
        <label for="ciudad" class="form-label">Ciudad/Municipio<span style="color: red;">*</span></label>
        <component :is='ListCities' :cities=BdCities @value="valueCities" />
      </div>


      <div class="mb-3">
        <label for="estatus" class="form-label">Estatus<span style="color: red;">*</span></label>
        <select v-model="estatus" class="form-select">
          <option value=''>Seleccione una opción</option>
          <option value="Activa">Activa</option>
          <option value="Inactiva">Inactiva</option>
        </select>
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