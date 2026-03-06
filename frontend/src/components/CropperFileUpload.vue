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

const fichero = ref(null)

const UrlDefault = RUTA_UPLOAD

const messageError = ref("")

const objUser =  $cookies.get('auth')
const userName = objUser.user

let loading = ref(false)

let cropper = ref(null)


function validarArchivo(event){

    event.preventDefault()
    loading.value = true 
    let image = document.getElementById('img-cropper')
    let input = document.getElementById('input-file')

    let archivos = input.files
    let extensiones = input.value.substring(input.value.lastIndexOf('.'), input.value.lenght)
    

    if(!archivos || !archivos.length){        
        image.src = "";
        input.value = "";
        
    } else if(input.getAttribute('accept').split(',').indexOf(extensiones) < 0){
         alert('Debes seleccionar una imagen')
         input.value = "";

    } else {
        let imagenUrl = URL.createObjectURL(archivos[0])
        image.src = imagenUrl

        cropper.value = new Cropper(image, {
            aspectRatio: 1, // es la proporción en la que queremos que recorte en este caso 1:1
            preview: '.img-sample', // contenedor donde se va a ir viendo en tiempo real la imagen cortada
            zoomable: false, //Para que no haga zoom 
            viewMode: 1, //Para que no estire la imagen al contenedor
            responsive: false, //Para que no reacomode con zoom la imagen al contenedor
            dragMode: 'none', //Para que al arrastrar no haga nada
            ready(){ // metodo cuando cropper ya este activo, le ponemos el alto y el ancho del contenedor de cropper al 100%
                document.querySelector('.cropper-container').style.width = '100%'
                document.querySelector('.cropper-container').style.height = '100%'
            }
        })

        $('.modal').addClass('active')
        $('.modal-content').addClass('active')

        $('.modal').removeClass('remove')
        $('.modal-content').removeClass('remove')
    }
}

function close(){
    let image = document.getElementById('img-cropper')
    let input = document.getElementById('input-file')

    image.src = ""
    input.value = ""
    loading.value = false

    cropper.value.destroy()

    $('.modal').addClass('remove')
    $('.modal-content').addClass('remove')

    $('.modal').removeClass('active')
    $('.modal-content').removeClass('active')
}


async function cut(){

    if(props.Id == null){
  
            return Swal.fire({
                    icon: 'error',
                    title: '¡ATENCIÓN!',
                    text: `Error, no hay relacion con ninguna entrevista`,
                    })
    }

    Swal.fire({
    title: "¿Estas seguro de guardar la foto?",
    showDenyButton: true,
    confirmButtonText: "Guardar",
    denyButtonText: `No Guardar`
    }).then((result) => {
    /* Read more about isConfirmed, isDenied below */
    if (result.isConfirmed) {

    let crop_image = document.getElementById('crop-image')
    let canva = cropper.value.getCroppedCanvas({
        width: 400, //comprimo la imagen para reducir su tamano en pixeles. 
        height:400
    })
    let image = document.getElementById('img-cropper')
    let input = document.getElementById('input-file')


    canva.toBlob(async function(blob){

        let url_cut = URL.createObjectURL(blob)

        crop_image.src = url_cut;

        const formData = new FormData()

        formData.append('file',blob, 'image.jpg')

        const url = `${RUTA}/Uploads`

        await axios.post(url,formData).then( async resp=>{

        if(resp.status == 200){

        const filename = resp.data["file"].filename
        
         deleteImage()
        
            //guardamos el nombre del archivo en la Bases de Datos
            const formData = {
                        Id: props.Id,
                        UrlFoto:filename,
                        UsrAct: userName,
                        FecAct: ObtenerFecha()                  
                        }

        //Aqui Actualizamos en el Backend
        await service.Upload(formData) 
         loading.value = false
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

            //           RefreshData()

        }else{
        
        deleteImage()
        return Swal.fire({
                        icon: 'error',
                        title: '¡ATENCIÓN!',
                        text: `No se guardo la foto`,
                        })

        }
        
        })

    })


    image.src = ""
    input.value = ""

    cropper.value.destroy()

    $('.modal').addClass('remove')
    $('.modal-content').addClass('remove')

    $('.modal').removeClass('active')
    $('.modal-content').removeClass('active')


    } else if (result.isDenied) {
        Swal.fire("Operacion Cancelada", "", "info");
        close()
    }
    });

   

}


async function deleteImage(){
const url = `${RUTA}/Uploads/${props.Url}`
await axios.get(url).then(resp=>{
  
})
}

function RefreshData(){

setTimeout(() => {
  window.location.reload()
}, "1000");

}
 
</script>

 

<template>

<div class="container">
        <div class="group">
    <form v-on:submit.prevent="formulario(Id)" enctype="multipart/form-data">
            <div v-if="loading" class="spinner"> <Spinner /></div>
            <!-- <img src="../assets/img/Profile-Candidato.png" alt="" class="crop-image" id="crop-image"> -->
            
               <div v-if="Url" class="imgresponsive">
                  <img :src= UrlDefault+Url alt="foto"  id="crop-image"  class="crop-image">
               </div>

                <div v-else class="imgresponsive">
                <img src="../assets/img/Profile-Candidato.png" id="crop-image" alt="foto"  class="crop-image">
                </div>
            
            
            
            <input type="file" name="input-file" id="input-file" @change="validarArchivo" accept=".png,.jpg,.jpeg">
            <label for="input-file" class="label-file">Haz click aquí para subir una imagen</label>
    </form>
        </div>

    </div>


 <!-- Modal para cortar imagen -->

 <div class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <p>Recortar Foto</p>
            </div>
            <div class="modal-body">
                <div class="content-imagen-cropper">
                    <img src="" alt="" class="img-cropper" id="img-cropper">
                </div>
                <div class="content-imagen-sample">
                    <div src="" alt="" class="img-sample" id="img-croppered"></div>
                </div>
            </div>
            <div class="modal-footer">
                
                <input class="btn btn-primary" type="button" @click="cut()" value="Recortar y Guardar">
                <input class="btn btn-primary" type="button" @click="close()" value="Cerrar">
          
            </div>
        </div>
    </div>



</template>

<style scoped>

@import url('https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,100;0,300;0,400;0,500;0,700;0,900;1,100;1,300;1,400;1,500;1,700;1,900&display=swap');

*{
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Roboto', sans-serif;
}

:root{
    --primary-color: rgb(58,79,105);
    --secundary-color: rgb(157,167,180);
    --thir-color: rgb(233,95,133);
    --primary-color-hover: rgb(30, 50, 75);
    --secundary-color-hover:rgb(110, 116, 124);
}


h1{
    width: 80%;
    text-align: center;
    margin: 50px auto 15px auto;
    color: var(--thir-color);
}
.container{
    width: 300px;
    margin: 10px auto;
    padding: 0;
}
.group{
    position: relative;
    width: 100%;
    height: 300px;
    padding: 0;
    outline: 1px solid var(--secundary-color);
    border-radius: 50%;
    overflow: hidden;
}
.group .crop-image{
    width: 100%;
}
.group #input-file{
    display: none;
}

.group .label-file{
    position: absolute; /* Cambia 'absolute' a 'fixed' */
    text-align: center;
    color: #080808;
    width: 100%;
    margin: auto;
    background-color: rgba(195, 202, 211, 0.74);
    padding: 30px 70px;
    font-size: 18px;
    bottom: 0; /* Cambia '-101%' a '0' */
    left: 0;
    cursor: pointer;
    transition: all 150ms ease-in-out;
}

.group:hover .label-file{
    bottom: 0;
}

/* ==== Modal estilos ==== */

.modal{
    background-color: rgba(0, 0, 0, 0.247);
    backdrop-filter: blur(0px);
    position: fixed;
    z-index: 2;
    bottom: 0;
    left: 0;
    right: 0;
    top: 0;
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    opacity: 0;
    visibility: hidden;
    transition: all 150ms ease-in-out;
    overflow: auto;
    padding: 20px;
}
.modal-content{
    width: 1200px;
    margin: auto;
    background-color: rgb(250, 250, 250);
    border-radius: 10px;
    overflow: hidden;
    transform: scale(0.9);
    opacity: 0;
    transition: 400ms 300ms all ease;
}
.modal-content .modal-header{
    width: 100%;
    padding: 20px 10px;
    text-align: center;
    background-color: rgb(249,249,249);
    box-shadow: 0px -2px 7px 1px rgba(0, 0, 0, 0.281);
    font-size: 18px;
}
.modal-content .modal-body{
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    padding: 18px 10px;
}
.modal-body .content-imagen-cropper{
    width: 80%;
    height: 400px;
    padding: 5px;
    outline: 1px solid var(--thir-color);
}
.content-imagen-cropper .img-cropper{
    width: 100%;
}
.modal-body .content-imagen-sample{
    height: 200px;
    width: 200px;
    outline: 1px solid var(--thir-color);
    /* cursor: pointer; */
    border-radius: 100%;
    overflow: hidden;
}
.modal-body .content-imagen-sample .img-sample{
    height: 100%;
    width: 100%;
}
.modal-content .modal-footer{
    width: 100%;
    padding: 10px 10px;
    text-align: center;
    background-color: rgb(249,249,249);
    box-shadow: 0px 2px 7px 1px rgba(0, 0, 0, 0.281);
    font-size: 18px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 15px;
}
.modal-footer .btn{
    border: none;
    padding: 12px 70px;
    border-radius: 5px;
    font-size: 15px;
    cursor: pointer;
    color: #fff;
    transition: background-color 300ms ease;
}
.modal-footer .primary{
    background-color: var(--primary-color);
}
.modal-footer .secundary{
    background-color: var(--secundary-color);
}
.modal-footer .primary:hover{
    background-color: var(--primary-color-hover);
}
.modal-footer .secundary:hover{
    background-color: var(--secundary-color-hover);
}

/* ==== Modal estilos active ==== */

.modal.active{
    opacity: 1;
    backdrop-filter: blur(3px);
    visibility: visible;
}
.modal-content.active{
    transform: scale(1);
    opacity: 1;
}
.modal.remove{
    opacity: 0;
    backdrop-filter: blur(0px);
    visibility: hidden;
    transition: 150ms 150ms all ease-in-out;
}
.modal-content.remove{
    transform: scale(0.9);
    opacity: 0;
    transition: 150ms all ease;
}

@media screen and (max-width: 1200px) {
    .modal-content{
        width: 100%;
    }
    .container{
        width: 90%;
    }
    .group{
        width: 400px;
        height: 400px;
        margin: auto;
    }
    .group .label-file{
        padding: 10px 10px 30px 10px;
    }
}
@media screen and (max-width: 1200px) {
    .content-imagen-sample{
        display: none;
    }
    .modal-body .content-imagen-cropper{
        width: 100%;
    }
    .modal-content .modal-footer{
        flex-direction: column;
        gap: 5px;
    }
    .modal-footer .btn{
        width: 100%;
    }
    .container{
        width: 90%;
    }
    .group{
        width: 200px;
        height: 200px;
        margin: auto;
    }
}

</style>