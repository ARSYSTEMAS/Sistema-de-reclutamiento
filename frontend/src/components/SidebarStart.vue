<script setup>
import { onMounted, ref} from "vue"
import NavbarStart from './NavbarStart.vue'
import Menu from "@/services/Menu"
import AuthService from "@/services/AuthServices"
import ServiceNotificaciones from "../services/NotificacionesService"


const serviceNotificaciones = new ServiceNotificaciones()
const BdNotificaciones   = serviceNotificaciones.getFuentesData()

let listaNotificaciones = ref()
let countList = ref()
let intervalId;


const menuMaestros = new Menu()
const BdMaestros   = menuMaestros.getFuentesData()

const menuProcesos = new Menu()
const BdProcesos   = menuProcesos.getFuentesData()

const menuReportes = new Menu()
const BdReportes   = menuReportes.getFuentesData()

const service = new AuthService()
const Bd   = service.getFuentesData()

const objUser =  $cookies.get('auth')
const userName = objUser.user




onMounted ( async () => {
  await service.GetDataUser(userName)
  await menuMaestros.GetMenuListUser(Bd.value[0]?.Id,'M') // menu de Maestros
  await menuProcesos.GetMenuListUser(Bd.value[0]?.Id,'P') // menu de Procesos
  await menuReportes.GetMenuListUser(Bd.value[0]?.Id,'R') // menu de Reportes

  await serviceNotificaciones.notificaciones()
  listaNotificaciones.value = BdNotificaciones.value.filter(data => data.EmailUser == userName)
  listaNotificaciones.value.sort((a, b) => b.Id - a.Id);
  countList.value = listaNotificaciones.value.filter(data => data.Estatus == 'LN')

})


</script>


<template>


    <!-- Sidebar Start -->
    <div class="container-xxl position-relative bg-white d-flex p-0 ">
        <div class="sidebar pe-4 pb-3 ">
            <nav class="navbar bg-light navbar-light">
                <div style="width: 100%;" >
            <img src="../assets/img/logo_daka.png" class="img-fluid img-thumbnail mx-auto d-block"  lt="Logo Daka"  style="width: 150px; height: 150px; cursor: pointer;">
                </div>
               <div class="navbar-nav w-100 mt-4" style="background-color:#f9f7f3;"> 
                
                
                    <div class="nav-item dropdown">
                        <a href="#" class="nav-link dropdown-toggle" data-bs-toggle="dropdown"><i class="bi bi-menu-button-fill"></i>Tablas Maestros</a>
                        <div class="dropdown-menu bg-transparent border-0">
                           <div v-for="(row, index) in BdMaestros" :key="index">
                            <router-link :to="{ name: row.NombreRouter}" class="dropdown-item small  mb-0"><i :class="row.IconoMenu"></i>{{ row.NombreMenu}}</router-link>
                           </div>
                        </div>
                    </div>


                    <div class="nav-item dropdown">
                        <a href="#" class="nav-link dropdown-toggle" data-bs-toggle="dropdown"><i class="bi bi-menu-button-fill"></i>Procesos</a>
                        <div class="dropdown-menu bg-transparent border-0">
                           <div v-for="(row, index) in BdProcesos" :key="index">
                            <router-link :to="{ name: row.NombreRouter}" class="dropdown-item nav-item nav-link small  mb-0"><i :class="row.IconoMenu"></i> <span v-if="(row.NombreMenu ===  'Bandeja Solicitudes' || row.NombreMenu ===  'Gestionar Solicitudes') && countList?.length" class="badge rounded-pill badge-notification bg-danger">{{ countList?.length  }}</span> {{ row.NombreMenu}}</router-link>
                           </div>
                        </div>
                    </div>

                    <div class="nav-item dropdown">
                        <a href="#" class="nav-link dropdown-toggle" data-bs-toggle="dropdown"><i class="bi bi-menu-button-fill"></i>Reportes</a>
                        <div class="dropdown-menu bg-transparent border-0">
                           <div v-for="(row, index) in BdReportes" :key="index">
                            <router-link :to="{ name: row.NombreRouter}" class="dropdown-item nav-item nav-link small  mb-0"><i :class="row.IconoMenu"></i>{{ row.NombreMenu}}</router-link>
                           </div>
                        </div>
                    </div>
                </div> 
            </nav>
        </div>
    </div>
  
        <!-- Sidebar End -->

    <NavbarStart />
             

</template>


<style scoped>

.navbar-nav{

    background-color: #f9f7f3 !important;
}

.bg-light{

background-color: #f9f7f3 !important;

}
</style>