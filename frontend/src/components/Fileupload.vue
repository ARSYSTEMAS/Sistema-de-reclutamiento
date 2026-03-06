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


</script>

<template>

<div id="drop-area">
  <form  enctype="multipart/form-data">
    <p class="required-field text-wrap">Solo archivos con extensiones jpg - png - jpeg - pdf</p>
    <p><strong>Psicología:</strong> 1 solo archivo que contenga Kit de psicología (historia clínica, 2 test psicológicos), Currículum Vitae, Entrevista de Gestión Humana.</p>
    <p><strong>Médica:</strong> 1 solo archivo que contenga el resultado emitido por el servicio medico que le realizó la evaluación al candidato.</p>
    <input type="file" id="file-upload" multiple accept="image/* application/pdf" @change="validarArchivo">
    <label class=" btn btn-dark center d-flex justify-content-center" for="file-upload"><i class="bi bi-archive"> </i>  Haga clic aqui para seleccionar el archivo</label>
    <div ref="MyRefImage" hidden>
      <img v-if="typeFile != 'application/pdf'" alt="foto"  id="previa" class="img-fluid foto m-2" />
      <img v-else src="../assets/img/archivoPdf.png" alt="foto"  id="previa" class="img-fluid foto m-2" />
    </div>


    <div class="alert alert-danger" ref="MyRefmessageFile" hidden>
                     <p>{{  messageError }}</p>
    </div>
  </form>
</div>

</template>

<style scoped>


.button {
  display: inline-block;
  padding: 10px;
  background: #ccc;
  cursor: pointer;
  border-radius: 5px;
  border: 1px solid #ccc;
}
.button:hover {
  background: #ddd;
}
  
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


  #file-upload {
  display: none;
  }

  .my-form {
  margin-bottom: 10px;
}

#drop-area {
  border: 2px dashed #ccc;
  border-radius: 20px;
  width: 480px;
  margin: 50px auto;
  padding: 20px;
}
#drop-area.highlight {
  border-color: purple;
}




</style>