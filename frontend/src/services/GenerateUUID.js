import { ref } from 'vue'
import axios from 'axios';
import Entorno from '../composables/entorno'
import  ErrorConnectios from '../composables/errorsConnection'

const { RUTA } = Entorno();

class Service{

    constructor(){

        this.data = ref([])
      
    }


    getFuentesData(){

        return this.data
    }


    async Uuid(uuid) { 
        try {
            const response = await axios.get(`${RUTA}/GenerateUUID/${uuid}`);  

            if (response.data.error) {  

                ErrorConnectios(response.status,response.statusText)
   
            }
            this.data.value = await response.data.body["recordset"];
        } catch (error) {
            console.error(error);
        }
    }


    async UuidPost(data){
        
        const url = `${RUTA}/GenerateUUID`

        axios.post(url, data)
          .then(function (response) {
          })
          .catch(function (error) {
            console.log(error);
          });
    }

    
    async uuIdPut(Id,user){
        
        const url = `${RUTA}/GenerateUUID`
  
        axios.put(url, {
          Id: Id,
          Usuario: user
        })
          .then(function (response) {
       //     console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 
}

export default Service