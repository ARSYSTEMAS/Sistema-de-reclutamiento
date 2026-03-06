import { ref } from 'vue'
import axios from 'axios';
import Entorno from '../composables/entorno'
import  ErrorConnectios from '../composables/errorsConnection'

const { RUTA } = Entorno();

class FuentesService{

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

    async fetchAll(token){
        try {
            const url = `${RUTA}/FuentesReclutamiento`
            const response = await fetch(url, {
              headers: {
                  'Content-type': 'application/json',
                  'Authorization': `Bearer ${token}`, // notice the Bearer before your token
              }
            });

            if (!response.ok) {  

              ErrorConnectios(response.status,response.statusText)
  
             }

            const json = await response.json();
           // this.data.value =  await json.body[0]
            this.data.value =  await json.body["recordset"]
            this.data.value.length > 0 ? this.columns.value =  Object.keys(this.data.value[0]).filter(key => {
              // Aquí debes especificar las claves que deseas obtener
              return key !== 'UsrCrea' && key !== 'FecCrea' && key !== 'UsrAct' && key !== 'FecAct';
            }):null;
          } catch (error) {
          // console.error('error ',error);
          }
    }  

    async fetchPost(data){
        
        const url = `${RUTA}/FuentesReclutamiento`

        axios.post(url, data)
          .then(function (response) {
           // console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 


    async fetchPostUpdate(data){
        
        const url = `${RUTA}/FuentesReclutamiento/u/`

        axios.post(url, data)
          .then(function (response) {
           // console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 


    async fetchPut(Id){
        
        const url = `${RUTA}/FuentesReclutamiento`

        axios.put(url, {
            Id: Id
          })
          .then(function (response) {
           // console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 


}

export default FuentesService