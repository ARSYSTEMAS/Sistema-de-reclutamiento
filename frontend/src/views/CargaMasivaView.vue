<script setup>
import { onMounted, ref, watch } from 'vue'
import Swal from "sweetalert2"
import Spinner from '../components/Spinner.vue'
import readXlsxFile from 'read-excel-file'
import ObtenerFecha from '../composables/obtenerFecha'
import ServiceCandidatos from "../services/Candidatos"
import ServiceEntrevistas from "../services/Entrevistas"
import initializeDataTable from '../composables/myTable';
import { toast } from 'vue3-toastify';
import FormatearFecha from '../composables/formatearFecha'

const objUser = $cookies.get('auth')
const userName = objUser.user

let loading = ref(false)

let archiveName = ref('Seleccionar archivo')

const serviceCandidatos = new ServiceCandidatos()

const serviceEntrevistas = new ServiceEntrevistas()

const logData = ref([])
const logDataPreview = ref([])

const addData = ref(true)

const cont = ref(0)

async function fileFollowDownload() {

  let btn = document.getElementById('btnprocess')
  btn.disabled = true
  btn.value = 'Procesando archivo...'

  /* FUNCION QUE PERMITE REALIZAR LA CARGA MASIVA DE LAS ENTREVISTAS EN LA BD.*/

  const input = document.getElementById('file')

  if (input.value) {

    loading.value = true

    logData.value = []

    archiveName.value = 'Processing file...'

    readXlsxFile(input.files[0]).then((rows, errors) => {


      rows.forEach((data, i) => {

        if (i > 0) { //SALTO EL ENCABEZADO

          const dataCandidatos = {
            Id: data[0],
            Nacionalidad: data[1],
            Cedula: data[2],
            Nombre: data[3],
            Apellido: data[4],
            Telefono: data[5],
            FecNacimiento: data[6],
            EstadoCivil: data[7],
            Email: data[8],
            EstadoResidencia: data[9].toUpperCase(),
            DireccionResidencia: data[10],
            EstatusReg: 'Carga Masiva'
          }


          const dataEntrevistas = {
            FechaEntrevista: data[11],
            HoraEntrevista: data[12],
            FechaVacante: data[13],
            IdCargo: data[14],
            IdSucursal: data[15],
            IdRegion: data[16],
            IdSede: data[17],
            IdFuente: data[18],
            Referido: data[19],
            IdPersonaGh: data[20],
            Asistencia: data[21],
            AspiraSueldo: data[22],
            TipoMoneda: data[23],
            BonifComision: data[24],
            EstatusEntrevista: data[25],
            ObservFinal: data[26],
            FechaPsico: data[27],
            EvalPsico: data[28],
            AproboEvalPsico: data[29],
            ObservPsico: data[30],
            FechaEvalTecnica: data[31],
            EvalTecnica: data[32],
            AproboEvalTecnica: data[33],
            ObservTecnica: data[34],
            FechaVerifAp: data[35],
            FechaRecepAp: data[36],
            AptoAp: data[37],
            ObservAp: data[38],
            FechaEvalMedica: data[39],
            EvalMedica: data[40],
            AproboEvalMedica: data[41],
            ObservMedica: data[42],
            Contratado: data[43],
            Limitante: data[44],
            FechaContratado: data[45],
            ObservContratado: data[46],
            Estatus: data[47],
            EstatusReg: 'Carga Masiva'
          }



          for (let clave in dataEntrevistas) { //Aqui elimino los objectos que vengan vacios
            if (dataEntrevistas.hasOwnProperty(clave)) {
              if (dataEntrevistas[clave] == null) {
                delete dataEntrevistas[clave]
              }
            }
          }

          addCandidatos(dataCandidatos, dataEntrevistas)
        }
      }); //rows

      archiveName.value = 'Seleccionar archivo'
    }).catch((error) => {

      loading.value = false
      input.value = null
      return Swal.fire({
        icon: 'error',
        title: '¡¡¡ATENCIÓN!!!',
        text: `Ocurrió un error al cargar los datos`,
      })
    });//readXlsxFile

    /* GENERO ESTE PROCEDIMIENTO PARA QUE EL PROCESO REALIZE UNA PAUSA
      Y TERMINE DE REALIZAR EL INSERT y DELETE EN LAS TABLAS, DE LO CONTRARIO NO
      GUARDARA TODOS LOS REGISTROS
    */
    const Toast = Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 10000, //TIEMPO PARA UNA PRUEBA DE HASTA 1000 REGISTROS
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
      }
    });
    Toast.fire({
      icon: "warning",
      title: "Espere por favor, ejecutando proceso de espera. No actualizar, ni cerrar el navegador"
    });

    setTimeout(() => {

      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: 'btn btn-success',
          cancelButton: 'btn btn-danger'
        },
        buttonsStyling: false
      })

      swalWithBootstrapButtons.fire({
        title: 'Carga masiva de entrevistas',
        text: `Proceso de carga ha sido exitoso`,
        icon: 'success',
        showCancelButton: false,
        confirmButtonText: 'OK',
        reverseButtons: true
      }).then((result) => {
        if (result.isConfirmed) {

          document.getElementById('file').value = null
          btn.value = 'Proceso de carga finalizado'
          loading.value = false
          //     RefreshData()
        }

      })
    }, "10000");
  }//if


}//funcion


async function addCandidatos(objCandidatos, objEntrevistas) {

  if (objCandidatos.Cedula) {

    await serviceCandidatos.selected(objCandidatos.Cedula) //aqui busco por el candidato a traves de la cedula
    const BdCandidatos = serviceCandidatos.getFuentesData()

    objCandidatos.Id = BdCandidatos.value[0]?.Id

    //AQUI VALIDO SI VIENE UNA COLUMNA VACIA
    if (
      !objCandidatos.Nombre ||
      !objCandidatos.Nacionalidad ||
      !objCandidatos.Apellido ||
      !objCandidatos.FecNacimiento ||
      !objCandidatos.Telefono ||
      !objCandidatos.EstadoResidencia ||
      !objCandidatos.DireccionResidencia ||
      !objCandidatos.EstadoCivil ||
      !objCandidatos.Email
    ) {

      logData.value.push(`ERROR--> Nro cédula ${objCandidatos.Cedula} con columnas vacias. *** No se realizo CRUD en tabla Candidatos`)

    } else {

      // AQUI VALIDO QUE SI EL CANDIDATO EXISTE, ACTUALIZO LA DATA, SINO HAGO INSERT A LA TABLA
      if (BdCandidatos.value.length >= 1) {

        // REALIZAMOS UNA ACTUALIZACION Y ENVIAMOS UN LOG DATA
        objCandidatos.FecAct = ObtenerFecha()
        objCandidatos.UsrAct = userName
        objCandidatos.EstatusReg = 'Actualizado por Carga Masiva'

        //Actualizamos la tabla CANDIDATOS
        await serviceCandidatos.fetchPostUpdate(objCandidatos)

        logData.value.push(`El candidato con Nro cédula ${objCandidatos.Cedula} ya existe en el SIR. *** Se actualizaron los datos personales ***`)

        //Agregamos la Entrevista
        addEntrevistas(objCandidatos, objEntrevistas)

      } else {

        //REALIZAMOS UN INSERT COMO REGISTRO NUEVO

        objCandidatos.FecCrea = ObtenerFecha()
        objCandidatos.UsrCrea = userName

        delete objCandidatos.Id

        //Aqui Guardamos en la tabla Candidatos
        await serviceCandidatos.fetchPost(objCandidatos)
        

        //Agregamos la Entrevista
        addEntrevistas(objCandidatos, objEntrevistas)

      }

    }

  }


}


async function addEntrevistas(objCandidatos, objEntrevistas) {


  objEntrevistas.IdCandidato = objCandidatos.Id

  if (objEntrevistas.IdCandidato === undefined) {

    await serviceCandidatos.selected(objCandidatos.Cedula) //aqui busco por el candidato a traves de la cedula
    const BdCandidatos = serviceCandidatos.getFuentesData()

    objEntrevistas.IdCandidato = BdCandidatos.value[0]?.Id

  }


  if (objCandidatos.Cedula && objEntrevistas.IdCandidato) {

    await serviceEntrevistas.selected(objEntrevistas.IdCandidato)
    const BdEntrevistas = serviceEntrevistas.getFuentesData()

    //const FindDataProgram = BdEntrevistas.value.filter(data => data.IdCandidato == objEntrevistas.IdCandidato && data.Estatus != 3)
    const FindDataProgram = BdEntrevistas.value.filter(data => data.IdCandidato == objEntrevistas.IdCandidato && data.EstatusReg == 'Carga Masiva' && data.IdCargo == objEntrevistas.IdCargo && FormatearFecha(data.FechaEntrevista) == FormatearFecha(objEntrevistas.FechaEntrevista))

    if (FindDataProgram.length >= 1) {

      // NO HACER INSERCION YA QUE TIENE UNA ENTREVISTA ACTIVA PARA EL MISMO CARGO Y FECHA ENTREVISTA
      // logData.value.push(`El candidato con Nro cédula ${objCandidatos.Cedula} Mantiene una entrevista programada o en proceso. *** No se agregaron los datos de la entrevista ***`)

      logData.value.push(`El candidato con Nro cédula ${objCandidatos.Cedula} tiene una entrevista por Carga Masiva para el mismo cargo ${objEntrevistas.IdCargo} *** No se registro esa fila ***`)

    } else {

      objEntrevistas.UsrCrea = userName
      objEntrevistas.FecCrea = ObtenerFecha()

      //  Guardamos los datos de la entrevista
      await serviceEntrevistas.cargaMasiva(objEntrevistas)


    }
  }

}

function RefreshData() {

  setTimeout(() => {
    window.location.reload()
  }, "500");


}


function subirExcel() {

  /* FUNCION QUE PERMITE VISUALIZAR LO QUE SE VA A CARGAR EN BD.*/
  addData.value = true
  loading.value = true
  const cedulas = []


  const input = document.getElementById('file');

  archiveName.value = 'Archivo seleccionado'

  if (input.value) {
    logData.value = []
    logDataPreview.value = []

    const tablaExcel = document.getElementById('tablaExcel');
    tablaExcel.innerHTML = '';

    const Button = document.getElementById('buttonSubmit');
    Button.innerHTML = '';

    const cantProducts = document.getElementById('cantidadProductos');
    cantProducts.innerHTML = '';

    cont.value = 0

    readXlsxFile(input.files[0]).then((rows, errors) => {



      const table = document.createElement('table');
      table.className = 'table';
      table.id = 'myTable'

      const thead = document.createElement('thead');
      const tr = document.createElement('tr');

      const headers = ['Cédula', 'Nombre', 'Apellido', 'Teléfono', 'Estado Civil', 'Email'];

      headers.forEach((headerText) => {
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = headerText;
        tr.appendChild(th);
      });

      thead.appendChild(tr);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');

      rows.forEach((data, i) => {

        checkColumns(data, i)

        const tr = document.createElement('tr');

        headers.forEach((header, index) => {

          const td = document.createElement('td');

          index === 0 ? td.textContent = data[2] : '' //cedula
          index === 1 ? td.textContent = data[3] : '' // nombre
          index === 2 ? td.textContent = data[4] : '' // apellido
          index === 3 ? td.textContent = data[5] : '' // telefono
          index === 4 ? td.textContent = data[7] : '' // estado civil
          index === 5 ? td.textContent = data[8] : '' // email

          tr.appendChild(td);
        });


        if (cont.value > 0) {
          tbody.appendChild(tr);
        }
        cont.value++

      });

      table.appendChild(tbody);


      tablaExcel.innerHTML = '';
      tablaExcel.appendChild(table);
      initializeDataTable()
      cantProducts.innerHTML = `Records: ${cont.value - 1}`
      Button.innerHTML = `
              <input type="submit" class="btn btn-primary btn-lg btn-block btncolor"  id="btnprocess" type="submit"
              value = "Procesar Listado"
              />`
      loading.value = false
      let btn = document.getElementById('btnprocess')

      btn.disabled = addData.value ? false : true

    }).catch((error) => {

      loading.value = false

      return Swal.fire({
        icon: 'error',
        title: '¡¡¡ATENCIÓN!!!',
        text: `Ocurrió un error al leer el archivo Excel:`,
      })
    });

  }



}

function checkColumns(data, i) {

  if (!data[2]) {

    logDataPreview.value.push(`ERROR--> Existe un registro(${i}) en el archivo, con la columna *CÉDULA* vacia.`)
    addData.value = false
  }

  if (!data[11]) {

    logDataPreview.value.push(`ERROR--> Existe un registro(${i}) en el archivo, con la columna *FECHA ENTREVISTA* vacia.`)
    addData.value = false
  }

  if (!data[12]) {

    logDataPreview.value.push(`ERROR--> Existe un registro(${i}) en el archivo, con la columna *HORA ENTREVISTA* vacia.`)
    addData.value = false
  }

  if (!data[13]) {

    logDataPreview.value.push(`ERROR--> Existe un registro(${i}) en el archivo, con la columna *FECHA VACANTE* vacia.`)
    addData.value = false
  }

  if (!data[14]) {

    logDataPreview.value.push(`ERROR--> Existe un registro(${i}) en el archivo, con la columna *CARGO* vacia.`)
    addData.value = false
  }

  if (!data[15]) {

    logDataPreview.value.push(`ERROR--> Existe un registro(${i}) en el archivo, con la columna *SUCURSAL* vacia.`)
    addData.value = false
  }

  if (!data[16]) {

    logDataPreview.value.push(`ERROR--> Existe un registro(${i}) en el archivo, con la columna *REGIÓN* vacia.`)
    addData.value = false
  }

  if (!data[17]) {

    logDataPreview.value.push(`ERROR--> Existe un registro(${i}) en el archivo, con la columna *SEDE* vacia.`)
    addData.value = false
  }

  if (!data[18]) {

    logDataPreview.value.push(`ERROR--> Existe un registro(${i}) en el archivo, con la columna *FUENTE DE RECLUTAMIENTO* vacia.`)
    addData.value = false
  }

  if (!data[20]) {

    logDataPreview.value.push(`ERROR--> Existe un registro(${i}) en el archivo, con la columna *RECLUTADOR* vacia.`)
    addData.value = false
  }

  if (!data[21]) {

    logDataPreview.value.push(`ERROR--> Existe un registro(${i}) en el archivo, con la columna *ASISTIO A LA ENTREVISTA* vacia.`)
    addData.value = false
  }

  if (!data[47]) {

    logDataPreview.value.push(`ERROR--> Existe un registro(${i}) en el archivo, con la columna *ESTATUS DE LA ENTREVISTA* vacia.`)
    addData.value = false
  }

}





</script>

<template>


  <div class="container">
    <div class="header">
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
        <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
        <g id="SVGRepo_iconCarrier">
          <path
            d="M7 10V9C7 6.23858 9.23858 4 12 4C14.7614 4 17 6.23858 17 9V10C19.2091 10 21 11.7909 21 14C21 15.4806 20.1956 16.8084 19 17.5M7 10C4.79086 10 3 11.7909 3 14C3 15.4806 3.8044 16.8084 5 17.5M7 10C7.43285 10 7.84965 10.0688 8.24006 10.1959M12 12V21M12 12L15 15M12 12L9 15"
            stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path>
        </g>
      </svg>
      <p>¡Seleccione el archivo para cargarlo!</p>

    </div>
    <label for="file" class="footer">
      <svg fill="#000000" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
        <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
        <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
        <g id="SVGRepo_iconCarrier">
          <path d="M15.331 6H8.5v20h15V14.154h-8.169z"></path>
          <path d="M18.153 6h-.009v5.342H23.5v-.002z"></path>
        </g>
      </svg>

      <p>{{ archiveName }}</p>
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
        <g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g>
        <g id="SVGRepo_iconCarrier">
          <path
            d="M5.16565 10.1534C5.07629 8.99181 5.99473 8 7.15975 8H16.8402C18.0053 8 18.9237 8.9918 18.8344 10.1534L18.142 19.1534C18.0619 20.1954 17.193 21 16.1479 21H7.85206C6.80699 21 5.93811 20.1954 5.85795 19.1534L5.16565 10.1534Z"
            stroke="#000000" stroke-width="2"></path>
          <path d="M19.5 5H4.5" stroke="#000000" stroke-width="2" stroke-linecap="round"></path>
          <path d="M10 3C10 2.44772 10.4477 2 11 2H13C13.5523 2 14 2.44772 14 3V5H10V3Z" stroke="#000000"
            stroke-width="2"></path>
        </g>
      </svg>
    </label>
    <input class="form-control px-4" type="file" id="file"
      accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
      @change="subirExcel()">
  </div>

  <div v-if="loading">
    <Spinner />
  </div>




  <div v-if="logDataPreview.length > 0" class="container_process">
    <div class="card_process" style="background-color: brown;">
      <div class="header_process">
        <p class="title_process">Errores en al archivo</p>
        <span class="copy_process">
          <svg class="w-[19px] h-[19px] text-gray-800 dark:text-white" aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
            <path fill-rule="evenodd"
              d="M18 3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1V9a4 4 0 0 0-4-4h-3a1.99 1.99 0 0 0-1 .267V5a2 2 0 0 1 2-2h7Z"
              clip-rule="evenodd"></path>
            <path fill-rule="evenodd"
              d="M8 7.054V11H4.2a2 2 0 0 1 .281-.432l2.46-2.87A2 2 0 0 1 8 7.054ZM10 7v4a2 2 0 0 1-2 2H4v6a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z"
              clip-rule="evenodd"></path>
          </svg>
        </span>
      </div>

      <div class="footer_process">
        <div v-for="(item, index) in logDataPreview" :key="index" class="code_process">
          <span class="icon_process">
            <svg class="w-[19px] h-[19px] text-gray-800 dark:text-white" aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none" viewBox="0 0 24 24">
              <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
                d="m9 5 7 7-7 7"></path>
            </svg>
          </span>
          <p class="text">{{ item }}</p>
        </div>

      </div>
    </div>
  </div>


  <div v-if="logData.length > 0" class="container_process">
    <div class="card_process">
      <div class="header_process">
        <p class="title_process">procesos que han sido definidos como relevantes por la aplicación </p>
        <span class="copy_process">
          <svg class="w-[19px] h-[19px] text-gray-800 dark:text-white" aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
            <path fill-rule="evenodd"
              d="M18 3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1V9a4 4 0 0 0-4-4h-3a1.99 1.99 0 0 0-1 .267V5a2 2 0 0 1 2-2h7Z"
              clip-rule="evenodd"></path>
            <path fill-rule="evenodd"
              d="M8 7.054V11H4.2a2 2 0 0 1 .281-.432l2.46-2.87A2 2 0 0 1 8 7.054ZM10 7v4a2 2 0 0 1-2 2H4v6a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z"
              clip-rule="evenodd"></path>
          </svg>
        </span>
      </div>

      <div class="footer_process">
        <div v-for="(item, index) in logData" :key="index" class="code_process">
          <span class="icon_process">
            <svg class="w-[19px] h-[19px] text-gray-800 dark:text-white" aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="none" viewBox="0 0 24 24">
              <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
                d="m9 5 7 7-7 7"></path>
            </svg>
          </span>
          <p class="text">{{ item }}</p>
        </div>

      </div>
    </div>
  </div>


  <form id="msform" v-on:submit.prevent="fileFollowDownload">
    <div id="cantidadProductos" class="card-body pb-1"></div>
    <div id="buttonSubmit" class="pb-4"></div>
    <div id="tablaExcel"></div>
  </form>


</template>

<style scoped>
.container {
  height: 300px;
  width: 300px;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
  gap: 5px;
}

.header {
  flex: 1;
  width: 100%;
  border: 2px dashed royalblue;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.header svg {
  height: 100px;
}

.header p {
  text-align: center;
  color: black;
}

.footer {
  background-color: rgba(0, 110, 255, 0.075);
  width: 100%;
  height: 40px;
  padding: 8px;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  color: black;
  border: none;
}

.footer svg {
  height: 130%;
  fill: royalblue;
  background-color: rgba(70, 66, 66, 0.103);
  border-radius: 50%;
  padding: 2px;
  cursor: pointer;
  box-shadow: 0 2px 30px rgba(0, 0, 0, 0.205);
}

.footer p {
  flex: 1;
  text-align: center;
}

#file {
  display: none;
}



.container_process * {
  padding: 0;
  margin: 0;
}

.card_process {
  width: 100%;
  background-color: #1e293b;
  border-radius: 10px;
  display: grid;
  grid-template-rows: 40px 1fr;
  margin-top: 5px;
  margin-bottom: 10px;
}

.card_process .header_process {
  display: flex;
  align-items: center;
  position: relative;
}

.card_process .header_process .title_process {
  color: #7dd3fc;
  font-size: 13px;
  padding: 2px 12px;
}

.card_process .header_process .copy_process {
  position: absolute;
  top: 61%;
  right: 1px;
  transform: translate(-50%, -50%);
  color: rgb(100, 116, 139);
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 100;
}

.card_process .header_process .copy_process:hover {
  color: rgb(148, 163, 184);
}



.card_process .header_process::after {
  content: "";
  position: absolute;
  width: 14%;
  height: 1px;
  background-color: #7dd3fc;
  bottom: 0;
}

.card_process .footer_process {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  padding-left: 10px;
}

.card_process .footer_process .code_process {
  display: flex;
  align-items: center;
}

.card_process .footer_process .code_process .icon_process {
  color: rgb(244, 114, 182);
  padding-top: 3px;
}

.card_process .footer_process .code_process .text {
  padding-left: 3px;
  color: #f8fafc;
  font-size: 11px;
}
</style>