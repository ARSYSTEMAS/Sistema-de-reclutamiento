import { ref } from 'vue'
import axios from 'axios';
import Entorno from '../composables/entorno'
import  ErrorConnectios from '../composables/errorsConnection'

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



    async fetchAll(){
      try {
          const url = `${RUTA}/ListadoEvaluaciones`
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


    async fetchUnique(id,tipo){
      let url = ''
        try {

          if(tipo == 1){
           url = `${RUTA}/ListadoEvaluaciones/${id}`
          }else{
            url = `${RUTA}/ListadoEvaluaciones/medica/${id}`
          }

           // const url = `${RUTA}/ListadoEvaluaciones/${id}`
            const response = await fetch(url);
            if (!response.ok) {  

              ErrorConnectios(response.status,response.statusText)
  
             }
            const json = await response.json();
            //this.data.value =  await json.body[0]
            this.data.value =  await json.body["recordset"]
            this.data.value.length > 0 ? this.columns.value =  Object.keys(this.data.value[0]).filter(key => {
              // Aquí debes especificar las claves que deseas obtener
              return key !== 'UsrCrea' && key !== 'FecCrea' && key !== 'UsrAct' && key !== 'FecAct' && key !== 'Id' && key !== 'tabla';
            }): null;
          } catch (error) {
            console.error(error);
          }
    }  

    async fetchPut(Id){
      
      const url = `${RUTA}/ListadoEvaluaciones`

      axios.put(url, {
          Id: Id
        })
        .then(function (response) {
        //  console.log(response);
        })
        .catch(function (error) {
          console.log(error);
        });
  } 
}

export default Service