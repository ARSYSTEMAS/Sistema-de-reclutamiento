<script setup>
import { ref, defineProps} from 'vue';
import axios from 'axios';
import Swal from "sweetalert2"
import Service from "../services/Entrevistas"
import ObtenerFecha from '../composables/obtenerFecha'
import Spinner from '../components/SpinnerTransparent.vue'
import Entorno from '../composables/entorno'

const { RUTA_UPLOAD, RUTA } = Entorno();


const props = defineProps({
        Id: {

         },
         Url: {

         }

})

const service = new Service()

const MyRefmessageFile = ref(null)

const fichero = ref(null)

const UrlDefault = RUTA_UPLOAD

const imagebase64URL = ref("")

const messageError = ref("")

const btnDisabled = ref(false)

const objUser =  $cookies.get('auth')
const userName = objUser.user

let loading = ref(false)

async function validarArchivo(event){
            
            loading.value = true 
            const image = document.querySelector('#previa');
            //const image = document.querySelector(".imgresponsive");
            var file=event.target?.files[0];
    
            //const allowedTypes=["application/pdf","application/docx","application/txt","image/jpg","image/jpeg","image/png","image/gif"];
            
            if (!validadPropertyImage(file)) {

              MyRefmessageFile.value.removeAttribute("hidden");
              fichero.value= null
              btnDisabled.value = true
            }else{

              MyRefmessageFile.value.setAttribute("hidden",true);
         
              const base64URL = await encodeFileAsBase64URL(file);
              // Anyado la ruta Base64 a la imagen
              imagebase64URL.value = base64URL;
              image.setAttribute('src', base64URL);
               fichero.value=file;
               btnDisabled.value = false
               loading.value = false

            }       
                   
}

function validadPropertyImage(file){

  const allowedTypes=["image/jpg","image/jpeg","image/png","image/JPG","image/JPEG","image/PNG"];
  const allowedSize=52428800;

  if (file?.size > allowedSize){
      messageError.value = 'El peso de la imagen no puede superar mas de 5Mb'
      return false
  }

  if (!allowedTypes.includes(file?.type)){
      messageError.value = 'Solo se aceptan archivos con extensiones jpg,jpeg,png'
      return false
  }

  return true
}



function formulario(Id){

  if(Id == null){
    
        MyRefmessageFile.value = null
        fichero.value =null
        imagebase64URL.value = ""
        messageError.value = ""

      const btnDisabled = ref(false)
          return Swal.fire({
                    icon: 'error',
                    title: '¡ATENCIÓN!',
                    text: `Error, no hay relacion con ninguna entrevista`,
                    })
  }

    const formData = new FormData()

    formData.append('file',fichero.value)

    const url = `${RUTA}/Uploads`

    axios.post(url,formData).then(resp=>{
          
    if(resp.status == 200){

     deleteImage()

      const filename = resp.data["file"].filename
      //guardamos el nombre del archivo en la Bases de Datos
      const formData = {
                    Id: Id,
                    UrlFoto:filename,
                    UsrAct: userName,
                    FecAct: ObtenerFecha()                  
                    }

      //Aqui Actualizamos en el Backend
     service.Upload(formData) 
      
     const swalWithBootstrapButtons = Swal.mixin({
                    customClass: {
                    confirmButton: 'btn btn-success',
                    cancelButton: 'btn btn-danger'
                    },
                    buttonsStyling: false
                    })


                    swalWithBootstrapButtons.fire(
                      'Foto Guardada!',
                      'La foto del candidato ha sido guardada ',
                      'success'
                    )              

    }else{

     return Swal.fire({
                    icon: 'error',
                    title: '¡ATENCIÓN!',
                    text: `No se guardo la foto`,
                    })
  
    }
   
  });
}

async function encodeFileAsBase64URL(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.addEventListener('loadend', () => {
            resolve(reader.result);
        });
        reader.readAsDataURL(file);
    });
};


function deleteImage(){

  const url = `${RUTA}/Uploads/${props?.Url}`
  axios.get(url).then(resp=>{
    
  })
}

</script>

<template>

<div class="card" style="border-radius: 15px;">
          <div class="card-body p-4">
            <div class="d-flex text-black">
              <div  class="card" style="background-color:#F9FAFB ; box-shadow: 0px 0px 5px 1px #aaaaaa;">
                <div v-if="loading" class="spinner"> <Spinner /></div>
                <div v-if="Url" class="imgresponsive">
                  <img :src= UrlDefault+Url alt="foto"  id="previa" class="img-fluid foto">
               </div>

                <div v-else class="imgresponsive">
                <img src="../assets/img/Profile-Candidato.png" id="previa" alt="foto" class="img-fluid foto ">
                </div>

              </div>
        <form v-on:submit.prevent="formulario(Id)" enctype="multipart/form-data">
              <div class="flex-grow-1 ms-3">
                <h5 class="mb-1 text-uppercase">Foto del Candidato</h5>
                <div class="d-flex pt-1">
                 <input class="form-control" type="file"  id="file-upload" required name="archivo" @change="validarArchivo" accept=".jpg, .png, jpeg, .JPG, .PNG, .JPEG">
                </div>
                <p class="required-field text-wrap">Solo archivos con extensiones jpg - png - jpeg</p>
                <div class="alert alert-danger" ref="MyRefmessageFile" hidden>
                     <p>{{  messageError }}</p>
                </div>
 

                <div class="d-grid gap-2">
                  <!-- <button type="submit" class="btn btn-primary flex-grow-1">Cargar Foto</button> -->
                  <input type="submit"  :disabled= "btnDisabled" class="btn btn-success"  value="Actualizar / Cargar"/>
                </div>
              </div>
        </form>
            </div>
          </div>
        </div>
</template>

<style scoped>

.required-field {
  color: red;
  font-size: small;
}
.imgresponsive {
    width:auto;
    height: 200px; /* ajusta la altura según tus necesidades */
    overflow: hidden;
  }
  
  .imgresponsive img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
  }


  #spinner{
  position:absolute;
  background: transparent;
}

  #foto {
    position: relative;
    top: 0;
    left: 0;
    right: 0;
 
  }
</style>