import { ref } from 'vue'
import axios from 'axios';
import Entorno from '../composables/entorno'
import FormatearFecha from '../composables/formatearFecha'
import ObtenerFecha from '../composables/obtenerFecha'
import ServiceCandidatos from "../services/Candidatos"
import  ErrorConnectios from '../composables/errorsConnection'

const serviceCandidatos = new ServiceCandidatos()
const BdCandidatos   = serviceCandidatos.getFuentesData() 


const { RUTA } = Entorno();


class Service{

    constructor(){

        this.data = ref([])
        this.columns = ref([])

      
    }


    getFuentesData(){

        return this.data
    }

    getFuentesColumn(){

        return this.columns
    }

    async read(user,tPBandeja){
        try {
            const url = `${RUTA}/GestorSolicitudes`
            const response = await fetch(url);
            if (!response.ok) {  

              ErrorConnectios(response.status,response.statusText)
  
             }
            const json = await response.json();
            //this.data.value =  await json.body[0]
            await serviceCandidatos.fetchAll()
            this.data.value =  await json.body["recordset"].filter(data => tPBandeja === 0 ? data.Emisor == user : data.Receptor == user ).sort((a, b) => b.Id - a.Id).map(solicitud => {
              if (tPBandeja === 0) {
              const { IdEntrevista, ...rest } = solicitud; // Esto excluye el IdEntrevista del objeto restante
              return {
                ...rest,
                  Estatus: solicitud.Estatus === 4 ? 'ABIERTO' : 'CERRADO',
                  TipoSolicitud: solicitud.TipoSolicitud === 'SR' ? 'REVISION DE DOCUMENTO' : '**********',
                  FechaEmision: FormatearFecha(solicitud.FechaEmision),
                  Nombre: BdCandidatos.value.filter(item => item.Cedula == solicitud.Cedula)[0]?.Nombre,
                  Apellido: BdCandidatos.value.filter(item => item.Cedula == solicitud.Cedula)[0]?.Apellido
              };
            }else{

              return {
                ...solicitud,
                  Estatus: solicitud.Estatus === 4 ? 'ABIERTO' : 'CERRADO',
                  TipoSolicitud: solicitud.TipoSolicitud === 'SR' ? 'REVISION DE DOCUMENTO' : '**********',
                  FechaEmision: FormatearFecha(solicitud.FechaEmision),
                  Nombre: BdCandidatos.value.filter(item => item.Cedula == solicitud.Cedula)[0]?.Nombre,
                  Apellido: BdCandidatos.value.filter(item => item.Cedula == solicitud.Cedula)[0]?.Apellido
              };


            }
          });

          if (this.data.value.length == 0){
            this.data.value =  [{" ":"NO SE ENCONTRARON SOLICITUDES"}]
          }
          
            this.data.value.length > 0 ? this.columns.value =  Object.keys(this.data.value[0]).filter(key => {
              // Aquí debes especificar las claves que deseas obtener
              
              const excludedKeys = ['UsrCrea', 'FecCrea', 'UsrAct', 'FecAct', 'Asunto', 'Comentario','TipoSolicitud'];
              const specialKey = tPBandeja === 0 ? 'Emisor' : 'Receptor';
    
              return !excludedKeys.includes(key) && key !== specialKey;
              //return  key !== 'UsrCrea' && key !== 'FecCrea' && key !== 'UsrAct' && key !== 'FecAct' &&  key !== tPBandeja === 0 ? 'Emisor' : 'Receptor'  && key !== 'Id' && key !== 'Asunto' && key !== 'Comentario' ;
            
            }): null;
          } catch (error) {
            console.error(error);
          }
    }  



    async filter(user,tPBandeja){ //tPBandeja = TIPO DE BANDEJA / USUARIOS Y/0 PSICOLOGIA-MEDICA
      try {
        const url = `${RUTA}/GestorSolicitudes/filter/${user}/${tPBandeja}`
          const response = await fetch(url);
          if (!response.ok) {  

            ErrorConnectios(response.status,response.statusText)

           }
          const json = await response.json();
          this.data.value =  await json.body["recordset"]
          this.data.value.length > 0 ? this.columns.value =  Object.keys(this.data.value[0])
          : null
        } catch (error) {
          console.error(error);
        }
  } 

    async add(data){
        
        const url = `${RUTA}/GestorSolicitudes`

      await  axios.post(url, data)
          .then(function (response) {
      //      console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 


    async update(data){
        
        const url = `${RUTA}/GestorSolicitudes/u/`

        axios.post(url, data)
          .then(function (response) {
         //   console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 



    async updateEstatus(data){
        
      const url = `${RUTA}/GestorSolicitudes/estatus/`

      await axios.post(url, data)
        .then(function (response) {
       //   console.log(response);
        })
        .catch(function (error) {
          console.log(error);
        });
  } 


    async delete(Id){
        
        const url = `${RUTA}/GestorSolicitudes`

      await  axios.put(url, {
            Id: Id
          })
          .then(function (response) {
         //   console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 


    async allUnique(id) {
      try {
          const response = await axios.get(`${RUTA}/GestorSolicitudes/unique/${id}`);
          if (response.data.error) {  

            ErrorConnectios(response.status,response.statusText)
  
        }
          this.data.value = await response.data.body["recordset"];
      } catch (error) {
          console.error(error);
      }
  }


  async filterUnique({params}) {
    try {
        const response = await axios.get(`${RUTA}/GestorSolicitudes/solicitud`,{params});
        if (response.data.error) {  

          ErrorConnectios(response.status,response.statusText)

      }
        this.data.value = await response.data.body["recordset"];
    } catch (error) {
        console.error(error);
    }
}

  async tempSolicitudes() {
    try {
       const response = await axios.get(`${RUTA}/GestorSolicitudes/temp/`);
       if (response.data.error) {  

        ErrorConnectios(response.status,response.statusText)

    }
        this.data.value = await response.data.body["recordset"];
    } catch (error) {
        console.error(error);
    }
}

async addTempSolicitudes(arg1, arg2){
        
  const url = `${RUTA}/GestorSolicitudes/temp/`

  axios.post(url, {
      NumSolicitud:arg1,
      Usuario: arg2,
      UsrCrea:arg2,
      FecCrea:ObtenerFecha()
    })
    .then(function (response) {
//      console.log(response);
    })
    .catch(function (error) {
      console.log(error);
    });
} 



async deleteTempSolicitudes(Id){
        
  const url = `${RUTA}/GestorSolicitudes/temp`

  await axios.put(url, {
      Id: Id
    })
    .then(function (response) {
   //   console.log(response);
    })
    .catch(function (error) {
      console.log(error);
    });
} 


async uniquePagination({ params, token}) {

  const url = `${RUTA}/GestorSolicitudes/uniquePagination`;

  try {
    const response = await axios.get(url, { params, 
      headers: {
        'Content-type': 'application/json',
        'Authorization': `Bearer ${token}`, // notice the Bearer before your token
    }
    });
    if (response.data.error) {
      ErrorConnectios(response.status, response.statusText);
    }
    this.data.value = await response.data.body;

  } catch (error) {
    console.error(error);
  }
}


async allPagination({ params, token }) {
  const url = `${RUTA}/GestorSolicitudes/allPagination`;

  try {
    const response = await axios.get(url, { params,
      headers: {
        'Content-type': 'application/json',
        'Authorization': `Bearer ${token}`, // notice the Bearer before your token
    }
    });
    if (response.data.error) {
      ErrorConnectios(response.status, response.statusText);
    }
    this.data.value = await response.data.body;

  } catch (error) {
    console.error(error);
  }
}

}

export default Service