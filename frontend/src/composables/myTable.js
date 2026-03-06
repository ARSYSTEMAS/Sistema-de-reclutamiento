export default function initializeDataTable() {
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
  }