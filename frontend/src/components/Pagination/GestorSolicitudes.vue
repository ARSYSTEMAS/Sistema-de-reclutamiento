<script setup>
import { computed, ref, onMounted, defineEmits, watch  } from 'vue';
import SearchForm from './SearchFormTwo.vue';
import ObtenerFecha from '@/composables/obtenerFecha';
import FormatearFecha from '@/composables/formatearFecha'
import Service from "@/services/GestorSolicitudes"
import Spinner from '@/components/Spinner.vue'
import Entorno from '@/composables/entorno'
import AuthService from "@/services/AuthServices"
import FilterRadiosTwo from './FilterRadiosTwo.vue';
import  ErrorConnectios from '@/composables/errorsConnection'
import { useBroadcastChannel } from '@/composables/useBroadcastChannel';
import Swal from "sweetalert2"
import DocumentacionService from '@/services/DocumentacionService'
import GestorSolicitudesService from '@/services/GestorSolicitudes'
import NotificacionesService from '@/services/NotificacionesService'
import axios from 'axios';

const serviceNotificaciones = new NotificacionesService()

const solicitudesService = new GestorSolicitudesService()

const serviceDocumentacion = new DocumentacionService()


const { receivedMessage } = useBroadcastChannel('gestor_solicitudes');


const { RUTA_UPLOAD, RUTA } = Entorno();

const emits = defineEmits(['viewReg','review','eye','open'])

const service = new Service()
const bd = service.getFuentesData()

//Filtro por Sede o sucursal
const Authservice = new AuthService()
const bdAuth   = Authservice.getFuentesData()

const objUser = $cookies.get('auth')
const userName = objUser.user
const token = objUser.token


const elementForPage = ref(10)
const totalPagePagination = ref(1)
const totalRowPagination = ref(0)
const rangeSize = 15; // Cantidad de páginas a mostrar alrededor de la página actual
const actualPage = ref(1)
const totalRowPage = ref()

let loading = ref(false)

const URLDEFAULT = ref(RUTA_UPLOAD)

const searchFilter = ref('')
const radioFilter = ref('')
const statusFilter = ref([])

const bandeja = userName === 'psicologia@tiendasdaka.com' || userName === 'medica@tiendasdaka.com' ? 1 : 0;

const classObjectStatus = {


    "ABIERTO":'badge badge-sm bg-gradient-warning',
    "CERRADO":'badge badge-sm bg-gradient-success',
    "medica@tiendasdaka.com": 'badge badge-sm bg-gradient-primary',
    "psicologia@tiendasdaka.com": 'badge badge-sm bg-gradient-danger',
}


onMounted( async () => {

    try {
    await Authservice.GetDataUser(userName)
    getDataPage(1)
    totalPage()
    } catch (error) {
        ErrorConnectios(null,error)
    }


})



async function searchDataUniquePagination() {

    const where = {
        nroPage: 1,
        nroElementForPage: totalRowPagination.value,
        user:userName,
        bandeja:bandeja
    }


    const service_candidatos_all = new Service()

    if (searchFilter.value != '') {

        loading.value = true
        await service_candidatos_all.uniquePagination({ params: where, token: token }) // obtengo los datos
        loading.value = false
        const bd_dataPagination = service_candidatos_all.getFuentesData()
       
        const items = bd_dataPagination.value["recordset"].filter(item => {
            
            const  searchWords = searchFilter.value.toUpperCase().split(' ');
            let fullName = `${item.Nombre} ${item.Apellido}`.toUpperCase()
            
            return item.Cedula == searchFilter.value ||
            searchWords.every(word => fullName.includes(word)) ||
            item.Estatus?.toUpperCase().includes(searchFilter.value?.toUpperCase()) ||
            item.Emisor?.toUpperCase().includes(searchFilter.value?.toUpperCase()) ||
            item.Telefono == searchFilter?.value ||
            FormatearFecha(item.FechaEmision) == searchFilter?.value
    });


        if (items.length >= 1) {

            bd.value = items;
            totalRowPage.value = items.length
        } else {

            bd.value = [{
                "Nombre": "*** No se encontraron datos ***"
            }]
        }

    } else {
        searchDataPagination(actualPage.value, 10, userName)
    }
}

async function searchDataPagination(actualPage, elementForPage) {

    const where = {
        nroPage: actualPage,
        nroElementForPage: elementForPage,
        user:userName,
        bandeja:bandeja
    }


    loading.value = true
    await service.uniquePagination({ params: where, token: token }) // obtengo los datos paginados
    loading.value = false
    bd.value = bd.value["recordset"]


}

const pagesInRange = computed(() => {
    let start = actualPage.value - Math.floor(rangeSize / 2);
    start = start < 1 ? 1 : start;
    let end = start + rangeSize - 1;
    end = end >= totalPagePagination.value ? totalPagePagination.value : end;
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
});

const totalPage = async () => {

    const where = {
        nroElementForPage: elementForPage.value,
        user:userName,
        bandeja:bandeja
    }
    const service_candidatos_all = new Service()
    loading.value = true
    await service_candidatos_all.allPagination({ params: where, token: token }) // obtengo los datos paginados
    loading.value = false
    const pagingsize = service_candidatos_all.getFuentesData()

    totalPagePagination.value = pagingsize.value["recordset"][0].totalPage
    totalRowPagination.value = pagingsize.value["recordset"][0].totalFiles
   
}

const getDataPage = async (numPage) => {

    actualPage.value = numPage
    loading.value = true
    await searchDataPagination(actualPage.value, elementForPage.value)
    loading.value = false
}

const isActive = (numPage) => {

    return actualPage.value === numPage ? 'active' : ''

}


const getDataPreviousPage = () => {

    if (actualPage.value > 1) {

        actualPage.value--

    }
    getDataPage(actualPage.value)



}


const getDataNextPage = () => {

    totalPage()

    if (actualPage.value < totalPagePagination.value) {

        actualPage.value++

    }
    getDataPage(actualPage.value)

}


function handleSearch(search) {

    searchFilter.value = search

    searchDataUniquePagination()

}

function handleFilterRadios(filter) {

    elementForPage.value = filter
    getDataPage(1)
    totalPage()

}

function handleFilterStatus(status) {

    if (statusFilter.value.includes(status)) {


        return statusFilter.value.splice(statusFilter.value.indexOf(status), 1);
    }

    return statusFilter.value.push(status)
}

const filteredItems = computed(() => {


    let items = bd.value

    switch (radioFilter.value) {

        case "today":

            items = items.filter(item => new Date(item.updated_at).getDate() === new Date().getDate());

            break;


        case "past":

            items = items.filter(item => new Date(item.updated_at).getDate() < new Date().getDate());

            break;
    }


    if (statusFilter.value.length) {

        items = items.filter(item => statusFilter.value.includes(item.status));
    }

    totalRowPage.value = actualPage.value * bd.value.length
    return items;

})

const viewReg = (id) =>  emits('viewReg',id);

const review = (id) => emits('review',id);

const eye = (id) => emits('eye',id);

const open = (id) => emits('open',id);

const formatNumber = (value) => { return new Intl.NumberFormat().format(value);}
 
async function deleteImage(name){

    const url = `${RUTA}/Documentacion/${name}`
    await axios.get(url).then(resp=>{
  
})
}


async function deleteData(id){

    Swal.fire({
    icon: "warning",
    title: "Estas Seguro?",
    text: "Esta accion es irreversible!",
    showCancelButton: true,
    confirmButtonText: "Yes, Eliminar!",
    cancelButtonText: "No, cancelar!",
    }).then(async (result) => {
    if (result.value) {

        const where = {
                    NumSolicitud:id
                };

     
        await serviceDocumentacion.unique({ params: where, token: token });
        const bd_service = serviceDocumentacion.getFuentesData()
        const name = bd_service.value[0]?.NombreDocumento

        //Aqui Eliminamos en el Backend la Solicitud
        await  solicitudesService.delete(id)  

        //Aqui Eliminamos en el Backend el expediente
       await  serviceDocumentacion.delete(id)  

        //Aqui Eliminamos en el Backend La Notificacion
        await serviceNotificaciones.delete(id)  

        //Aqui eliminamos el archivo
    //    await deleteImage(name)


        Swal.fire({
        icon: "success",
        title: "Eliminado!",
        text: "Solicitud Eliminada",
        showConfirmButton: false,
        timer: 1500,
        });

        getDataPage(1)
        totalPage()

    }
    });

}

 watch(receivedMessage, async (newMessage) => {


    const userName = objUser.user
    const token = objUser.token

    const where = {
        nroPage: actualPage.value,
        nroElementForPage: elementForPage.value,
        user:userName,
        bandeja:1
    }
    
    await service.uniquePagination({ params: where, token: token }) // obtengo los datos paginados
    bd.value = bd.value["recordset"]

    });
</script>


<template>

    <!-- <div v-if="receivedMessage">{{ refreshData }}</div> -->

    <div v-if="loading">
        <Spinner />
    </div>

    <div class="container">

        
        <FilterRadiosTwo 
            @filter="handleFilterRadios"
        />
        
        <div class="row">
            
            <div class="d-grid gap-2 d-md-flex justify-content-md-end">
                <SearchForm @search="handleSearch" />
            </div>

        </div>
    
    </div>
    
 
    <div class="table-responsive p-0">
        <table id="myTable" class="table align-items-center mb-0">
            <thead>
                <tr>
                    <th class="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">Candidato</th>
                    <th class="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-2">Numero Solicitud</th>
                    <th class="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">Estatus
                    </th>
                    <th class="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">Fecha
                        Emisión
                    </th>
                    <th v-if="bandeja === 1" class="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7"> Emisor</th>
                    <th v-else class="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7"> Receptor</th>
                    <th v-if="bandeja === 1" class="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7"></th>
                    <th v-if="bandeja === 1" class="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7"></th>
                    <th v-if="bandeja === 1" class="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7"></th>
                </tr>
            </thead>
            <tbody>

                <tr v-for=" row in filteredItems" :key="row.Id"  >

                    <td class="mouse" @click="viewReg(row.NumSolicitud)" >
                        <div class="d-flex px-2 py-1">
                            <div v-if="!row.UrlFoto">
                                <img  src="../../assets/img/Profile-Candidato.png"
                                    class="avatar avatar-sm me-3 border-radius-lg" alt="user1">
                            </div>
                            <div v-else>
                                <img :src= URLDEFAULT+row.UrlFoto
                                    class="avatar avatar-sm me-3 border-radius-lg" alt="user1">
                            </div>
                            <div class="d-flex flex-column justify-content-center">
                                   <h6 class="mb-0 text-sm">{{ row.Nombre }} {{ row.Apellido  }}</h6>
                                <div class="row g-2">
                                    <div class="col-auto"><p class="text-xs text-secondary mb-0">{{ row.Cedula }}</p></div>
                                    <div class="col-auto position-relative"><i class="bi bi-mouse2-fill" title="Haga clic aqui para abrir solicitud"></i> </div>
                                </div>
                                <p class="text-xs text-secondary mb-0">{{ row.Telefono }}</p>
                               
                            </div>
                        </div>
                    </td>

                    <td>
                        <p class="text-xs font-weight-bold mb-0">{{ row.NumSolicitud}}</p>
                    </td>

                    <td class="align-middle text-center text-sm">
                        <span :class=[classObjectStatus[row.Estatus]] >{{ row.Estatus }}</span>
                    </td>

                    <td class="align-middle text-center">
                        <span class="text-secondary text-xs font-weight-bold">{{row.FechaEmision}}</span>
                    </td>

                    <td v-if="bandeja === 1" class="align-middle text-center">
                        <span class="text-secondary text-xs font-weight-bold">{{row.Emisor}}</span>
                    </td>

                    <td v-else class="align-middle text-center">
                        <span :class=[classObjectStatus[row.Receptor]] >{{ row.Receptor }}</span>
                    </td>

                    <td v-if="bandeja === 1" class="align-middle text-center">
                        <button v-if="row.Estatus === 'CERRADO'" type="button" title="Revisar Respuesta" class="btn btn-info m-1 btn-xs" @click="review(row.Cedula)">R</button>
                    </td>

                    <td v-if="bandeja === 1" class="align-middle text-center">
                        <button v-if="row.NumSolicitud || row.Id" type="button" class="btn btn-success m-1 btn-xs" title="Ver Ficha" @click="eye(row.IdEntrevista)"><i class="bi bi-eye-fill"></i></button>
                    </td>

                    <td v-if="bandeja === 1" class="align-middle text-center">
                        <button v-if="row.Estatus === 'CERRADO'" type="button" title="Abrir Solicitud"
                        class="btn btn-primary m-1 btn-xs" @click="open(row.NumSolicitud)">A</button>
                    </td>

                    <td v-if="bandeja === 0 && row?.Estatus === 'ABIERTO'" class="align-middle text-center">
                        <button class='btn btn-danger btn-circle' title="Eliminar Registro" @click="deleteData(row.NumSolicitud)">  <i class="bi bi-trash" style="font-size:15px;"></i></button>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
    <div>{{`Mostrando ${(formatNumber(totalRowPage))} de ${formatNumber(totalRowPagination)} filas`}}</div>
    <nav aria-label="Page navigation example">
        <ul class="pagination justify-content-center">
            <li class="page-item"><a class="page-link" @click="getDataPreviousPage"
                    style="cursor: pointer;">Anterior</a></li>


            <li v-if="actualPage > 8" class="page-item" @click="getDataPage(1)"><a class="page-link"
                    style="cursor: pointer;">1</a>
            </li>

            <li v-for="page in pagesInRange" @click="getDataPage(page)"
                :class="['page-item', { active: isActive(page) }]">
                <a class="page-link" style="cursor: pointer;">{{ page }}</a>
            </li>


            <li v-if="actualPage < totalPagePagination" class="page-item" @click="getDataPage(totalPagePagination)">
                <a class="page-link" style="cursor: pointer;">{{ totalPagePagination }}</a>
            </li>

            <li class="page-item"><a class="page-link" @click="getDataNextPage" style="cursor: pointer;">Siguiente</a>
            </li>
        </ul>
    </nav>



</template>

<style scoped>

      
.mouse{
    cursor: pointer;
}

.text-secondary {
    color: #7b809a !important; }

.font-weight-bold {
    font-weight: 600 !important; }

.bg-gradient-success {
    background-image: linear-gradient(195deg, #66BB6A 0%, #43A047 100%);
}

.bg-gradient-secondary {
    background-image: linear-gradient(195deg, #747b8a 0%, #495361 100%);
}

.bg-gradient-primary {
    background-image: linear-gradient(195deg, #F3F6F9 0%, #143E8F 100%);
}

.bg-gradient-info {
  background-image: linear-gradient(195deg, #143E8F 0%, #F9F7F3 100%); }

.bg-gradient-warning {
  background-image: linear-gradient(195deg, #FFA726 0%, #FB8C00 100%); }

  .bg-gradient-danger {
  background-image: linear-gradient(195deg, #EF5350 0%, #E53935 100%); }

  .bg-gradient-light {
    background-image: linear-gradient(195deg, #EBEFF4 0%, #CED4DA 100%); }

.badge {
    display: inline-block;
    padding: 0.55em 0.9em;
    font-size: 0.75em;
    font-weight: 700;
    line-height: 1;
    color: #fff;
    text-align: center;
    white-space: nowrap;
    vertical-align: baseline;
    border-radius: 0.45rem;
}

.badge:empty {
    display: none;
}


.avatar {
    color: #fff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 1rem;
    border-radius: 50rem;
    height: 48px;
    width: 48px;
    transition: all .2s ease-in-out;
}

.avatar img {
    width: 100%;
}

.avatar+.avatar-content {
    display: inline-block;
    margin-left: 0.75rem;
}

.avatar.avatar-raised {
    margin-top: -24px;
}

.avatar.avatar-scale-up:hover {
    transform: scale(1.2);
}

.active .avatar.avatar-scale-up {
    transform: scale(1.2);
}

.avatar-sm {
    width: 36px !important;
    height: 36px !important;
    font-size: 0.875rem;
}

.avatar-sm.avatar-raised {
    margin-top: -18px;
}



.tooltip-container {
    position: relative;
    cursor: pointer;
    transition: all 0.2s;
}

.tooltip {
    position: absolute;
    top: 0;
    left: 30%;
    transform: translateX(-50%);
    padding: 0.3em 0.6em;
    opacity: 0;
    pointer-events: none;
    transition: all 0.3s;
    background: #212529;
    color: aliceblue;
    border-radius: 5px;
    width: 10em;
    text-align: center;
}

.tooltip::before {
    position: absolute;
    content: "";
    height: 0.6em;
    width: 0.6em;
    bottom: -0.2em;
    left: 50%;
    transform: translate(-50%) rotate(45deg);
    background: aliceblue;
    ;
}

.tooltip-container:hover .tooltip {
    top: -50%;
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    animation: shake 500ms ease-in-out forwards;
}

.tooltip-container:hover .text::before {
    top: 0;
}

.text-xxs {
    font-size: 11px;
    text-justify: auto;
}

.text-xs {
    font-size: 12px;
}
</style>
