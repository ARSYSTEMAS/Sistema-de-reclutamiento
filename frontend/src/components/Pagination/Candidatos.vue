<script setup>
import { computed, defineProps, ref, onMounted } from 'vue';
import SearchForm from './SearchForm.vue';
import ObtenerFecha from '../../composables/obtenerFecha';
import FormatearFecha from '../../composables/formatearFecha'
import Service from "../../services/Candidatos"
import Spinner from '../../components/Spinner.vue'
import Entorno from '@/composables/entorno'

const { RUTA_UPLOAD } = Entorno();

const URLDEFAULT = ref(RUTA_UPLOAD)

const service = new Service()
const Bd = service.getFuentesData()

const objUser = $cookies.get('auth')
const userName = objUser.user
const token = objUser.token


const elementForPage = ref(10)
const totalPagePagination = ref(1)
const totalRowPagination = ref(0)
const rangeSize = 15; // Cantidad de páginas a mostrar alrededor de la página actual
const actualPage = ref(1)

let loading = ref(false)

const searchFilter = ref('')
const radioFilter = ref('')
const statusFilter = ref([])


onMounted(() => {
    getDataPage(1)
    totalPage()

})


async function searchDataUniquePagination() {

    const where = {
        nroPage: 1,
        nroElementForPage: totalRowPagination.value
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
        item.Id == searchFilter.value ||
        searchWords.every(word => fullName.includes(word)) ||
        item.Telefono == searchFilter.value ||
        FormatearFecha(item.FecNacimiento) == searchFilter.value
        });

       if (items.length >= 1) {

            Bd.value = items;

       } else {

           Bd.value = [{
               "Nombre": "*** No se encontraron datos ***"
           }]
       }

    }else{
        searchDataPagination(actualPage.value, 10)
    }
}

async function searchDataPagination(actualPage, elementForPage) {

    const where = {
        nroPage: actualPage,
        nroElementForPage: elementForPage
    }

    await service.uniquePagination({ params: where, token: token }) // obtengo los datos paginados

    Bd.value = Bd.value["recordset"]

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
        nroElementForPage: elementForPage.value
    }
    const service_candidatos_all = new Service()
    await service_candidatos_all.allPagination({ params: where, token: token }) // obtengo los datos paginados
    const pagingsize = service_candidatos_all.getFuentesData()

    totalPagePagination.value = pagingsize.value["recordset"][0].totalPage
    totalRowPagination.value = pagingsize.value["recordset"][0].totalFiles

}

const getDataPage = async (numPage) => {

    actualPage.value = numPage

    await searchDataPagination(actualPage.value, elementForPage.value)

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

    radioFilter.value = filter

}

function handleFilterStatus(status) {

    if (statusFilter.value.includes(status)) {


        return statusFilter.value.splice(statusFilter.value.indexOf(status), 1);
    }

    return statusFilter.value.push(status)
}

const filteredItems = computed(() => {


    let items = Bd.value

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


    return items;

})

const emit = defineEmits(['sayDelete', 'sayUpdate'])

function buttonDelete(dataField) {
    emit("sayDelete", dataField)

}

function buttonUpdate(dataField) {

    emit("sayUpdate", dataField)

}

</script>


<template>



    <div v-if="loading">
        <Spinner />
    </div>
    <div class="container">

        <div class="row">

            <div class="d-grid gap-2 d-md-flex justify-content-md-end">

                <SearchForm @search="handleSearch" />
            </div>

        </div>

    </div>
    <div class="table-responsive">
        <table id="myTable" class="table align-middle table-striped  mt-1">
            <thead>
                <tr>
                    <th class="text-uppercase fw-bold">Foto</th>
                    <th class="text-uppercase fw-bold">Id</th>
                    <th class="text-uppercase fw-bold">Cedula</th>
                    <th class="text-uppercase fw-bold">Nombre</th>
                    <th class="text-uppercase fw-bold">Apellido</th>
                    <th class="text-uppercase fw-bold">Telefono</th>
                    <th class="text-uppercase fw-bold">Fec/Nacimiento</th>
                    <th class="text-uppercase fw-bold"></th>
                    <th class="text-uppercase fw-bold"></th>
                </tr>
            </thead>
            <tbody>

                <tr v-for=" row in filteredItems" :key="row.Id">
                    <td>
                        <div class="d-flex px-2 py-1">
                            <div v-if="!row.UrlFoto">
                                <img  src="../../assets/img/Profile-Candidato.png"
                                    class="avatar avatar-sm me-3 border-radius-lg" alt="user1">
                            </div>
                            <div v-else>
                                <img :src= URLDEFAULT+row.UrlFoto
                                    class="avatar avatar-sm me-3 border-radius-lg" alt="user1">
                            </div>
  
                        </div>
                    </td>

                    <td class="text-uppercase "> {{ row.Id }} </td>
                   
                    <td class="text-uppercase"> {{ row.Cedula }}</td>
                    <td class="text-uppercase"> {{ row.Nombre }}</td>
                    <td class="text-uppercase"> {{ row.Apellido }} </td>
                    <td class="text-uppercase"> {{ row.Telefono }} </td>
                    <td class="text-uppercase"> {{ FormatearFecha(row.FecNacimiento) }}</td>

                    <td v-if="row.Id > 0" class="justify-content-md-end">

                        <button class='btn btn-danger btn-circle' @click="buttonDelete(row?.Id)">
                            <i class="bi bi-trash" style="font-size:15px;" title="Eliminar"></i>
                        </button>
                    </td>

                    <td v-if="row.Id > 0" class="justify-content-md-end">
                        <button class='btn btn-primary btn-circle' @click="buttonUpdate(row?.Cedula)">
                            <i class="bi bi-arrow-clockwise" style="font-size:15px;" title="Actualizar"></i></button>
                    </td>

                </tr>
            </tbody>
        </table>
    </div>

    <!-- <nav aria-label="Page navigation example">
            <ul class="pagination justify-content-center">
                <li class="page-item"><a class="page-link" style="cursor: pointer;" @click="getDataPreviousPage">Anterior</a></li>
                <li v-for="pages in totalPagePagination" @click="getDataPage(pages)" class="page-item"
                    :class="isActive(pages)"><a class="page-link" style="cursor: pointer;">{{ pages }}</a></li>
                <li class="page-item"><a class="page-link" @click="getDataNextPage" style="cursor: pointer;">Siguiente</a></li>
            </ul>
        </nav> -->


    <nav aria-label="Page navigation example">
        <ul class="pagination justify-content-center">
            <li class="page-item"><a class="page-link" @click="getDataPreviousPage"
                    style="cursor: pointer;">Anterior</a></li>


            <li v-if="actualPage > 8" class="page-item" @click="getDataPage(1)"><a class="page-link"
                    style="cursor: pointer;">1</a>
            </li>
            <!-- <li v-if="actualPage > 15" class="page-item"><a class="page-link">*...</a>
                </li> -->


            <li v-for="page in pagesInRange" @click="getDataPage(page)"
                :class="['page-item', { active: isActive(page) }]">
                <a class="page-link" style="cursor: pointer;">{{ page }}</a>
            </li>


            <!-- <li v-if="actualPage < totalPagePagination - 2" class="page-item"><a class="page-link" style="cursor: pointer;">...</a>
                </li> -->
            <li v-if="actualPage < totalPagePagination" class="page-item" @click="getDataPage(totalPagePagination)">
                <a class="page-link" style="cursor: pointer;">{{ totalPagePagination }}</a>
            </li>

            <li class="page-item"><a class="page-link" @click="getDataNextPage" style="cursor: pointer;">Siguiente</a>
            </li>
        </ul>
    </nav>



</template>

<style scoped>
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
