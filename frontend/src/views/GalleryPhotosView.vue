<script setup>
import { onMounted, ref, computed} from "vue"
import Service from "../services/Candidatos"
import Spinner from '../components/Spinner.vue'
import Entorno from '../composables/entorno'
import DetailEntrevistas from '../components/DetailEntrevistas'

const { RUTA_UPLOAD, RUTA } = Entorno();
const UrlDefault = RUTA_UPLOAD

const service = new Service()
const bd   = service.getFuentesData()

const modalButton = ref() 
let loading = ref(true)

const cedula = ref(null)
const cedulaSearch = ref(null)
const copyData = ref(null)

const computed_cedula = computed( () => cedula.value)

onMounted ( async () => {
  await service.fetchAll()
  copyData.value=[...bd.value]

  bd.value.sort((a,b) => b.Id - a.Id)

  bd.value.sort((a, b) => {
    if (a.UrlFoto === null && b.UrlFoto !== null) {
        return 1;
    } else if (a.UrlFoto !== null && b.UrlFoto === null) {
        return -1;
    } else {
        return 0;
    }
  });





  loading.value = false

})


function ButtonModal(){ 

const event = new MouseEvent('click', {
  view: window,
  bubbles: true,
  cancelable: true
})

modalButton.value.dispatchEvent(event)
}


function Search_Id(id){

  cedula.value = id

  ButtonModal()
}

function clear(){

  cedula.value = null

}

function search(){

  if(cedulaSearch.value){
    bd.value = copyData.value.filter(data => data.Cedula == cedulaSearch.value)
  }else{
 
    bd.value = copyData.value
  }

}
</script>

<template>

    <!-- Buscador -->
            <nav class="navbar navbar-light bg-light">
              <div class="container-fluid">
                <form class="d-flex input-group w-auto">
                  <input
                    type="search"
                    class="form-control rounded"
                    v-model="cedulaSearch"
                    @change="search"
                    placeholder="Buscar por cédula"
                    aria-label="Search"
                    aria-describedby="search-addon"
                  />
                  <span class="input-group-text border-0" id="search-addon">
                    <i class="fas fa-search" style="cursor: pointer;"  @click="search"></i>
                  </span>
                </form>
              </div>
            </nav>

    <!-- Single item -->
    <div class="carousel-item active">
        <div v-if="loading"> <Spinner /></div>
      <div class="container">
        <div class="row">


          <div v-for="candidatos,index in bd" class="col-lg-4 d-none d-lg-block mt-2">
                <div class="card"> 
                    <div v-if="candidatos.UrlFoto" class="img-responsive">
                        <img
                            :src= UrlDefault+candidatos.UrlFoto
                            alt="Foto Candidato" class="div-img"
                        />
                    </div>

                    <div v-else class="imgresponsive">
                    <img src="../assets/img/Profile-Candidato.png" id="previa" alt="foto" class="img-fluid foto ">
                    </div>
                    <button class="btn btn-success" @click="Search_Id(candidatos.Cedula)" type="button">Ficha</button>
                    <div class="card-body">
                        <h5 class="card-title">{{'Nro:('+ index +')' + ' '+ candidatos.Nombre + ' '+ candidatos.Apellido }}</h5>
                        <p class="card-text">
                        {{ candidatos.Nacionalidad + candidatos.Cedula }}
                        </p>
                       
                    </div>
                </div>
         </div>

        </div>
      </div>
    </div>



<!-- Button trigger modal -->
<button type="button" class="btn btn-primary" hidden="true" ref="modalButton" data-bs-toggle="modal" data-bs-target="#staticBackdrop5">

</button>

<!-- Modal -->
<div class="modal top fade" id="staticBackdrop5" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true" data-bs-backdrop="true" data-bs-keyboard="true">
  <div class="modal-dialog modal-dialog-centered modal-xl">
    <div class="modal-content">

      <div class="modal-header">
        <h5 class="modal-title" id="exampleModalLabel">Listado de Entrevistas</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>

      <div v-if="computed_cedula" class="modal-body">

        <DetailEntrevistas 
        :Id = computed_cedula
        />
      </div>

      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" @click="clear()" data-bs-dismiss="modal">Cerrar</button>
      </div>

    </div>
  </div>
</div>
<!-- Modal -->
</template>

<style scoped>

.img-responsive{
  display: grid;
  grid-template-columns: 
  repeat(
    auto-fit,
    minmax(150px, 1fr)
  );

  gap: 32px;
}

.div-img{
  border-radius: 8px;
  width: 100%;
  height: 400px;
  box-shadow: 0px 0px 20px #000;
}
</style>