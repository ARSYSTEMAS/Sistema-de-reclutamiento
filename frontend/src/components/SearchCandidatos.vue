<script setup>

const search = () => {
    
    const visible = true;
    
}

</script>


<template>

<div class="row g-3">

  <div class="col-auto">
    <label for="cedula" class="visually-hidden">Introduce Cédula</label>
    <input type="text"  ref="myInput" class="form-control" id="cedula" placeholder="Introduce Cédula">
  </div>

  <div class="col-auto">
    <button  class="btn btn-submit mb-3"  @click="search">Buscar Candidato</button>
  </div>
</div>

</template>



<style scoped>

</style>