<script setup>
import { onMounted, ref} from "vue"
import Swal from "sweetalert2"
import Menu from "@/services/Menu"
import {useRoute} from 'vue-router'
import Spinner from '../components/Spinner.vue'
import { useRouter } from 'vue-router';
import ObtenerFecha from '../composables/obtenerFecha';

let objIdMenuUser  = ref([])
const service = new Menu()
const todoMenu   = service.getFuentesData()

const menuUserService = new Menu()
const menuUser = menuUserService.getFuentesData()

const IduserData = ref()
const route = useRoute()
const router = useRouter()
IduserData.value = route.params.id
let loading = ref(true)

const objUser =  $cookies.get('auth')
const userName = objUser.user

const checkedNames = ref([])

onMounted ( async () => {

  await service.allTodoMenu()
  await menuUserService.MenuListUser(IduserData.value)
  loading.value = false
  //obtengo el Id de los Menu que tiene asignado el usuario
  objIdMenuUser.value = menuUser.value.map(item => item.IdMenuSir);

})

function configurateMenu(event){

  event.preventDefault()
  let istMenu = null
  const inputMenu = event.target.getElementsByTagName('input');

  for (const menu of inputMenu ){

    istMenu = objIdMenuUser.value.includes(Math.floor(menu.value))

    const IsChecked = menu.checked

    const formData = {
       IdMenusir: menu.value,
       CodigoMenu: 'MENU-000',
       IdUser:IduserData.value,
       UsrCrea: userName,
       FecCrea: ObtenerFecha(),
      }

      if(IsChecked && !istMenu){

      //Aqui Guardamos en el Backend
      service.addMenu(formData)

     }else{

      if(!IsChecked && istMenu){
      //Aqui eliminamos en el Backend
      service.delMenu(formData)
      }
    }

  }

  Swal.fire({
          position: 'top-end',
          icon: 'success',
          title: 'Menu Configurados',
          showConfirmButton: false,
          timer: 1500
          })
          RefreshData()
 
} 

function RefreshData(){

setTimeout(() => {
  window.location.reload()
}, "2000");


}


function back(){

router.go(-1)
}

</script>

<template>


    <div class="row d-flex justify-content-center align-items-center h-100">
      <div class="col">
        <div class="card" id="list1" style="border-radius: .75rem; background-color: #eff1f2;">
          <div class="card-body py-4 px-4 px-md-5">

            <p class="h1 text-center mt-3  pb-3 text-dark">
              <i class="bi bi-menu-app"></i>
              <u> Menú de administración</u>
            </p>
          <form id="msform" v-on:submit.prevent="configurateMenu"> 
            <div class="pb-2">
              <div class="card">
                <div class="card-body">
                  <div v-if="loading"> <Spinner /></div>
                    <div class="form-check form-switch" v-for="(row, index) in todoMenu" :key="index">
                        <input class="form-check-input"  type="checkbox" :name=row.NombreRouter  :value=row.Id :checked = objIdMenuUser.includes(row.Id) >
                        <label class="form-check-label" for="flexSwitchCheckDefault">{{ row.NombreMenu  }} </label>
                    </div>
                  </div>
                </div>
              </div>
              <button type="submit" class="btn btn-primary">Configurar Menú</button>
              <button type="button" @click="back" class="btn btn-outline-primary  ms-1"> <i class="bi bi-skip-backward"></i> Volver</button>  
              </form>
             
            <hr class="my-4">



          </div>
        </div>
      </div>
    </div>

</template>

<style scoped>

#list1 .form-control {
  border-color: transparent;
}
#list1 .form-control:focus {
  border-color: transparent;
  box-shadow: none;
}
#list1 .select-input.form-control[readonly]:not([disabled]) {
  background-color: #fbfbfb;
}

</style>