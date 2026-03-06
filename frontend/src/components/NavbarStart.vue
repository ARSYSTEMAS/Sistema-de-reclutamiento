<script setup>
import { RouterLink, RouterView } from 'vue-router'
import {onMounted, ref, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import Swal from "sweetalert2";
import AuthService  from '../services/AuthServices'
import ServiceNotificaciones from "../services/NotificacionesService"
import FormatearFecha from '../composables/formatearFecha'
import ObtenerFecha from '../composables/obtenerFecha'

import IsActiveUuid from '../composables/isActiveUuid'
import UuidService from "../services/GenerateUUID"

import { state } from '@/store/previosRoute';

const Auth = new AuthService()
const Uuid_Service = new UuidService()

const objUser =  $cookies.get('auth')
const userName = objUser.user
const uuid = objUser.uuid

const Bd = Auth.getFuentesData()

const router = useRouter()

let notificationSistem = ref('')

const serviceNotificaciones = new ServiceNotificaciones()
const BdNotificaciones   = serviceNotificaciones.getFuentesData()

const showBanner = ref(true)

let setIsAuthenticated =  false

let listaNotificaciones = ref()
let countList = ref()
let intervalId;
const usersFind = ref(false)
const userTime = ref(180000) //3 minutos
const flagColorNoLeido = 'cursor: pointer; background: #5691c8; color:white;'
const flagColorLeido  = 'cursor: pointer; background: white;'

  const handleLogout = () => {

    Swal.fire({
      icon: 'question',
      title: 'Cerrar Sesión',
      text: '¿Estás seguro de que quieres cerrar sesión?',
      showCancelButton: true,
      confirmButtonText: 'Yes',
    }).then(result => {
      if (result.value) {
        Swal.fire({
          timer: 1500,
          showConfirmButton: false,
          willOpen: () => {
            Swal.showLoading();
          },
          willClose: () => {
            //localStorage.setItem('is_authenticated', false);
           $cookies.remove('auth')

           //eliminamos la sessionActiva
           Uuid_Service.uuIdPut(uuid,userName)
           window.location.reload();
          },
        });
      }
    });
  };


  onMounted ( async () => {
  
   setIsAuthenticated = objUser ? await IsActiveUuid(objUser.uuid) : false

  await Auth.GetDataUser(userName)
  await serviceNotificaciones.notificaciones()
  listaNotificaciones.value = BdNotificaciones.value.filter(data => data.EmailUser == userName)
  listaNotificaciones.value.sort((a, b) => b.Id - a.Id);
  countList.value = listaNotificaciones.value.filter(data => data.Estatus == 'LN')

  notificationSistem = BdNotificaciones.value.filter(data => data.IdNum == 1010101)

  refrescarPagina()
})

onUnmounted(() => {

      clearInterval(intervalId);
});

 


const refrescarPagina = () => {
    
      const users = ['psicologia@tiendasdaka.com','medica@tiendasdaka.com'];

      // if (countList.value?.length > 0){
      //   users.push(userName);
      // } 

      usersFind.value = users.includes(userName);
      usersFind.value ? userTime.value : userTime.value = 600000 // 10 minutos

      let intervalId = null;

      // Eventos para reiniciar el intervalo
      window.addEventListener('mousemove', resetInterval);
      window.addEventListener('keypress', resetInterval);

      // Iniciar el intervalo por primera vez
      resetInterval();
};

const resetInterval = () => {
        if(intervalId) {
          clearInterval(intervalId);
        }
       // if(usersFind.value) { //actualiza la pagina siempre y cuando los usuarios sean los arriba indicados
         
          intervalId = setInterval(() => {
            location.reload();
          }, userTime.value); 
       // }
      };


function readNotification(id,idNum){

      const formData = {
              Id: id,
              Estatus: 'L',
              UsrCrea: userName,
              FecCrea: ObtenerFecha()                  
              }


      if (countList.value.length){
          serviceNotificaciones.UpdateNotificacion(formData)
      }

      let routeData = {
      name: 'detailSolicitudes',
      params: { id: idNum }
      };

      router.replace(routeData).then(() => {

      window.href = router.currentRoute.value.fullPath
      location.reload();
      });

      //router.replace({ name: 'detailsNotification' ,params:{id:idDakaPrecio} })


}

function deleteNotification(id, idNum){

 serviceNotificaciones.delete(id)

const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
  didClose: () => {
      let routeData = {
            name:  usersFind ? state.previousRoute === '/gestionarSolicitudes' ? 'gestionarSolicitudes' :'bandejasolicitudes' :'gestorsolicitudes',
            params: { }
            };

            router.replace(routeData).then(() => {

            window.href = router.currentRoute.value.fullPath
            location.reload();
            });
  }
});

Toast.fire({
  icon: "success",
  title: "Notificación Eliminada"
});

}

function close(){

  showBanner.value = false
}

 // Iniciar el intervalo por primera vez
 resetInterval();

 window.addEventListener('unload', function (e) { //Ejecuta cuando cierra el navegador
  
  //eliminamos la sessionActiva
 // Uuid_Service.uuIdPut(uuid,userName)

});

</script>

<template>

         <!-- Content Start -->
         <div class="content">
            <!-- Navbar Start -->
            <nav class="navbar navbar-expand bg-light  navbar-light sticky-top px-4 py-0" >
                <a href="index.html" class="navbar-brand d-flex d-lg-none me-4">
                    <h2 class="text-primary mb-0"></h2>
                </a>
                
                <div class="navbar-nav align-items-center ms-auto">
                  
                  <div v-if="setIsAuthenticated" class="nav-item dropdown">
                      <a href="#" class="nav-link dropdown-toggle" data-bs-toggle="dropdown" >
                          <span v-if="countList?.length"  class="badge rounded-pill badge-notification bg-danger">{{ countList?.length  }}</span>

                          <span class="d-none d-lg-inline-flex"> Notificaciones</span>
                      </a>
                      <div class="dropdown-menu  dropdown-menu-end bg-light border-0 rounded-0 rounded-bottom m-0" style="max-height: 400px; overflow-y: auto;">
                        <li v-for="item in listaNotificaciones" :style=" item.Estatus == 'LN' ? flagColorNoLeido : flagColorLeido" class="dropdown-item border-bottom">
                        <p  class="d-flex justify-content-between" >
                                  <div class="d-flex flex-row">
                                      <div class="pt-1" @click="readNotification(item.Id,item.IdNum)">
                                          <p class="fw-bold mb-0">{{item.Mensaje}}</p>
                                          <p class="small ">{{item.DetalleMensaje}}</p>
                                      </div>
                                  </div>
                              <div class="pt-1">
                                  <p class="small p-1" style="color: black;">{{ FormatearFecha(item.Fecha)}}</p>
                                  <span class="badge bg-danger float-end" title="Eliminar Notificación"><a style="cursor: pointer;" @click="deleteNotification(item.Id,item.IdNum)"><i class="bi bi-x-circle-fill"></i></a></span>
                              </div>

                            </p>
                      </li>
                      </div>
                  </div> 




                    <div class="nav-item dropdown">
                        <a href="#" class="nav-link dropdown-toggle" data-bs-toggle="dropdown">
                            <!-- <img class="rounded-circle me-lg-2" src="../assets/img/user.jpg" alt="" style="width: 40px; height: 40px;"> -->
                            <span class="d-none d-lg-inline-flex text-uppercase">{{ Bd[0]?.Nombre }}</span>
                        </a>
                        <div class="dropdown-menu dropdown-menu-end bg-light border-0 rounded-0 rounded-bottom m-0">
                            <router-link :to="{ name: 'profile'}" class="dropdown-item"><i class="bi bi-caret-right-fill"></i>Mi Perfil</router-link>
                            <a href="#" class="dropdown-item" @click="handleLogout">Salir</a>
                        </div>
                    </div>
                </div>
            </nav>
            <!-- Navbar End -->


            <!-- Main -->
            <div class="container-fluid pt-4 px-4">
                <RouterView />
            </div>
            <!-- Main -->
         </div>

          <!-- NOTIFICACION ADMIN -->

    <div v-if="notificationSistem.length >= 1 && showBanner" class="fixed-bottom">
        <div class="container" >
            <div class="row justify-content-between align-items-center" style="background-color:red;">
          
                <div class="col-auto">
                  <p class="text-white">{{   notificationSistem[0]?.Mensaje }}</p>
                </div>
                <div class="col-auto">
                  <button class="btn btn-primary" @click="close()">Quitar</button>
                </div>
            </div>
        </div>
    </div>

</template>



<style scoped>

.bg-light{

background-color: #f9f7f3 !important;
box-shadow: 0.5 1px 4px rgb(0, 0, 0 , 0.5);
background-color: #f9f7f3;

}
	
</style>