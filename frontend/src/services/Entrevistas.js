import { ref } from 'vue'
import axios from 'axios';
import Entorno from '../composables/entorno'
import  ErrorConnectios from '../composables/errorsConnection'
import { toast } from 'vue3-toastify';

const { RUTA, RUTA_V1 } = Entorno();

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

    async filtro(sucursal){
      try {
          const url = `${RUTA}/Entrevistas/filter/${sucursal}`
          const response = await fetch(url);

          if (!response.ok) {  

            ErrorConnectios(response.status,response.statusText)

           }

          const json = await response.json();
         // this.data.value =  await json.body[0];
         this.data.value =  await json.body["recordset"]
        } catch (error) {
          console.error(error);
        }
  } 

    async fetchAll(){
        try {
            const url = `${RUTA}/Entrevistas/`
            const response = await fetch(url);
            if (!response.ok) {  

              ErrorConnectios(response.status,response.statusText)

             }
            const json = await response.json();
           // this.data.value =  await json.body[0];
           this.data.value =  await json.body["recordset"]
          } catch (error) {
            console.error(error);
          }
    }  


   async fetchADetalleEntrevista(id) { 
    try {
        const response = await axios.get(`${RUTA}/Entrevistas/${id}`);
        if (response.data.error) {  

          ErrorConnectios(response.status,response.statusText)

      }
        this.data.value = await response.data.body["recordset"];
    } catch (error) {
        console.error(error);
    }
}


    async reporteGeneral(sucursal, sede){
      try {
          const url = `${RUTA}/Entrevistas/reporteGeneral/${sucursal}` 
          const response = await fetch(url);
          if (!response.ok) {  

            ErrorConnectios(response.status,response.statusText)

           }
          const json = await response.json();
          //this.data.value =  await json.body[0]
          this.data.value =  await json.body["recordset"].filter(data => (sucursal ? data.IdSucursal == sucursal : true) && (sede ? data.IdSede == sede : true));

          if (this.data.value.length == 0){
            this.data.value =  [{"Cedula":"NO EXISTEN DATA DE ENTREVISTAS"}]
          }

          this.columns.value =  Object.keys(this.data.value[0]).filter(key => {
            // Aquí debes especificar las claves que deseas obtener
           //return  key == 'Id' || key == 'FechaEntrevista' || key == 'HoraEntrevista'|| key == 'Cedula' || key == 'Nombre'  || key == 'Telefono'  || key == 'Cargo' || key == 'AspiraSueldo' || key == 'Asistencia' || key == 'Observaciones' || key == 'Resultado';
           return  key == 'Id' || key == 'Sucursal'|| key == 'FechaEntrevista' || key == 'Cedula' || key == 'Nombre' || key == 'Cargo' || key == 'AspiraSueldo' || key == 'Observaciones' || key == 'Resultado';
          });
        } catch (error) {
          console.error(error);
        }
  } 


  async reporteProgramadas(sucursal, sede){
    try {

        const url = `${RUTA}/Entrevistas/reporteGeneral/${sucursal}`     //Listado de entrevistas
        const response = await fetch(url);
        if (!response.ok) {  

          ErrorConnectios(response.status,response.statusText)

         }
        const json = await response.json();
        //this.data.value =  await json.body[0]
        this.data.value =  await json.body["recordset"].filter(data => data.Status === 1 && (sucursal ? data.IdSucursal == sucursal : true) && (sede ? data.IdSede == sede : true));
        
        if (this.data.value.length == 0){
          this.data.value =  [{"Cedula":"NO EXISTEN ENTREVISTAS PROGRAMADAS"}]
        }
       
        this.columns.value =  Object.keys(this.data.value[0]).filter(key => {
            // Aquí debes especificar las claves que deseas obtener
            return  key == 'Id' || key == 'Sucursal' || key == 'FechaEntrevista' || key == 'FechaVacante' || key == 'Cedula' || key == 'Nombre' || key == 'Cargo';
          });
      } catch (error) {
        console.error(error);
      }
} 


async reporteProcesadas(sucursal, sede){
  try {

      const url = `${RUTA}/Entrevistas/reporteGeneral/${sucursal}`   //Listado de entrevistas
      const response = await fetch(url);
      if (!response.ok) {  

        ErrorConnectios(response.status,response.statusText)

       }
      const json = await response.json();
      this.data.value =  await json.body["recordset"].filter(data => data.Status === 2 && (sucursal ? data.IdSucursal == sucursal : true) && (sede ? data.IdSede == sede : true));
      if (this.data.value.length == 0){
        this.data.value =  [{"Cedula":"NO EXISTEN ENTREVISTAS EN PROCESOS"}]
      }
      this.columns.value =  Object.keys(this.data.value[0]).filter(key => {
          // Aquí debes especificar las claves que deseas obtener
          return  key == 'Id' || key == 'Sucursal'|| key == 'FechaEntrevista' || key == 'Cedula' || key == 'Nombre' || key == 'Cargo' || key == 'AspiraSueldo' || key == 'Observaciones' || key == 'Resultado';
        });

    } catch (error) {
      console.error(error);
    }
} 


async reporteStatus(sucursal, sede){
  
  try {

      const url = `${RUTA}/Entrevistas/reporteGeneral/${sucursal}`   //Listado de entrevistas
      const response = await fetch(url);
      if (!response.ok) {  

        ErrorConnectios(response.status,response.statusText)

       }
      const json = await response.json();
      //this.data.value =  await json.body[0]
      this.data.value =  await json.body["recordset"].filter(data => (sucursal ? data.IdSucursal == sucursal : true) && (sede ? data.IdSede == sede : true));
      if (this.data.value.length == 0){
        this.data.value =  [{"Cedula":"NO EXISTEN DATA DE ENTREVISTAS"}]
      }
      this.columns.value =  Object.keys(this.data.value[0]).filter(key => {
          // Aquí debes especificar las claves que deseas obtener
          return  key == 'Id' || key == 'Sucursal'|| key == 'FechaEntrevista' || key == 'Cedula' || key == 'Nombre' || key == 'Asistencia' || key == 'Cargo' || key == 'Estatus' || key == 'Contratado' || key == 'FechaContratado';
        });
    } catch (error) {
      console.error(error);
    }
} 



  async fetchFilterProgram(sucursal,sede){
    try {
        const url = `${RUTA}/Entrevistas/fp/1/${sucursal}/${sede}` //listado de entrevistas programadas
        const response = await fetch(url);
        if (!response.ok) {  

          ErrorConnectios(response.status,response.statusText)

         }
        const json = await response.json();
       // this.data.value =  await json.body[0]
       this.data.value =  await json.body["recordset"]
       this.data.value.length > 0 ? this.columns.value =  Object.keys(this.data.value[0]).filter(key => {
            // Aquí debes especificar las claves que deseas obtener
           // return key !== 'UsrCrea' && key !== 'FecCrea' && key !== 'UsrAct' && key !== 'FecAct' && key !== 'Pais';
            return key == 'Id' || key == 'Cedula' || key == 'Nombre' || key == 'Apellido' || key == 'FechaEntrevista' || key == 'FechaVacante' ;
          }): null
      } catch (error) {
        console.error(error);
      }
} 

    async fetchPost(data){
        
        const url = `${RUTA}/Entrevistas`
       await  axios.post(url, {
            IdCandidato:data.idCandidato,
            FechaEntrevista:data.fechaentrevista,
            HoraEntrevista:data.horaEntrevista,
            FechaVacante:data.fechavacante,
            IdCargo:data.cargoVacante,
            IdSucursal:data.sucursal,
            IdRegion:data.region,
            IdSede:data.sede,
            IdFuente:data.fuente,
            Referido:data.referido,
            IdPersonaGh:data.personalgh,
            AspiraSueldo:data.aspirasueldo,
            TipoMoneda:data.tipomoneda,
            BonifComision:data.bonifcomision,
            FechaPsico:data.fechaevalpsico,
            EvalPsico:data.evalpsico,
            AproboEvalPsico:data.aproboEvalPsico,
            ObservPsico:data.observPsico,
            FechaEvalTecnica:data.fechaEvalTecnica,
            EvalTecnica:data.evalTecnica,
            AproboEvalTecnica:data.aproboEvalTecnica,
            ObservTecnica:data.observTecnica,
            FechaEvalMedica:data.fechaEvalMedica,
            EvalMedica:data.evalMedica,
            AproboEvalMedica:data.aproboEvalMedica,
            ObservMedica:data.observMedica,
            FechaVerifAp:data.fechaVerifAp,
            FechaRecepAp:data.fechaRecepAp,
            AptoAp:data.aptoap,
            ObservAp:data.observAp,
            Contratado:data.contratado,
            FechaContratado:data.fechaContratado,
            ObservContratado:data.observContratado,
            EstatusEntrevista:data.estatusEntrevista, 
            Asistencia:data.asistencia,
            Limitante:data.limitante,
            ObservFinal:data.observFinal,
            Estatus:data.estatus,
            BotasSeguridad: data.botasSeguridad,
            UsrCrea:data.usrCrea,
            FecCrea:data.fecCrea,
        })
          .then(function (response) {
        //    console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 


    async cargaMasiva(data){
      const url = `${RUTA}/Entrevistas`
      let response = null
     await axios.post(url, data)
        .then(function (response) {
      //    console.log(response);
        })
        .catch(function (error) {

           toast.error('Ocurrio un error. No se registraron las entrevistas, Verifique el archivo y el formato de las columnas', {
            position: toast.POSITION.BOTTOM_LEFT,
              transition: toast.TRANSITIONS.SLIDE,
              theme: 'dark'
          });
        });

  } 


    async fetchPostUpdate(data){
        
        const url = `${RUTA}/Entrevistas/u/`

        await axios.post(url, {
          Id:data.Id,
          FechaEntrevista:data.FechaEntrevista,
          HoraEntrevista:data.HoraEntrevista,
          FechaVacante:data.FechaVacante,
          CargoVacante:data.CargoVacante,
          Sucursal:data.Sucursal,
          Region:data.Region,
          Sede:data.Sede,
          Fuente:data.Fuente,
          Referido:data.Referido,
          Personalgh:data.PersonalGh,
          UsrAct:data.UsrAct,
          FecAct:data.FecAct
          })
          .then(function (response) {
         //   console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 


    async fetchPostUpdateEvaluaciones(data){
      let url = ''
    
      if(data.IdEvaluacion == 1){
       url = `${RUTA}/Entrevistas/e/`
      }else{
        url = `${RUTA}/Entrevistas/em/`
      }
      axios.post(url, {
        Id:data.IdEntrevista,
        IdEvaluacion:data.IdEvaluacion,
        Fecha: data.Fecha,
        Asistio:data.Asistio,
        Aprobo: data.Aprobo,
        Observacion:data.Observacion,
        UsrAct:data.UsrAct,
        FecAct:data.FecAct
        })
        .then(function (response) {
       //   console.log(response);
        })
        .catch(function (error) {
          console.log(error);
        });
  }


        async UpdateNull(data,id){
          let url = ''
    
          if(id == 1){
           url = `${RUTA}/Entrevistas/updateNull/`
          }else{
            url = `${RUTA}/Entrevistas/updateNullMedica/`
          }

          axios.post(url, {
            Id:data.IdEntrevista,
            UsrAct:data.UsrAct,
            FecAct:data.FecAct
            })
            .then(function (response) {
          //   console.log(response);
            })
            .catch(function (error) {
              console.log(error);
            });
      }



    async Upload(data){
        
      const url = `${RUTA}/Entrevistas/upload/`

      await axios.post(url, {
        Id:data.Id,
        UrlFoto:data.UrlFoto,
        UsrAct:data.UsrAct,
        FecAct:data.FecAct
        })
        .then(function (response) {
       //   console.log(response);
        })
        .catch(function (error) {
          console.log(error);
        });
  }

  //   async fetchPostUpdatEp(data){
      
  //   const url = `${RUTA}/Entrevistas/u/2`
 
  //    await axios.post(url, {
  //       Id:data.Id,
  //       AspiraSueldo:data.aspirasueldo,
  //       TipoMoneda:data.tipomoneda,
  //       BonifComision:data.bonifcomision,
  //       EstatusEntrevista:data.estatusEntrevista,
  //       FechaPsico:data.fechaevalpsico,
  //       EvalPsico:data.evalpsico,
  //       AproboEvalPsico:data.aproboEvalPsico,
  //       ObservPsico:data.observPsico,
  //       FechaEvalTecnica:data.fechaEvalTecnica,
  //       EvalTecnica:data.evalTecnica,
  //       AproboEvalTecnica:data.aproboEvalTecnica,
  //       ObservTecnica:data.observTecnica,
  //       FechaEvalMedica:data.fechaEvalMedica,
  //       EvalMedica:data.evalMedica,
  //       AproboEvalMedica:data.aproboEvalMedica,
  //       ObservMedica:data.observMedica,
  //       FechaVerifAp:data.fechaVerifAp,
  //       FechaRecepAp:data.fechaRecepAp,
  //       AptoAp:data.aptoap,
  //       ObservAp:data.observAp,
  //       Contratado:data.contratado,
  //       FechaContratado:data.fechaContratado,
  //       ObservContratado:data.observContratado,
  //       Limitante:data.limitante,
  //       ObservFinal:data.observFinal,
  //       Estatus:data.estatus,
  //       Asistencia:data.asistencia,
  //       BotasSeguridad: data.botasSeguridad,
  //       UsrAct:data.UsrAct,
  //       FecAct:data.FecAct
  //       })

  // } 


  //   async fetchPostUpdateProgram(data){
        
  //     const url = `${RUTA}/Entrevistas/u/1`

  //     await axios.post(url, {
  //       Id:data.Id,
  //       EstatusEntrevista:data.EstatusEntrevista,
  //       Contratado:data.Contratado,
  //       EvalPsico:data.EvalPsico,
  //       EvalTecnica:data.EvalTecnica,
  //       EvalMedica:data.EvalMedica,
  //       ObservFinal:data.ObservFinal,
  //       Estatus:data.Estatus,
  //       Asistencia:data.Asistencia,
  //       UsrAct:data.UsrAct,
  //       FecAct:data.FecAct 
  //       })
  //       .then(function (response) {
  //      //   console.log(response);
  //       })
  //       .catch(function (error) {
  //         console.log(error);
  //       });
  // } 


    // async fetchPut(Id){
        
    //     const url = `${RUTA}/Entrevistas`

    //     await axios.put(url, {
    //         Id: Id
    //       })
    //       .then(function (response) {
    //     //    console.log(response);
    //       })
    //       .catch(function (error) {
    //         console.log(error);
    //       });
    // } 




  //   async activarEntrevista(data){
        
  //     const url = `${RUTA}/Entrevistas/u/3`

  //     await axios.post(url, {
  //       Id:data.Id,
  //       Estatus:data.estatus,
  //       Asistencia:data.asistencia,
  //       UsrAct:data.UsrAct,
  //       FecAct:data.FecAct
  //       })
  //       .then(function (response) {
  //      //   console.log(response);
  //       })
  //       .catch(function (error) {
  //         console.log(error);
  //       });
  // } 


  async selected(id) {
    try {
        const response = await axios.get(`${RUTA}/Entrevistas/selected/${id}`);
        if (response.data.error) {  

          ErrorConnectios(response.status,response.statusText)

      }
        this.data.value = await response.data.body["recordset"];
    } catch (error) {
        console.error(error);
    }
  }

  //DESDE AQUI ES LA NUEVA VERSION

  async remove({ params, token }) {

    const url = `${RUTA_V1}/Entrevistas/`;

    await axios.delete(url,{
      headers: { 'Authorization': `Bearer ${token}` },
      data:{ params }
  })
  .catch(function (error) {
    console.error(error);
  });
  }

  async unique({ params, token }) {
    const url = new URL(`${RUTA_V1}/Entrevistas/unique`);
    // Agregar parámetros a la URL si es necesario
    Object.keys(params).forEach((key) =>
      url.searchParams.append(key, params[key])
    );

    try {
      const response = await axios.get(url.toString(), {
        headers: {
          Authorization: `Bearer ${token}`, //  token
        },
      });

      this.data.value = await response.data.body["recordset"];
    } catch (error) {
      console.error("Error al realizar la solicitud:", error);
    }
  }

  async update({data, params, token}) {
    const url = `${RUTA_V1}/Entrevistas/`;
    let response = null;
    await axios.put(url, { data, params }, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(function (resp) {
        response = resp;
      })
      .catch(function (error) {

        console.log('el error es ', error)
        response = error;
        // return toast.error("Ocurrio un error. No se pudo actualizar", {
        //   position: toast.POSITION.BOTTOM_LEFT,
        //   transition: toast.TRANSITIONS.SLIDE,
        //   autoClose: 2000,
        //   theme: "dark",
        // });
      });

    return response;
  }

  async uniquePagination({ params, token}) {

    const url = `${RUTA}/Entrevistas/uniquePagination`;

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
    const url = `${RUTA}/Entrevistas/allPagination`;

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