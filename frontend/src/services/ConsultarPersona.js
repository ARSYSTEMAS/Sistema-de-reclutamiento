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
  

    async ConsultarPersona(id) { 
        try {
            const response = await axios.get(`${RUTA}/ConsultarPersona/${id}`);  
            if (response.data.error) {  

                ErrorConnectios(response.status,response.statusText)
   
            }
            this.data.value = await response.data.body["recordset"];
        } catch (error) {
            console.error(error);
        }
    }

    async ConsultarPersonaConfidencial(id) { 
        try {
            const response = await axios.get(`${RUTA}/ConsultarPersona/confidencial/${id}`);  
            if (response.data.error) {  

                ErrorConnectios(response.status,response.statusText)
   
            }   
            this.data.value = await response.data.body["recordset"];
        } catch (error) {
            console.error(error);
        }
    }

}

export default Service