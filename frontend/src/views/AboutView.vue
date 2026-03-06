<script setup>
import { onMounted, onUnmounted } from 'vue';

let video;

function iniciar() { 
   video = document.getElementById('video'); 
   video.play(); 
   video.addEventListener('ended', reiniciar, false);
} 

function reiniciar() { 
   video.currentTime = 0;
   video.play();
}

onMounted(() => {
  iniciar()
})

onUnmounted(() => {
  if (video) {
    video.removeEventListener('ended', reiniciar);
  }
})



</script>


<template>
<!-- Section: Design Block -->
<section >
  <div id="padre">
    <img src="@/assets/img/SIRPresentation.jpg"
                alt="login form" class="img-fluid" style="border-radius: 1rem 0 0 1rem;" />

    <div id="hijo">
      <video id="video" controls muted  width="765">  
        <source src="@/assets/video/SIR.mp4">   
        Tu navegador no soporta la etiqueta HTML5 video.
      </video> 
    </div>
  </div>
</section>

</template>

<style scoped>

#padre{
  position:relative;
  background-color: green;
}

#hijo {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  margin: 0 auto;
}
</style>
