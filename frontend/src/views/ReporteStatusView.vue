<script setup>
import { onMounted} from "vue"
import Service from "../services/Entrevistas"
import DataTableComponent from '../components/DataTableListEntrevista.vue'
import AuthService from "../services/AuthServices"

const service = new Service()
const Bd   = service.getFuentesData()

const columns = service.getFuentesColumn()
let loading = true

const objUser =  $cookies.get('auth')
const userName = objUser.user
 
//Filtro por Sede o sucursal
const Authservice = new AuthService()
const BdAuth   = Authservice.getFuentesData()


onMounted ( async () => { 
  await Authservice.GetDataUser(userName)
  await service.reporteStatus(BdAuth.value[0]?.Sucursal,BdAuth.value[0]?.Sede)

 const table = $("#myTable").DataTable({
  dom: 'Bfrtip',
    buttons: [
        'copyHtml5',
        'excelHtml5',
        'csvHtml5',
        'pdfHtml5'
    ],
      responsive: true,
      order: [[0, 'desc']],
      orderCellsTop: true,
      fixedHeader: true,
      language: {
        search: "Buscar:",
       // info: "Mostrando _START_ de _END_ de _TOTAL_ filas",
        info: "Mostrando  _END_ de _TOTAL_ filas",
        lengthMenu: "Mostrar _MENU_ Filas",
        infoEmpty: 'No hay registros disponibles',
        infoFiltered: '(Filtrando de _MAX_ Registro totales)',
        zeroRecords: 'No se ha encontrado nada, lo siento',
        paginate: {
          first: "Primero",
          last: "Ultimo",
          next: "Siguiente",
          previous: "Anterior",
        },
      },
      
    });
    loading = false
   
$('#myTable thead tr').clone(true).appendTo('#myTable thead' );

$('#myTable thead tr:eq(1) th').each( function (i) {

  var title = $(this).text();
  $(this).html( ' <input type="text" placeholder= "Buscar..." />');
  
  $( 'input', this ).on( 'keyup change', function () {

      if (table.column(i).search() !== this.value ) {
        table
          .column(i)
          .search ( this.value )
          .draw();
      }
  });

});

  const minEl = document.querySelector('#min');
  const maxEl = document.querySelector('#max');

  
  DataTable.ext.search.push(function (settings, data, dataIndex) {


          let min = minEl.value.split("-");
          let max = maxEl.value.split("-");
          let fec = data[2].split("-"); 

          let minRang = parseFloat(min[2] + min[1] + min[0]);
          let maxRang = parseFloat(max[2] + max[1] + max[0]);
          let fecRang = parseFloat(fec[2] + fec[1] + fec[0]);

          if ( 
            (isNaN(minRang) && isNaN(maxRang)) ||
            (isNaN(minRang) && fecRang <= maxRang) ||
            (minRang <= fecRang && isNaN(maxRang)) ||
            (minRang <= fecRang && fecRang <= maxRang)
          )
            {

              return true;
          }

          return false;
  
});

// DataTable.ext.search.push(function (settings, data, dataIndex) {

//   console.log('entroo')
//     let min = new Date(FormatearFecha(minEl.value));
//     let max = new Date(FormatearFecha(maxEl.value));
//     let fecha = new Date(FormatearFecha(data[1])); 

//     if (
//         (isNaN(min) && isNaN(max)) ||
//         (isNaN(min) && fecha <= max) ||
//         (min <= fecha && isNaN(max)) ||
//         (min <= fecha && fecha <= max)
//     ) {
//         return true;
//     }

//     return false;
// });
 

minEl.addEventListener('input', function () {
    table.draw();
});
maxEl.addEventListener('input', function () {
    table.draw();
});

})



</script>

<template>


    <div>
      <DataTableComponent 
    :bd = Bd
    :Columns = columns
    :Loading = loading
    />
  </div>

</template>

<style scoped>


</style>