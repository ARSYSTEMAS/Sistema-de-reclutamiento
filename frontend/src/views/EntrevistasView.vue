<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router'
import Swal from "sweetalert2"
import VueDatePicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import ServiceLimitante from "../services/Limitantes"
import ServiceCandidatos from "../services/Candidatos"
import Service from "../services/Entrevistas"
import FormatearFecha from '../composables/formatearFecha'
import calcularEdad from '../composables/calcularEdad'
import quitarPuntos from '../composables/quitarPuntos'
import ObtenerFecha from '../composables/obtenerFecha'
import AuthService from "../services/AuthServices"
import UploadComponent2 from "../components/CropperFileUpload.vue"
import Evaluaciones from "../components/AddEvaluaciones.vue"
import ServiceEvaluaciones from "../services/ListadoEvaluaciones"
import moment from 'moment';
import 'moment/locale/es';
moment.locale('es');
import Entorno from '../composables/entorno'
import Spinner from '../components/Spinner.vue'
import ErrorConnectios from '../composables/errorsConnection'
import GestorSolicitudes from '../services/GestorSolicitudes'
import ModalEvaluations from '@/components/Modal/Evaluations.vue'


const router = useRouter()
const route = useRoute()

const IduserData = ref(route.params.id)
//IduserData.value = route.params.id

const { RUTA_UPLOAD } = Entorno();
//moment.tz.setDefault('America/Caracas');

const service = new Service()

const bdEntrevistas = service.getFuentesData()

const bdEntrevCandidatos = ref([])

const serviceCandidatos = new ServiceCandidatos()
const bdCandidatos = serviceCandidatos.getFuentesData()

const serviceLimitante = new ServiceLimitante()
const bdLimitantes = serviceLimitante.getFuentesData()

const Authservice = new AuthService()
const bdAuth = Authservice.getFuentesData()

const serviceEvaluaciones = new ServiceEvaluaciones()
const bdEvaluaciones = serviceEvaluaciones.getFuentesData()

const serviceGestorSolicitudes = new GestorSolicitudes()
const bdSolicitudes = serviceGestorSolicitudes.getFuentesData()

const operation = ref('Guardar Datos')
const operationReset = ref('Limpiar')

const objUser = $cookies.get('auth')
const userName = objUser.user
const token = objUser.token

const urlDefault = RUTA_UPLOAD

let loading = ref(true)

const isCandidato = ref(true)
const myInput = ref(null)
const myRefEvalPsico = ref(null)
const myRefEvalTecnica = ref(null)
const myRefEvalMedica = ref(null)
const myRefAproboEvalTecnica = ref(null)

const cedula = ref(IduserData.value)

const aspirasueldo = ref(0)
const tipomoneda = ref('USD')
const bonifcomision = ref(0)
const fechaevalpsico = ref(null)
const evalpsico = ref('')
const aproboEvalPsico = ref('')
const observPsico = ref('')
const fechaEvalTecnica = ref(null)
const evalTecnica = ref('')
const aproboEvalTecnica = ref('')
const observTecnica = ref('')
const fechaEvalMedica = ref(null)
const evalMedica = ref('')
const aproboEvalMedica = ref('')
const observMedica = ref('')
const fechaVerifAp = ref(null)
const fechaRecepAp = ref(null)
const aptoap = ref('')
const observAp = ref('')
const contratado = ref('')
const fechaContratado = ref(null)
const observContratado = ref('')
const estatusEntrevista = ref('')
const asistencia = ref('')
const limitante = ref(15)
const observFinal = ref('')
const estatus = ref('')
const botasSeguridad = ref('N/A')

const cerrarEntrevistaista = ref(false)

let isFilterPorSede = ref()
let isFilterPorSucursal = ref()

let dataCandidato = ref([])

const openModal = ref(false)

const isButtonDisabled = ref(false)
let isButtonSubmit = computed(() => {
  return isButtonDisabled.value ? isButtonDisabled.value : isButtonSubmit.value
})

onMounted(() => {

  if (!navigator.onLine) {

    const { messageError } = ErrorConnectios(600, null)

  }
})



onMounted(async () => {

  await Authservice.GetDataUser(userName)
  await serviceLimitante.fetchAll()
  await serviceEvaluaciones.fetchAll()
  loading.value = false

  isFilterPorSede = bdAuth.value[0]?.Sede
  isFilterPorSucursal = bdAuth.value[0]?.Sucursal

})


const currentStep = ref(0)
const steps = ref([`Gestión Humana`, 'Psícología', 'Técnica', 'AP', 'Médica', 'Resultado Final'])

const progress = computed(() => {
  return ((currentStep.value + 1) / steps.value.length) * 100
});

const nextStep = () => {
  if (currentStep.value < steps.value.length - 1) {
    currentStep.value++

    if (!validarFilasRequeridas(currentStep.value)) {
      currentStep.value--

      Swal.fire({
        title: 'Debe LLenar los campos requeridos(*)',
        showClass: {
          popup: 'animate__animated animate__fadeInDown'
        },
        hideClass: {
          popup: 'animate__animated animate__fadeOutUp'
        }
      })
    }
  }
}

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--;
  }
}


const validaPestanas = () => {
  // const Gh = estatusEntrevista.value === 'ELEGIBLE' ? true : true
  // const Ep = aproboEvalPsico.value ==='' ? false : true
  // const Et = aproboEvalTecnica.value ==='' ? false : true
  // const EA = aptoap.value === ''  ? false : true
  // const EM = aproboEvalMedica.value === ''  ? false : true
  let error = false

  const swalWithBootstrapButtons = Swal.mixin({
    customClass: {
      confirmButton: 'btn btn-success',
      cancelButton: 'btn btn-danger'
    },
    buttonsStyling: false
  })

  if (currentStep.value === 2) finalizaProceso(aproboEvalPsico.value, 1)
  if (currentStep.value === 3) finalizaProceso(aproboEvalTecnica.value, 2)
  if (currentStep.value === 5) finalizaProceso(aproboEvalMedica.value, 4)
  //quitando esta validacion para que llegue al final y validar en la funcion validateStatus()
  // if (currentStep.value === 5 && (!Gh || !Ep || !Et || !EA || !EM)) error = true  




  if (error) {

    currentStep.value--
    swalWithBootstrapButtons.fire(
      'No permitido',
      'El candidato debe completar todas las evaluaciones anteriores para finalizar el proceso de entrevista',
      'error'
    )

  }

}

function salir() {

  window.location.reload()
}

function actualizarEntrevista() {

  aspirasueldo.value = bdEntrevCandidatos.value[0]?.AspiraSueldo
  tipomoneda.value = bdEntrevCandidatos.value[0]?.TipoMoneda ? bdEntrevCandidatos.value[0]?.TipoMoneda : ''
  bonifcomision.value = bdEntrevCandidatos.value[0]?.BonifComision
  fechaevalpsico.value = bdEntrevCandidatos.value[0]?.FechaPsico
  evalpsico.value = bdEntrevCandidatos.value[0]?.EvalPsico ? bdEntrevCandidatos.value[0]?.EvalPsico : ''
  aproboEvalPsico.value = bdEntrevCandidatos.value[0]?.AproboEvalPsico ? bdEntrevCandidatos.value[0]?.AproboEvalPsico : ''
  observPsico.value = bdEntrevCandidatos.value[0]?.ObservPsico ? bdEntrevCandidatos.value[0]?.ObservPsico : ''
  fechaEvalTecnica.value = bdEntrevCandidatos.value[0]?.FechaEvalTecnica
  evalTecnica.value = bdEntrevCandidatos.value[0]?.EvalTecnica ? bdEntrevCandidatos.value[0]?.EvalTecnica : ''
  aproboEvalTecnica.value = bdEntrevCandidatos.value[0]?.AproboEvalTecnica ? bdEntrevCandidatos.value[0]?.AproboEvalTecnica : ''
  observTecnica.value = bdEntrevCandidatos.value[0]?.ObservTecnica ? bdEntrevCandidatos.value[0]?.ObservTecnica : ''
  fechaEvalMedica.value = bdEntrevCandidatos.value[0]?.FechaEvalMedica
  evalMedica.value = bdEntrevCandidatos.value[0]?.EvalMedica ? bdEntrevCandidatos.value[0]?.EvalMedica : ''
  aproboEvalMedica.value = bdEntrevCandidatos.value[0]?.AproboEvalMedica ? bdEntrevCandidatos.value[0]?.AproboEvalMedica : ''
  observMedica.value = bdEntrevCandidatos.value[0]?.ObservMedica ? bdEntrevCandidatos.value[0]?.ObservMedica : ''
  fechaVerifAp.value = bdEntrevCandidatos.value[0]?.FechaVerifAp
  fechaRecepAp.value = bdEntrevCandidatos.value[0]?.FechaRecepAp
  aptoap.value = bdEntrevCandidatos.value[0]?.AptoAp ? bdEntrevCandidatos.value[0]?.AptoAp : ''
  observAp.value = bdEntrevCandidatos.value[0]?.ObservAp ? bdEntrevCandidatos.value[0]?.ObservAp : ''
  contratado.value = bdEntrevCandidatos.value[0]?.Contratado ? bdEntrevCandidatos.value[0]?.Contratado : ''
  fechaContratado.value = bdEntrevCandidatos.value[0]?.FechaContratado
  observContratado.value = bdEntrevCandidatos.value[0]?.ObservContratado ? bdEntrevCandidatos.value[0]?.ObservContratado : ''
  estatusEntrevista.value = bdEntrevCandidatos.value[0]?.EstatusEntrevista ? bdEntrevCandidatos.value[0]?.EstatusEntrevista : ''
  asistencia.value = bdEntrevCandidatos.value[0]?.Asistencia ? bdEntrevCandidatos.value[0]?.Asistencia : ''
  limitante.value = bdEntrevCandidatos.value[0]?.Limitante
  observFinal.value = bdEntrevCandidatos.value[0]?.ObservFinal ? bdEntrevCandidatos.value[0]?.ObservFinal : ''
  estatus.value = bdEntrevCandidatos.value[0]?.Estatus
  botasSeguridad.value = bdEntrevCandidatos.value[0]?.BotasSeguridad


}


function validarFilasRequeridas(fieldset) {
  const Vfieldset = fieldset - 1
  let IsNameFieldset = null

  validaPestanas() //Validamos las Pestanas

  switch (Vfieldset) {
    case 0:
      IsNameFieldset = 'primero-fieldset'
      break;

    case 1:
      IsNameFieldset = 'segundo-fieldset'
      break;

    case 2:
      IsNameFieldset = 'tercero-fieldset'
      break;

    case 3:
      IsNameFieldset = 'cuarto-fieldset'
      break;

    case 4:
      IsNameFieldset = 'quinto-fieldset'
      break;

    case 5:
      IsNameFieldset = 'ultimo-fieldset'
      break;

    default:
      IsNameFieldset = null
  }

  // Obtenemos El Id del Fieldset
  const Fieldset = document.getElementById(IsNameFieldset);

  // Obtén todos los campos requeridos dentro del fieldset
  //const camposRequeridos = Fieldset.querySelectorAll('[required]');

  const camposRequeridos = Array.from(Fieldset.querySelectorAll('[required]')).filter((campo) => campo.type !== 'file');

  let camposValidos = true;

  camposRequeridos.forEach((campo) => {
    if (campo.value.trim() === '') {
      camposValidos = false;
    }
  });

  return camposValidos;
}

function refrescar() {

  setTimeout(() => {
    window.location.reload()
  }, "2000");


}


async function guardarDatos() {

  isButtonDisabled.value = true 

  const error = validarEvaluaciones()

  const formData = {
    Aspirasueldo: aspirasueldo.value,
    TipoMoneda: tipomoneda.value,
    BonifComision: bonifcomision.value,
    FechaPsico: fechaevalpsico.value,
    EvalPsico: evalpsico.value,
    AproboEvalPsico: aproboEvalPsico.value,
    ObservPsico: observPsico.value,
    FechaEvalTecnica: fechaEvalTecnica.value,
    EvalTecnica: evalTecnica.value,
    AproboEvalTecnica: aproboEvalTecnica.value,
    ObservTecnica: observTecnica.value,
    FechaEvalMedica: fechaEvalMedica.value,
    EvalMedica: evalMedica.value,
    AproboEvalMedica: aproboEvalMedica.value,
    ObservMedica: observMedica.value,
    FechaVerifAp: fechaVerifAp.value,
    FechaRecepAp: fechaRecepAp.value,
    AptoAp: aptoap.value,
    ObservAp: observAp.value,
    Contratado: contratado.value,
    FechaContratado: fechaContratado.value,
    ObservContratado: observContratado.value,
    EstatusEntrevista: estatusEntrevista.value,
    Asistencia: asistencia.value,
    Limitante: limitante.value,
    ObservFinal: observFinal.value,
    Estatus: !error ? 3 : estatus.value,
    BotasSeguridad: botasSeguridad.value,
    UsrAct: userName,
    FecAct: ObtenerFecha()
  }

  const where = {
    Id: bdEntrevCandidatos.value[0].Id,
  }

  for (let clave in formData) { //Aqui elimino los objectos que vengan vacios
    if (formData.hasOwnProperty(clave)) {
      if (formData[clave] == null) {
        delete formData[clave]
      }
    }
  }

  //Aqui Actualizamos en el Backend
 // await service.fetchPostUpdatEp(formData)
  await service.update({data:formData, params: where, token: token})

}

async function agregarDatos(event) {

  isButtonDisabled.value = true

  const error = validarEvaluaciones()


  const formData = {
    AspiraSueldo: aspirasueldo.value,
    TipoMoneda: tipomoneda.value,
    BonifComision: bonifcomision.value,
    FechaPsico: fechaevalpsico.value,
    EvalPsico: evalpsico.value,
    AproboEvalPsico: aproboEvalPsico.value,
    ObservPsico: observPsico.value,
    FechaEvalTecnica: fechaEvalTecnica.value,
    EvalTecnica: evalTecnica.value,
    AproboEvalTecnica: aproboEvalTecnica.value,
    ObservTecnica: observTecnica.value,
    FechaEvalMedica: fechaEvalMedica.value,
    EvalMedica: evalMedica.value,
    AproboEvalMedica: aproboEvalMedica.value,
    ObservMedica: observMedica.value,
    FechaVerifAp: fechaVerifAp.value,
    FechaRecepAp: fechaRecepAp.value,
    AptoAp: aptoap.value,
    ObservAp: observAp.value,
    Contratado: contratado.value,
    FechaContratado: fechaContratado.value,
    ObservContratado: observContratado.value,
    EstatusEntrevista: estatusEntrevista.value,
    Asistencia: asistencia.value,
    Limitante: limitante.value,
    ObservFinal: observFinal.value,
    Estatus: !error ? 3 : estatus.value,
    BotasSeguridad: botasSeguridad.value,
    UsrAct: userName,
    FecAct: ObtenerFecha()
  }

  const where = {
    Id: bdEntrevCandidatos.value[0].Id,
  }

  //Aqui Actualizamos en el Backend
  await service.update({data:formData, params: where, token: token})
  clearFields()
  focusInput()

  Swal.fire({
    position: 'top-end',
    icon: 'success',
    title: 'Datos de la entrevista guardados',
    showConfirmButton: false,
    timer: 1500
  })

  refrescar()

}


function clearFields() {

  // cedula.value = ''
  aspirasueldo.value = 0
  tipomoneda.value = ''
  bonifcomision.value = 0
  fechaEvalTecnica.value = null
  evalTecnica.value = ''
  aproboEvalTecnica.value = ''
  observTecnica.value = ''
  fechaVerifAp.value = null
  fechaRecepAp.value = null
  fechaContratado.value = null
  observContratado.value = ''
  aptoap.value = ''
  observAp.value = ''
  contratado.value = ''
  estatusEntrevista.value = ''
  asistencia.value = ''
  limitante.value = 15
  observFinal.value = ''
  botasSeguridad.value = 'N/A'
  isButtonDisabled.value = false
  //isCandidato.value = true
}

async function SearchCandidatos() {

  if (cedula.value) {
    cedula.value = quitarPuntos(cedula.value);

    const whereCandidato = {
      Cedula:cedula.value
    }
    await serviceCandidatos.unique({ params: whereCandidato, token: token})  //aqui busco por el candidato a traves de la cedula
    
    const findCandidato = [...bdCandidatos.value]

    if (findCandidato.length < 1) {

      return Swal.fire({
        icon: 'error',
        title: '¡ATENCIÓN!',
        text: `El candidato con la cédula nro:${cedula.value} no se encuentra registrado`,
      })
    }
    //si el candidato existe busco la entrevista
    const where = {
      IdCandidato:findCandidato[0].Id
    }

    await service.unique({ params: where, token: token}) 

    const findEntrevista = bdEntrevistas.value.filter(data => data.IdCandidato == findCandidato[0].Id && data.Estatus != 3 && (isFilterPorSucursal ? data.IdSucursal == isFilterPorSucursal : true) && (isFilterPorSede ? data.IdSede == isFilterPorSede : true));

    if (findEntrevista.length < 1) {

      cedula.value = ''
      focusInput()
      return Swal.fire({
        icon: 'error',
        title: '¡ATENCIÓN!',
        text: `El candidato con la cédula nro:${findCandidato[0].Cedula} No tiene entrevistas programadas o en proceso`,
      })
    }


    if (findEntrevista[0].Estatus === 2) {

      isCandidato.value = false
      dataCandidato.value = [...findCandidato]
      bdEntrevCandidatos.value = [...findEntrevista]
      actualizarEntrevista()

    } else {

      if (findEntrevista.length == 1) {

        Swal.fire({
          title: '¿Asistió a la entrevista?',
          showDenyButton: true,
          showCancelButton: true,
          confirmButtonText: 'Si',
        }).then((result) => {
          /* Read more about isConfirmed, isDenied below */

          if (result.isConfirmed) {

            dataCandidato.value = [...findCandidato]
            bdEntrevCandidatos.value = [...findEntrevista]
            isCandidato.value = false
            asistencia.value = 'S'
            estatus.value = 2

          } else if (result.isDenied) { //No asistio


            const swalWithBootstrapButtons = Swal.mixin({
              customClass: {
                confirmButton: 'btn btn-success',
                cancelButton: 'btn btn-danger'
              },
              buttonsStyling: false
            })

            swalWithBootstrapButtons.fire({
              title: '¿Estas seguro?',
              text: "¿Quieres finalizar el proceso de la entrevista!",
              icon: 'warning',
              showCancelButton: true,
              confirmButtonText: 'Si, finalizar!',
              cancelButtonText: 'Quiero cancelar',
              reverseButtons: true
            }).then(async (result) => {
              if (result.isConfirmed) {

                const formData = {
                  Asistencia: 'N',
                  EstatusEntrevista: 'NO ELEGIBLE',
                  Contratado: 'N',
                  EvalPsico: 'N',
                  EvalTecnica: 'N',
                  EvalMedica: 'N',
                  ObservFinal: 'NO ASISTIÓ A LA ENTREVISTA',
                  Estatus: 3,//FINALIZADO
                  UsrAct: userName,
                  FecAct: ObtenerFecha()
                }

                const where = {
                  Id: findEntrevista[0].Id,
                }

                //Aqui Actualizamos en el Backend
                await service.update({data:formData, params: where, token: token})

                cedula.value = ''
                refrescar()
                swalWithBootstrapButtons.fire(
                  'Finalizado!',
                  'El proceso de la entrevista ha finalizado ',
                  'success'
                )
              } else if (
                /* Read more about handling dismissals below */
                result.dismiss === Swal.DismissReason.cancel
              ) {
                swalWithBootstrapButtons.fire(
                  'Cancelado',
                  'La programación de la entrevista aun continua activa!',
                  'error'
                )
              }
            })

          }

        })


      }

    }
  }


}

function validateDate(fecha, fE, f) {

  //hay que restar la fecha
  const formatterFecha = FormatearFecha(fecha)
  const fechaEntrevista = FormatearFecha(fE)

  // Convertir las cadenas de texto en objetos Date
  const fecha1 = new Date(formatterFecha.split('/').reverse().join('-'));
  const fecha2 = new Date(fechaEntrevista.split('/').reverse().join('-'));

  // Comparar las fechas
  if (fecha1 < fecha2 && fecha) {

    switch (f) {
      case 1:
        fechaevalpsico.value = null
        evalpsico.value = ''
        break;
      case 2:
        fechaEvalTecnica.value = null
        break;
      case 3:
        fechaEvalMedica.value = null
        break;
      case 4:
        fechaVerifAp.value = null
        break;
      default:
        true
    }

    return Swal.fire({
      icon: 'error',
      title: '¡ATENCIÓN!',
      text: `La fecha no puede ser menor a la fecha de la entrevista`,
    })

  } else {

    if (!fecha) {

      switch (f) {
        case 1:
          evalpsico.value = ''
          aproboEvalPsico.value = ''
          myRefEvalPsico.value.disabled = false
          break;
        case 2:
          evalTecnica.value = ''
          aproboEvalTecnica.value = ''
          myRefEvalTecnica.value.disabled = false
          break;
        case 3:
          evalMedica.value = ''
          aproboEvalMedica.value = ''
          myRefEvalMedica.value.disabled = false
          break;

        default:
          true
      }


    } else {

      switch (f) {
        case 1:
          evalpsico.value = 'S'
          myRefEvalPsico.value.disabled = true
          break;
        case 2:
          evalTecnica.value = 'S'
          myRefEvalTecnica.value.disabled = true
          break;
        case 3:
          evalMedica.value = 'S'
          myRefEvalMedica.value.disabled = true
          break;
        default:
          true
      }

    }
  }

}

function validateAsistencia(value, f) {

  switch (f) {
    case 1:
      if (value === 'N') fechaevalpsico.value = null;
      else if (!fechaevalpsico.value) evalpsico.value = '';
      break;
    case 2:
      if (value === 'N')
        fechaEvalTecnica.value = null;
      else if (!fechaEvalTecnica.value) evalTecnica.value = '';
      if (value === 'N')
        aproboEvalTecnica.value = '';
      break;
    case 3:
      if (value === 'N') fechaEvalMedica.value = null;
      else if (!fechaEvalMedica.value) evalMedica.value = '';
      break;
    case 5:
      if (value === 'N') fechaContratado.value = null;
      break;
    default:
      break;
  }

}

const focusInput = () => {
  myInput.value?.focus();
};


async function entryObservacion(value, f) {

  const isResultado = value === 'NO ELEGIBLE' ? 'NO ES ELEGIBLE' : 'ES ELEGIBLE'

  if (observFinal.value == '' && value === 'NO ELEGIBLE') {

    const observacion = await Swal.fire({
      input: "textarea",
      inputLabel: "Esta observación es opcional",
      inputPlaceholder: `ESCRIBA ¿POR QUE? EL CANDIDATO ${isResultado}`,
    })


    if (observacion.value) {
      observFinal.value = observacion.value
    }
  }

  finalizaProceso(value, f)

}




function loadDataObj() {

  const formData = {
    AspiraSueldo: aspirasueldo.value,
    TipoMoneda: tipomoneda.value ? tipomoneda.value : '',
    BonifComision: bonifcomision.value,
    FechaPsico: fechaevalpsico.value,
    EvalPsico: evalpsico.value ? evalpsico.value : '',
    AproboEvalPsico: aproboEvalPsico.value ? aproboEvalPsico.value : '',
    ObservPsico: observPsico.value ? observPsico.value : '',
    FechaEvalTecnica: fechaEvalTecnica.value,
    EvalTecnica: evalTecnica.value ? evalTecnica.value : '',
    AproboEvalTecnica: aproboEvalTecnica.value ? aproboEvalTecnica.value : '',
    ObservTecnica: observTecnica.value ? observTecnica.value : '',
    FechaEvalMedica: fechaEvalMedica.value,
    EvalMedica: evalMedica.value ? evalMedica.value : '',
    AproboEvalMedica: aproboEvalMedica.value ? aproboEvalMedica.value : '',
    ObservMedica: observMedica.value ? observMedica.value : '',
    FechaVerifAp: fechaVerifAp.value,
    FechaRecepAp: fechaRecepAp.value,
    AptoAp: aptoap.value ? aptoap.value : '',
    ObservAp: observAp.value ? observAp.value : '',
    Contratado: contratado.value ? contratado.value : '',
    FechaContratado: fechaContratado.value,
    ObservContratado: observContratado.value ? observContratado.value : '',
    EstatusEntrevista: estatusEntrevista.value ? estatusEntrevista.value : '',
    Asistencia: asistencia.value ? asistencia.value : 'S',
    Limitante: limitante.value,
    ObservFinal: observFinal.value ? observFinal.value : '',
    Estatus: estatus.value,
    BotasSeguridad: botasSeguridad.value,
    UsrAct: userName,
    FecAct: ObtenerFecha()
  }


  for (let clave in formData) { //Aqui elimino los objectos que vengan vacios
    if (formData.hasOwnProperty(clave)) {
      if (formData[clave] == null) {
        delete formData[clave]
      }
    }
  }


  return formData
}


async function finalizaProceso(value, f) {

 return //queda desabilitado ya que es el usuario quien cierra la entrevista

  let finaliza = false
  let formData = {}

  switch (true) {

    case f === 0: //PESTANA GESTION HUMANA

      if (value === 'NO ELEGIBLE') {

        const swalWithBootstrapButtons = Swal.mixin({
          customClass: {
            confirmButton: 'btn btn-success',
            cancelButton: 'btn btn-danger'
          },
          buttonsStyling: false
        })

        swalWithBootstrapButtons.fire({
          title: '¿Estas seguro?',
          text: "¿Quieres finalizar el proceso de la Entrevista?",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Si, Finalizar!',
          cancelButtonText: 'No Finalizar!',
          reverseButtons: true
        }).then( async (result) => {
          if (result.isConfirmed) {

            formData = loadDataObj()
            formData.Estatus = 3
            formData.Contratado = 'N'

            const where = {
                  Id: bdEntrevCandidatos.value[0].Id,
                }

              //Aqui Actualizamos en el Backend
              await service.update({data:formData, params: where, token: token})

            clearFields()
            focusInput()
            refrescar()


            swalWithBootstrapButtons.fire(
              'Finalizado!',
              'El proceso de la entrevista ha finalizado ',
              'success'
            )
          } else if (
            /* Read more about handling dismissals below */
            result.dismiss === Swal.DismissReason.cancel
          ) {
            swalWithBootstrapButtons.fire(
              'Cancelado',
              'Operación Cancelada',
              'error'
            )
            estatusEntrevista.value = ''
          }
        })

      } else { // SI ES ELEGIBLE

        contratado.value = ''
        estatus.value = 2

      }

    case f === 1:

      let evaluacionExtras = bdEvaluaciones.value.filter(evaluacion => evaluacion?.IdEntrevista === bdEntrevCandidatos?.value[0].Id && evaluacion?.IdEvaluacion === 1).reduce((prev, current) => (prev?.FecCrea > current?.FecCrea) ? prev : current, [])

      if (value === 'N' && fechaevalpsico.value && !evaluacionExtras.Id) {
        finaliza = true
        currentStep.value--;
      } else if (!fechaevalpsico.value) {
        finaliza = false
        // aproboEvalPsico.value = ''  
      }

      if (evaluacionExtras.Id) {

        if (evaluacionExtras.Aprobo === 'N' && evaluacionExtras.Fecha) {
          finaliza = true
          currentStep.value--;
        } else if (evaluacionExtras.Aprobo === 'S') {
          finaliza = false
          //  currentStep.value++;
          // aproboEvalPsico.value = ''  
        }
      }

      break;


    case f === 2:

      let evaluacionTecnicaExtras = bdEvaluaciones.value.filter(evaluacion => evaluacion?.IdEntrevista === bdEntrevCandidatos?.value[0].Id && evaluacion?.IdEvaluacion === 3).reduce((prev, current) => (prev?.FecCrea > current?.FecCrea) ? prev : current, []);


      if (value === 'N' && fechaEvalTecnica.value && !evaluacionTecnicaExtras.Id) {
        finaliza = true
        //    currentStep.value--;
      } else if (!fechaEvalTecnica.value) {

        finaliza = false
        aproboEvalTecnica.value = ''
      }

      if (evaluacionTecnicaExtras.Id) {

        if (evaluacionTecnicaExtras.Aprobo === 'N' && evaluacionTecnicaExtras.Fecha) {
          finaliza = true
          currentStep.value--;
        } else if (evaluacionTecnicaExtras.Aprobo === 'S') {
          finaliza = false
          //currentStep.value++;
          //  aproboEvalTecnica.value = ''   
        }
      }

      break;


    case f === 3:

      if (value === 'N' && fechaVerifAp.value && fechaRecepAp.value) {
        finaliza = true
      } else if (!fechaVerifAp.value || !fechaRecepAp.value) {
        finaliza = false
        aptoap.value = ''
      }

      break;

    case f === 4:

      let evaluacionMedicaExtras = bdEvaluaciones.value.filter(evaluacion => evaluacion?.IdEntrevista === bdEntrevCandidatos?.value[0].Id && evaluacion?.IdEvaluacion === 2).reduce((prev, current) => (prev?.FecCrea > current?.FecCrea) ? prev : current, []);

      if (value === 'N' && fechaEvalMedica.value && !evaluacionMedicaExtras.Id) {
        finaliza = true
        currentStep.value--;
      } else if (!fechaEvalMedica.value) {
        finaliza = false
        //  aproboEvalMedica.value = ''  
      }


      if (evaluacionMedicaExtras.Id) {

        if (evaluacionMedicaExtras.Aprobo === 'N' && evaluacionMedicaExtras.Fecha) {
          finaliza = true
          currentStep.value--;
        } else if (evaluacionMedicaExtras.Aprobo === 'S') {
          finaliza = false
          //   currentStep.value++;
          //  aproboEvalMedica.value = ''   
        }
      }

      break;
    default:
      break;
  }


  if (finaliza) {


    const swalWithBootstrapButtons = Swal.mixin({
      customClass: {
        confirmButton: 'btn btn-success',
        cancelButton: 'btn btn-danger'
      },
      buttonsStyling: false
    })

    swalWithBootstrapButtons.fire({
      title: '¿Estas seguro?',
      text: "El candidato no aprobó la evaluación, Desea finalizar el proceso de la Entrevista!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Si, Finalizar!',
      cancelButtonText: 'No Finalizar',
      reverseButtons: true
    }).then( async (result) => {
      if (result.isConfirmed) {

        formData = loadDataObj()
        formData.Estatus = 3
        formData.Contratado = 'N'
 
        const where = {
                  Id: bdEntrevCandidatos.value[0].Id,
                }

      //Aqui Actualizamos en el Backend
      await service.update({data:formData, params: where, token: token})

        clearFields()
        focusInput()
        refrescar()

        swalWithBootstrapButtons.fire(
          'Finalizado!',
          'El proceso de la entrevista ha finalizado ',
          'success'
        )
      } else if (
        /* Read more about handling dismissals below */
        result.dismiss === Swal.DismissReason.cancel
      ) {

        if (f === 2) {
          fechaEvalTecnica.value = ''
          evalTecnica.value = ''
          aproboEvalTecnica.value = ''
          observTecnica.value = ''
          myRefEvalTecnica.value.disabled = false
        }


        f === 3 ? aptoap.value = '' : false

        swalWithBootstrapButtons.fire(
          'Cancelado',
          '',
          'error'
        )
      }
    })

  }

}

function validateStatus(value) {

  const error = validarEvaluaciones()

  value === 'N' || value === '' ? fechaContratado.value = null : null

  value === 'S' || value === 'N' ? cerrarEntrevistaista.value = true : cerrarEntrevistaista.value = false

  validateAsistencia(value, 5)
  //estatus.value = value === 'S' || value === 'N' ? 3 : 2;    
  // estatus.value = error ? 2 : 3
}

function validarEvaluaciones() {

  const Gh = estatusEntrevista.value === 'ELEGIBLE' ? true : true
  const Ep = aproboEvalPsico.value === '' ? false : true
  const Et = aproboEvalTecnica.value === '' ? false : true
  const EA = aptoap.value === '' ? false : true
  const EM = aproboEvalMedica.value === '' ? false : true
  let error = false

  if ((!Gh || !Ep || !Et || !EA || !EM)) error = true

  return error
}

async function respond(receptor) {

  await serviceGestorSolicitudes.filter(userName, 0)

  const found = bdSolicitudes.value.filter(data => data.Cedula == cedula.value && data.Estatus === 'ABIERTO' && data.Receptor == receptor)

  if (found.length >= 1) {

    const Toast = Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
      }
    });
    Toast.fire({
      icon: "warning",
      title: "El candidato, tiene una solicitud abierta, verifique en el gestor de solicitudes"
    });

  } else {
   await  guardarDatos()
    router.push({ name: 'gestorsolicitudes', params: { param: cedula.value } });
  }
}

async function cerrarEntrevista() {


  if (contratado.value === 'S' && !fechaContratado.value) {

    return Swal.fire({
      icon: 'error',
      title: '¡ATENCIÓN!',
      text: `La fecha de contratación es obligatoria`,
    })

  }

  let formData = {}

  const swalWithBootstrapButtons = Swal.mixin({
    customClass: {
      confirmButton: 'btn btn-success',
      cancelButton: 'btn btn-danger'
    },
    buttonsStyling: false
  })

  swalWithBootstrapButtons.fire({
    title: '¿Estas seguro?',
    text: "Deseas finalizar el proceso de la entrevista",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Si, finalizar!',
    cancelButtonText: 'No finalizar',
    reverseButtons: true
  }).then(async (result) => {
    if (result.isConfirmed) {

      formData = loadDataObj()
      formData.Estatus = 3

    const where = {
            Id: bdEntrevCandidatos.value[0].Id,
          }

      //Aqui Actualizamos en el Backend
      await service.update({data:formData, params: where, token: token})

      clearFields()
      focusInput()
      refrescar()

      swalWithBootstrapButtons.fire(
        'Finalizado!',
        'El proceso de la entrevista ha finalizado ',
        'success'
      )
    } else if (
      /* Read more about handling dismissals below */
      result.dismiss === Swal.DismissReason.cancel
    ) {

      swalWithBootstrapButtons.fire(
        'Cancelado',
        '',
        'error'
      )
    }
  })

}

const abrirModalEvakuacion = () => openModal.value = true
const cerrarModal = () => {
  
  openModal.value = false
  cerrarEntrevista()
  

}
</script>


<template>

<ModalEvaluations
:openModal=openModal
:gh="estatusEntrevista"
:ep="aproboEvalPsico"
:et="aproboEvalTecnica"
:ea="aptoap"
:em="aproboEvalMedica"
@closeModal="cerrarModal"
>
</ModalEvaluations>

  <div class="row g-3" style="justify-content: center;">
    
    <div class="col-lg-4">
      <div class="card mb-4">
        <div class="card-body text-center">

          <div v-if="dataCandidato[0]?.UrlFoto" class="imgresponsive">
            <img :src=urlDefault+dataCandidato[0]?.UrlFoto alt="foto" class="img-fluid foto">
          </div>

          <div v-else class="imgresponsive">
            <img src="../assets/img/Profile-Candidato.png" alt="foto" class="rounded-circle img-fluid">
          </div>

          <div :hidden="isCandidato">
            <h5 class="my-3">{{ dataCandidato[0]?.Nombre }} {{ dataCandidato[0]?.Apellido }}</h5>
            <p class="text-muted mb-1"><strong>Cédula:</strong> {{ dataCandidato[0]?.Cedula }}</p>
            <p class="text-muted mb-1"><strong>Fecha Nacimiento:</strong> {{
              FormatearFecha(dataCandidato[0]?.FecNacimiento) }}</p>
            <p class="text-muted mb-1"><strong>Teléfono:</strong> {{ dataCandidato[0]?.Telefono }}</p>
            <p class="text-muted mb-1"><strong>Edad:</strong> {{
              calcularEdad(FormatearFecha(dataCandidato[0]?.FecNacimiento)) }}</p>
          </div>
        </div>
      </div>
      <div v-if="loading">
        <Spinner />
      </div>
      <div v-if="!loading" class="input-group">
        <input type="text" ref="myInput" @change="SearchCandidatos" id="cedula" v-model="cedula"
          placeholder="Escribe el nro de cédula" class="form-control form-control-lg" aria-describedby="btnGroupAddon">
        <div class="input-group-text btn-success" @click="SearchCandidatos" id="btnGroupAddon"> <i
            class="fa fa-search"></i>

        </div>
      </div>


    </div>

  </div>

  <section class="order-form m-4 " :hidden="isCandidato">

    <div class="row justify-content-center align-items-center">
      <ul class="list-group list-group-horizontal position-relative overflow-auto w-75">
        <li class="list-group-item">
          <div class="d-inline-flex align-items-center justify-content-center text-white rounded m-1 me-2"
            style="background-color: #ff4500; width: 20px; height: 20px;">
            <i class="bi bi-diamond-fill fa-lg"></i>
          </div>Fecha Vacante:
          {{ FormatearFecha(bdEntrevCandidatos[0]?.FechaVacante) }}
        </li>
        <li class="list-group-item">
          <div class="d-inline-flex align-items-center justify-content-center text-white rounded m-1 me-2"
            style="background-color: #ff4500; width: 20px; height: 20px;">
            <i class="bi bi-diamond-fill fa-lg"></i>
          </div>Fecha Entrevista:
          {{ FormatearFecha(bdEntrevCandidatos[0]?.FechaEntrevista) }}
        </li>
        <li class="list-group-item">
          <div class="d-inline-flex align-items-center justify-content-center text-white rounded m-1 me-2"
            style="background-color: #ff4500; width: 20px; height: 20px;">
            <i class="bi bi-diamond-fill fa-lg"></i>
          </div>Hora Pautada:
          {{ bdEntrevCandidatos[0]?.HoraEntrevista }}
        </li>
      </ul>
    </div>

    <p class="required-field text-wrap">(*) Campos obligatorios</p>

    <div>
      <div class="progress">
        <div class="progress-bar" role="progressbar" :style="{ width: progress + '%' }"></div>
      </div>

      <div class="steps">
        <div v-for="(step, index) in steps" :key="index" class="step" :class="{ active: currentStep === index }"
          style="cursor:pointer">
          {{ step }}
        </div>
      </div>

      <!-- <div class="d-grid gap-2 d-md-flex justify-content-md-end">
        <button @click="prevStep" class="btn btn-submit" :disabled="currentStep === 0"><i
            class="bi bi-arrow-left-circle-fill"></i> Anterior</button>
        <button @click="nextStep" class="btn btn-clear" :disabled="currentStep === steps.length - 1">Siguiente <i
            class="bi bi-arrow-right-circle-fill"></i></button>
      </div> -->


      <form id="msform" v-on:submit.prevent="agregarDatos">

        <!--PANEL DE DATOS GESTION HUMANA-->
        <fieldset v-if="currentStep === 0" id="primero-fieldset">

          <div class="form-card">
            <div class="col-7">
              <h4>Datos basicos de la entrevista: </h4> Paso 1 - 6
            </div>


            <!-- aqui componente upload Para el Proceso de carga de la foto  -->
            <!-- <UploadComponent
      :Id = bdEntrevCandidatos[0]?.IdCandidato
      :Url = dataCandidato[0]?.UrlFoto
      /> -->

            <!-- aqui componente upload Para el Proceso de carga de la foto  -->
            <!-- <UploadComponent2
      :Id = bdEntrevCandidatos[0]?.IdCandidato
      :Url = dataCandidato[0]?.UrlFoto
      /> -->

            <component :is='UploadComponent2' :Id=bdEntrevCandidatos[0]?.IdCandidato :Url=dataCandidato[0]?.UrlFoto />



            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label class="form-label">Aspiración salarial del candidato*</label>
                  <input type="number" class="form-control" required v-model="aspirasueldo" id="aspirasueldo" />
                </div>
              </div>
            </div>


            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label class="form-label">¿Tipo de moneda?*</label>
                  <select class="form-select" id="tipomoneda" required aria-label="Floating label select example"
                    v-model="tipomoneda">
                    <option value=''>Seleccione una opción</option>
                    <option selected value="USD">USD</option>
                  </select>

                </div>
              </div>
            </div>


            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label class="form-label">Bono / comisiones</label>
                  <input type="number" class="form-control" v-model="bonifcomision" id="bonifcomision" />
                </div>
              </div>
            </div>


            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label class="form-label"> ¿Posee botas de seguridad?*</label>
                  <select class="form-select" id="botasseguridad" required aria-label="Floating label select example"
                    v-model="botasSeguridad">
                    <option value="N/A">NO APLICA</option>
                    <option value="Si">SI</option>
                    <option value="No">NO</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label class="form-label"> ¿Resultado?*</label>
                  <select class="form-select" id="estatusEntrevista" required
                    @change="entryObservacion(estatusEntrevista, 0)" aria-label="Floating label select example"
                    v-model="estatusEntrevista">
                    <option value="ELEGIBLE">ELEGIBLE</option>
                    <option value="NO ELEGIBLE">NO ELEGIBLE</option>
                  </select>
                </div>
              </div>
            </div>


            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <div class="form-floating">
                    <textarea class="form-control" placeholder="Entrevista" v-model="observFinal" id="observFinal"
                      style="height: 150px"></textarea>
                    <label>Observación</label>
                  </div>
                </div>
              </div>
            </div>

          </div>


        </fieldset>

        <!--PANEL DE PSICOLOGIA-->
        <fieldset v-if="currentStep === 1" id="segundo-fieldset">

          <div class="form-card">
            <div class="col-7">
              <h4>Evaluación psícologica: </h4> Paso 2 - 6
            </div>
            <div class="d-grid gap-2 d-md-flex justify-content-md-center">
              <!-- <button type="button" @click="respond('psicologia@tiendasdaka.com')" class="btn btn-success btn-sm">Enviar
                solicitud</button> -->

              <div class="card_solicitud">
                      <div class="content_solicitud">
                          <span class="title_solicitud">Solicitud de psicología</span>
                          <div class="desc_solicitud">Haga clic aqui para enviar una solicitud psicológica</div> 
                          <div class="actions_solicitud">
                              <div>
                                  <a href="#" class="send_solicitud" @click="respond('psicologia@tiendasdaka.com')">Enviar Solicitud</a>
                              </div>
                  
                          </div>    
                      </div>
              </div>
            </div>
            <div class="row mt-3 mx-4">
              <div class="col-12">
                <label class="order-form-label">Fecha evaluación psícologica</label>
              </div>
              <div class="col-12">
                <!-- estoy colocando zona horaria de china ya que hay un problema con el datepicker wque le resta un dia -->
                <VueDatePicker v-model="fechaevalpsico" disabled position="right" dark
                  @update:model-value="validateDate(fechaevalpsico, bdEntrevCandidatos[0]?.FechaEntrevista, 1)"
                  format="dd-MM-yyyy" :timezone="'Asia/Shanghai'" locale="es" id="fechaevalpsico"></VueDatePicker>
              </div>
            </div>



            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label class="form-label"> ¿Asistio a la evaluación psicológica?</label>
                  <select class="form-select" id="evalpsico" disabled @change="validateAsistencia(evalpsico, 1)"
                    v-model="evalpsico" ref="myRefEvalPsico" aria-label="Floating label select example">
                    <option value=''>Seleccione una opción</option>
                    <option value="S">Si</option>
                    <option value="N">No</option>
                  </select>

                </div>
              </div>
            </div>


            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label class="form-label"> ¿Aprobo la evaluación psicológica?</label>
                  <select class="form-select" id="aproboEvalPsico" disabled v-model="aproboEvalPsico"
                    @change="finalizaProceso(aproboEvalPsico, 1)" aria-label="Floating label select example">
                    <option value=''>Seleccione una opción</option>
                    <option value="S">Si</option>
                    <option value="N">No</option>
                  </select>

                </div>
              </div>
            </div>

            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <div class="form-floating">
                    <textarea class="form-control" placeholder="Entrevista" v-model="observPsico" disabled
                      id="observPsico" style="height: 150px"></textarea>
                    <label>Observación</label>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- <div class="m-2">
  <ListadoEvaluaciones
  :IdEvaluacion = 1
  :IdEntrevista = bdEntrevCandidatos[0]?.Id
  />
  </div> -->
          <!-- <Evaluaciones 
  :IdEvaluacion = 1
  :IdEntrevista = bdEntrevCandidatos[0]?.Id
  /> -->

          <component :is='Evaluaciones' :IdEvaluacion=1 :IdEntrevista=bdEntrevCandidatos[0]?.Id />


        </fieldset>


 
        <!--PANEL DE EVALUACION TECNICA-->
        <fieldset v-if="currentStep === 2" id="tercero-fieldset">

          <div class="form-card">
            <div class="col-7">
              <h4>Evaluación técnica: </h4> Paso 3 - 6
            </div>


            <div class="row mt-3 mx-4">
              <div class="col-12">
                <label class="order-form-label">Fecha evaluación técnica</label>
              </div>
              <div class="col-12">
                <VueDatePicker v-model="fechaEvalTecnica"
                  @update:model-value="validateDate(fechaEvalTecnica, bdEntrevCandidatos[0]?.FechaEntrevista, 2)" dark
                  format="dd-MM-yyyy" :timezone="'Asia/Shanghai'" locale="es" id="fechaEvalTecnica"></VueDatePicker>
              </div>
            </div>



            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label class="form-label"> ¿Asistio a la evaluación técnica?</label>
                  <select class="form-select" id="evalTecnica" @change="validateAsistencia(evalTecnica, 2)"
                    ref="myRefEvalTecnica" v-model="evalTecnica" aria-label="Floating label select example">
                    <option value=''>Seleccione una opción</option>
                    <option value="S">Si</option>
                    <option value="N">No</option>
                  </select>

                </div>
              </div>
            </div>


            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label class="form-label"> ¿Aprobo la evaluación técnica?</label>
                  <select class="form-select" id="aproboEvalTecnica" ref="myRefAproboEvalTecnica"
                    @change="finalizaProceso(aproboEvalTecnica, 2)" v-model="aproboEvalTecnica"
                    aria-label="Floating label select example">
                    <option value=''>Seleccione una opción</option>
                    <option value="S">Si</option>
                    <option value="N">No</option>
                  </select>

                </div>
              </div>
            </div>

            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <div class="form-floating">
                    <textarea class="form-control" placeholder="observacion" v-model="observTecnica" id="observTecnica"
                      style="height: 150px"></textarea>
                    <label>Observación</label>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- <div v-if="bdEntrevCandidatos[0]?.FechaEvalTecnica">
 <Evaluaciones 
  :IdEvaluacion = 3
  :IdEntrevista = bdEntrevCandidatos[0]?.Id
   @callTofinalizaProceso="finalizaProceso"
  /> 
</div> -->

          <component :is="bdEntrevCandidatos[0]?.FechaEvalTecnica ? Evaluaciones : ''" :IdEvaluacion=3
            :IdEntrevista=bdEntrevCandidatos[0]?.Id @callTofinalizaProceso="finalizaProceso" />


        </fieldset>

        <!--PANEL VERIFICACION AP-->
        <fieldset v-if="currentStep === 3" id="cuarto-fieldset">

          <div class="form-card">
            <div class="col-7">
              <h4>Verificación AP </h4> Paso 4 - 6
            </div>


            <div class="row mt-3 mx-4">
              <div class="col-12">
                <label class="order-form-label">Fecha de envío </label>
              </div>
              <div class="col-12">
                <VueDatePicker v-model="fechaVerifAp"
                  @update:model-value="validateDate(fechaVerifAp, bdEntrevCandidatos[0]?.FechaEntrevista, 4)" dark
                  format="dd-MM-yyyy" :timezone="'Asia/Shanghai'" locale="es" id="fechaVerifAp"></VueDatePicker>
              </div>
            </div>


            <div class="row mt-3 mx-4">
              <div class="col-12">
                <label class="order-form-label">Fecha de recepción </label>
              </div>
              <div class="col-12">
                <VueDatePicker v-model="fechaRecepAp"
                  @update:model-value="validateDate(fechaRecepAp, bdEntrevCandidatos[0]?.FechaEntrevista, 4)" dark
                  format="dd-MM-yyyy" :timezone="'Asia/Shanghai'" locale="es" id="fechaRecepAp"></VueDatePicker>
              </div>
            </div>


            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label class="form-label"> ¿Es Apto?</label>
                  <select class="form-select" id="aptoap" @change="finalizaProceso(aptoap, 3)" v-model="aptoap"
                    aria-label="Floating label select example">
                    <option value=''>Seleccione una opción</option>
                    <option value="S">Si</option>
                    <option value="N">No</option>
                  </select>

                </div>
              </div>
            </div>

            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <div class="form-floating">
                    <textarea class="form-control" placeholder="Observación" v-model="observAp" id="observAp"
                      style="height: 150px"></textarea>
                    <label>Observación</label>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </fieldset>



        <!--PANEL DE EVALUACION MEDICA-->
        <fieldset v-if="currentStep === 4" id="quinto-fieldset">

          <div class="form-card">
            <div class="col-7">
              <h4>Evaluación médica: </h4> Paso 5 - 6
            </div>

            <div class="d-grid gap-2 d-md-flex justify-content-md-center">

              
              <!-- <button type="button" @click="respond('medica@tiendasdaka.com')" class="btn btn-success btn-sm">Enviar
                Solicitud</button> -->

                <div class="card_solicitud">
                      <div class="content_solicitud">
                          <span class="title_solicitud">Solicitud Médica</span>
                          <div class="desc_solicitud">Haga clic aqui para enviar una solicitud médica</div> 
                          <div class="actions_solicitud">
                              <div>
                                  <a href="#" class="send_solicitud" @click="respond('medica@tiendasdaka.com')">Enviar Solicitud</a>
                              </div>
                  
                          </div>    
                      </div>
              </div>
            </div>

            <div class="row mt-3 mx-4">
              <div class="col-12">
                <label class="order-form-label">Fecha evaluación médica </label>
              </div>
              <div class="col-12">
                <VueDatePicker v-model="fechaEvalMedica" disabled
                  @update:model-value="validateDate(fechaEvalMedica, bdEntrevCandidatos[0]?.FechaEntrevista, 3)" dark
                  format="dd-MM-yyyy" :timezone="'Asia/Shanghai'" locale="es" id="fechaEvalMedica"></VueDatePicker>
              </div>
            </div>



            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label class="form-label"> ¿Asistio a la evaluación médica?</label>
                  <select class="form-select" id="evalMedica" @change="validateAsistencia(evalMedica, 3)"
                    v-model="evalMedica" disabled ref="myRefEvalMedica" aria-label="Floating label select example">
                    <option value=''>Seleccione una opción</option>
                    <option value="S">Si</option>
                    <option value="N">No</option>
                  </select>

                </div>
              </div>
            </div>


            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label class="form-label"> ¿Aprobo la evaluación médica?</label>
                  <select class="form-select" id="aproboEvalMedica" @change="finalizaProceso(aproboEvalMedica, 4)"
                    v-model="aproboEvalMedica" disabled aria-label="Floating label select example">
                    <option value=''>Seleccione una opción</option>
                    <option value="S">Si</option>
                    <option value="N">No</option>
                  </select>

                </div>
              </div>
            </div>

            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <div class="form-floating">
                    <textarea class="form-control" placeholder="Entrevista" v-model="observMedica" disabled
                      id="observMedica" style="height: 150px"></textarea>
                    <label>Observación</label>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- <Evaluaciones 
  :IdEvaluacion = 2
  :IdEntrevista = bdEntrevCandidatos[0]?.Id
  /> -->

          <component :is='Evaluaciones' :IdEvaluacion=2 :IdEntrevista=bdEntrevCandidatos[0]?.Id />

        </fieldset>




        <!--PANEL RESULTADO FINAL-->
        <fieldset v-if="currentStep === 5" id="ultimo-fieldset">

          <div class="form-card">
            <div class="col-7">
              <h4>Resultado final de la entrevista </h4> Paso 6 - 6
            </div>

            <div class="row mt-3 mx-4">

              <div v-if="cerrarEntrevistaista || contratado" class="d-grid gap-2 d-md-flex justify-content-md-center">
                <button type="button" class="continue-application" @click="abrirModalEvakuacion">
                  <div>
                    <div class="pencil"></div>
                    <div class="folder">
                      <div class="top">
                        <svg viewBox="0 0 24 27">
                          <path
                            d="M1,0 L23,0 C23.5522847,-1.01453063e-16 24,0.44771525 24,1 L24,8.17157288 C24,8.70200585 23.7892863,9.21071368 23.4142136,9.58578644 L20.5857864,12.4142136 C20.2107137,12.7892863 20,13.2979941 20,13.8284271 L20,26 C20,26.5522847 19.5522847,27 19,27 L1,27 C0.44771525,27 6.76353751e-17,26.5522847 0,26 L0,1 C-6.76353751e-17,0.44771525 0.44771525,1.01453063e-16 1,0 Z">
                          </path>
                        </svg>
                      </div>
                      <div class="paper"></div>
                    </div>
                  </div>
                  F I N A L I Z A R - E N T R E V I S T A
                </button>
              </div>

            </div>

            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label class="form-label"> ¿Ha sido contratado?</label>
                  <select class="form-select" id="contratado" @change="validateStatus(contratado)"
                    aria-label="Floating label select example" v-model="contratado">
                    <option value=''>Seleccione una opción</option>
                    <option value="S">Si</option>
                    <option value="N">No</option>
                  </select>

                </div>
              </div>
            </div>


            <div v-if="contratado === 'S'" class="row mt-3 mx-4">
              <div class="col-12">
                <label class="order-form-label">Fecha de Contratación </label>
              </div>
              <div class="col-12">
                <VueDatePicker v-model="fechaContratado" required dark format="dd-MM-yyyy" :timezone="'Asia/Shanghai'"
                  locale="es" id="fechaContratado"></VueDatePicker>
              </div>
            </div>


            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <label for="limitante" class="form-label"> ¿Principales Limitantes De Selección?</label>
                  <select class="form-select" id="limitante" aria-label="Floating label select example"
                    v-model="limitante">
                    <option v-for="limitante in bdLimitantes" :key="limitante.Id" :value="limitante.Id">{{
                      limitante.Nombre }}</option>
                  </select>
                </div>
              </div>
            </div>


            <div class="row mt-3 mx-4">
              <div class="col-12">
                <div class="form-outline">
                  <div class="form-floating">
                    <textarea class="form-control" placeholder="Entrevista" v-model="observContratado"
                      id="observContratado" style="height: 150px"></textarea>
                    <label for="observContratado">Observación</label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </fieldset>

        <!-- <div class="d-grid gap-2 d-md-flex justify-content-md-end">
        <button @click="prevStep" class="btn btn-submit" :disabled="currentStep === 0"><i
            class="bi bi-arrow-left-circle-fill"></i> Anterior</button>
        <button @click="nextStep" class="btn btn-clear" :disabled="currentStep === steps.length - 1">Siguiente <i
            class="bi bi-arrow-right-circle-fill"></i></button>
      </div>
    -->

    <input type="submit" :class="['btn m-2 btn-lg', operation == 'Guardar Datos' ? 'btn-submit' : 'btn-success']"
          v-bind:value="operation" :disabled="isButtonSubmit"/>
        <input type="button" @click="clearFields" class="btn btn-clear btn-lg m-2" v-bind:value="operationReset" />

        <!-- <button type="button" @click="prevStep" :disabled="currentStep === 0" class="btn btn-success btn-lg m-2">Anterior</button>
        
        <button type="button" @click="nextStep" :disabled="currentStep === steps.length - 1" class="btn btn-success btn-lg m-2">Siguiente</button> -->

        <button type="button" class="button-3d" @click="prevStep" :disabled="currentStep === 0"><div class="button-top"><span class="material-icons">❮</span></div>
          <div class="button-bottom"></div>
          <div class="button-base"></div>
        </button>

        <button type="button" class="button-3d" @click="nextStep" :disabled="currentStep === steps.length - 1"><div class="button-top"><span class="material-icons">❯</span></div>
          <div class="button-bottom"></div>
          <div class="button-base"></div>
        </button>

        <button type="button" @click="salir" class="btn btn-dark btn-lg m-2">Salir</button>
      </form>


    </div>


  </section>
</template>

<style scoped>

.card_solicitud {
  max-width: 300px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  border-radius: 0.5rem;
  background: #606c88;
  background: -webkit-linear-gradient(to right, #3f4c6b, #606c88);
  background: linear-gradient(to right top, #3f4c6b, #606c88);
  padding: 1rem;
  color: rgb(107, 114, 128);
  box-shadow: 0px 87px 78px -39px rgba(0,0,0,0.4);
}

.content_solicitud {
  margin-left: 0.75rem;
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 400;
}

.title_solicitud {
  margin-bottom: 0.25rem;
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 600;
  color: rgb(255, 255, 255);
}

.desc_solicitud {
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 400;
  color: rgb(202, 200, 200);
}

.send_solicitud{
  width: 100%;
  display: inline-flex;
  justify-content: center;
  border-radius: 0.5rem;
  padding: 0.375rem 0.5rem;
  text-align: center;
  font-size: 0.75rem;
  line-height: 1rem;
  color: rgb(255, 255, 255);
  outline: 2px solid transparent;
  border: 1px solid rgba(253, 253, 253, 0.363);
}

.send_solicitud {
  background-color: #284385;
  font-weight: 600;
}

.send_solicitud:hover {
  background-color: #153586;
}

.continue-application {
  --color: #fff;
  --background: #BF0426;
  --background-hover: #004390;
  --background-left: #004390;
  --folder: #F3E9CB;
  --folder-inner: #BEB393;
  --paper: #FFFFFF;
  --paper-lines: #BBC1E1;
  --paper-behind: #E1E6F9;
  --pencil-cap: #fff;
  --pencil-top: #275EFE;
  --pencil-middle: #fff;
  --pencil-bottom: #5C86FF;
  --shadow: rgba(13, 15, 25, .2);
  border: none;
  outline: none;
  cursor: pointer;
  position: relative;
  border-radius: 5px;
  font-size: 14px;
  font-weight: 500;
  line-height: 19px;
  -webkit-appearance: none;
  -webkit-tap-highlight-color: transparent;
  padding: 17px 29px 17px 69px;
  transition: background 0.3s;
  color: var(--color);
  background: var(--bg, var(--background));
}

.continue-application>div {
  top: 0;
  left: 0;
  bottom: 0;
  width: 53px;
  position: absolute;
  overflow: hidden;
  border-radius: 5px 0 0 5px;
  background: var(--background-left);
}

.continue-application>div .folder {
  width: 23px;
  height: 27px;
  position: absolute;
  left: 15px;
  top: 13px;
}

.continue-application>div .folder .top {
  left: 0;
  top: 0;
  z-index: 2;
  position: absolute;
  transform: translateX(var(--fx, 0));
  transition: transform 0.4s ease var(--fd, 0.3s);
}

.continue-application>div .folder .top svg {
  width: 24px;
  height: 27px;
  display: block;
  fill: var(--folder);
  transform-origin: 0 50%;
  transition: transform 0.3s ease var(--fds, 0.45s);
  transform: perspective(120px) rotateY(var(--fr, 0deg));
}

.continue-application>div .folder:before,
.continue-application>div .folder:after,
.continue-application>div .folder .paper {
  content: "";
  position: absolute;
  left: var(--l, 0);
  top: var(--t, 0);
  width: var(--w, 100%);
  height: var(--h, 100%);
  border-radius: 1px;
  background: var(--b, var(--folder-inner));
}

.continue-application>div .folder:before {
  box-shadow: 0 1.5px 3px var(--shadow), 0 2.5px 5px var(--shadow), 0 3.5px 7px var(--shadow);
  transform: translateX(var(--fx, 0));
  transition: transform 0.4s ease var(--fd, 0.3s);
}

.continue-application>div .folder:after,
.continue-application>div .folder .paper {
  --l: 1px;
  --t: 1px;
  --w: 21px;
  --h: 25px;
  --b: var(--paper-behind);
}

.continue-application>div .folder:after {
  transform: translate(var(--pbx, 0), var(--pby, 0));
  transition: transform 0.4s ease var(--pbd, 0s);
}

.continue-application>div .folder .paper {
  z-index: 1;
  --b: var(--paper);
}

.continue-application>div .folder .paper:before,
.continue-application>div .folder .paper:after {
  content: "";
  width: var(--wp, 14px);
  height: 2px;
  border-radius: 1px;
  transform: scaleY(0.5);
  left: 3px;
  top: var(--tp, 3px);
  position: absolute;
  background: var(--paper-lines);
  box-shadow: 0 12px 0 0 var(--paper-lines), 0 24px 0 0 var(--paper-lines);
}

.continue-application>div .folder .paper:after {
  --tp: 6px;
  --wp: 10px;
}

.continue-application>div .pencil {
  height: 2px;
  width: 3px;
  border-radius: 1px 1px 0 0;
  top: 8px;
  left: 105%;
  position: absolute;
  z-index: 3;
  transform-origin: 50% 19px;
  background: var(--pencil-cap);
  transform: translateX(var(--pex, 0)) rotate(35deg);
  transition: transform 0.4s ease var(--pbd, 0s);
}

.continue-application>div .pencil:before,
.continue-application>div .pencil:after {
  content: "";
  position: absolute;
  display: block;
  background: var(--b, linear-gradient(var(--pencil-top) 55%, var(--pencil-middle) 55.1%, var(--pencil-middle) 60%, var(--pencil-bottom) 60.1%));
  width: var(--w, 5px);
  height: var(--h, 20px);
  border-radius: var(--br, 2px 2px 0 0);
  top: var(--t, 2px);
  left: var(--l, -1px);
}

.continue-application>div .pencil:before {
  -webkit-clip-path: polygon(0 5%, 5px 5%, 5px 17px, 50% 20px, 0 17px);
  clip-path: polygon(0 5%, 5px 5%, 5px 17px, 50% 20px, 0 17px);
}

.continue-application>div .pencil:after {
  --b: none;
  --w: 3px;
  --h: 6px;
  --br: 0 2px 1px 0;
  --t: 3px;
  --l: 3px;
  border-top: 1px solid var(--pencil-top);
  border-right: 1px solid var(--pencil-top);
}

.continue-application:before,
.continue-application:after {
  content: "";
  position: absolute;
  width: 10px;
  height: 2px;
  border-radius: 1px;
  background: var(--color);
  transform-origin: 9px 1px;
  transform: translateX(var(--cx, 0)) scale(0.5) rotate(var(--r, -45deg));
  top: 26px;
  right: 16px;
  transition: transform 0.3s;
}

.continue-application:after {
  --r: 45deg;
}

.continue-application:hover {
  --cx: 2px;
  --bg: var(--background-hover);
  --fx: -40px;
  --fr: -60deg;
  --fd: .15s;
  --fds: 0s;
  --pbx: 3px;
  --pby: -3px;
  --pbd: .15s;
  --pex: -24px;
}





.bg-light {
  background-color: #f9f7f3 !important;
  box-shadow: 0.5 1px 4px rgb(0, 0, 0, 0.5);
  background-color: #f9f7f3;

}


.required-field {
  color: red;
  font-size: small
}


.progress {
  margin-bottom: 1rem;
}

.steps {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.step {
  flex-grow: 1;
  text-align: center;
  color: #fff;
  background-color: #004390;
  padding: 0.5rem;
  border-radius: 4px;
}

.step.active {
  background-color: #feda02;
}

button {
  margin-right: 0.5rem;
}

#msform fieldset:not(:first-of-type) {
  display: none
}


#msform fieldset {
  background: white;
  border: 0 none;
  border-radius: 0.5rem;
  box-sizing: border-box;
  width: 100%;
  margin: 0;
  padding-bottom: 20px;
  position: relative
}


/* botones de desplazamiento */
.button-container {
  display: flex;
  justify-content: center;
  margin: 20px;
}

.button-3d {
  -webkit-appearance: none;
  appearance: none;
  position: relative;
  border-width: 0;
  padding: 0 8px;
  min-width: 4em;
  min-height: 4em;
  box-sizing: border-box;
  background: transparent;
  font: inherit;
  cursor: pointer;
  margin: 10px;
  border-radius: 20px;
}

.button-top {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 2;
  padding: 8px 16px;
  transform: translateY(0);
  color: #fff;
  background-image: linear-gradient(145deg, #004390, #009CFF);
  text-shadow: 0 -1px rgba(0, 0, 0, 0.25);
  border-radius: 20px;
  transition: transform 0.3s, border-radius 0.3s, background 10s;
}

.button-3d:active .button-top {
  border-radius: 10px 10px 8px 8px / 8px;
  transform: translateY(2px);
  background-image: linear-gradient(145deg, #009CFF, #004390);
}

.button-bottom {
  position: absolute;
  z-index: 1;
  bottom: 4px;
  left: 4px;
  border-radius: 20px;
  padding-top: 6px;
  width: calc(100% - 8px);
  height: calc(100% - 10px);
  background-image: linear-gradient(145deg, #009CFF, #004390);
  box-shadow: 0px 2px 3px 0px rgba(0, 0, 0, 0.5);
  transition: border-radius 0.2s, padding-top 0.2s;
}

.button-base {
  position: absolute;
  z-index: 0;
  top: 4px;
  left: 0;
  border-radius: 20px;
  width: 100%;
  height: calc(100% - 4px);
  background-color: rgba(0, 0, 0, 0.15);
  box-shadow: 0 1px 1px 0 rgba(255, 255, 255, 0.75),
    inset 0 2px 2px rgba(0, 0, 0, 0.25);
  transition: border-radius 0.2s, padding-top 0.2s;
}

.button-3d:active .button-bottom {
  border-radius: 10px 10px 8px 8px / 8px;
  padding-top: 0;
}

.button-3d:active .button-base {
  border-radius: 10px 10px 8px 8px / 8px;
}
</style>