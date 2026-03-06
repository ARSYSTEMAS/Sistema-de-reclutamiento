<script setup>
import { ref, defineEmits} from 'vue';
import Service from "../services/Entrevistas"
import Entorno from '../composables/entorno'

const { RUTA_UPLOAD } = Entorno();

const emit = defineEmits(['input-file'])

const service = new Service()

const MyRefmessageFile = ref(null)

const MyRefImage = ref(null)

const fichero = ref(null)

const typeFile = ref(null)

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

            var file=event.target?.files[0];

            typeFile.value = file.type
  
            //const allowedTypes=["application/pdf","application/docx","application/txt","image/jpg","image/jpeg","image/png","image/gif"];
            
            if (!validadPropertyImage(file)) {

              MyRefmessageFile.value.removeAttribute("hidden");
              MyRefImage.value.setAttribute("hidden",false)

              fichero.value= null
              btnDisabled.value = true

            }else{

              MyRefImage.value.removeAttribute("hidden");
              MyRefmessageFile.value.setAttribute("hidden",true);

     
              const base64URL = await encodeFileAsBase64URL(file);
              // Anyado la ruta Base64 a la imagen
              imagebase64URL.value = base64URL;
              image.setAttribute('src', base64URL);
              
              fichero.value=file;
              emit("input-value",fichero.value)
               btnDisabled.value = false
               loading.value = false

              
            }          
            
}

function validadPropertyImage(file){

  const allowedTypes=["image/jpg","image/jpeg","image/png","image/JPG","image/JPEG","image/PNG","application/pdf"]
  const allowedSize=52428800;

  if (file?.size > allowedSize){
      messageError.value = 'El peso del archivo no puede superar mas de 5Mb'
      return false
  }

  if (!allowedTypes.includes(file?.type)){
      messageError.value = 'Solo se aceptan archivos con extensiones jpg - jpeg - png - pdf'
      return false
  }

  return true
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

const dropContainer = document.getElementById("dropcontainer")
const fileInput = document.getElementById("file-upload")

  dropContainer?.addEventListener("dragover", (e) => {
    // prevent default to allow drop
    e.preventDefault()
  }, false)

  dropContainer?.addEventListener("dragenter", () => {
    dropContainer.classList.add("drag-active")
  })

  dropContainer?.addEventListener("dragleave", () => {
    dropContainer.classList.remove("drag-active")
  })

  dropContainer?.addEventListener("drop", (e) => {
    e.preventDefault()
    dropContainer.classList.remove("drag-active")
    fileInput.files = e.dataTransfer.files
  })

</script>

<template>

<label for="file-upload" class="drop-container" id="dropcontainer">
    <form  enctype="multipart/form-data">
            <span class="drop-title">Arrastre los archivos aqui</span>
            o
            <input type="file" id="file-upload" multiple accept="image/* application/pdf" required @change="validarArchivo">
    </form>
</label>
<div ref="MyRefImage" hidden>
      <img v-if="typeFile != 'application/pdf'" alt="foto"  id="previa" class="img-fluid foto m-2" />
      <img v-else src="../assets/img/archivoPdf.png" alt="foto"  id="previa" class="img-fluid foto m-2" />
</div>
<div class="alert alert-danger" ref="MyRefmessageFile" hidden>
                     <p>{{  messageError }}</p>
</div>
</template>

<style scoped>

input[type=file]::file-selector-button {
  margin-right: 20px;
  border: none;
  background: #084cdf;
  padding: 10px 20px;
  border-radius: 10px;
  color: #fff;
  cursor: pointer;
  transition: background .2s ease-in-out;
}

input[type=file]::file-selector-button:hover {
  background: #0d45a5;
}

.drop-container {
  position: relative;
  display: flex;
  gap: 10px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 200px;
  padding: 20px;
  border-radius: 10px;
  border: 2px dashed #555;
  color: #444;
  cursor: pointer;
  transition: background .2s ease-in-out, border .2s ease-in-out;
}

.drop-container:hover {
  background: #eee;
  border-color: #111;
}

.drop-container:hover .drop-title {
  color: #222;
}

.drop-title {
  color: #444;
  font-size: 20px;
  font-weight: bold;
  text-align: center;
  transition: color .2s ease-in-out;
}

.drop-container.drag-active {
  background: #eee;
  border-color: #111;
}

.drop-container.drag-active .drop-title {
  color: #222;
}


</style>