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


  
    async countries() { 
        try {
            const response = await axios.get(`${RUTA}/ForeignInquiries/countries`);  

            if (response.data.error) {  

                ErrorConnectios(response.status,response.statusText)
   
            }

            this.data.value = await response.data.body["recordset"];
        } catch (error) {
            console.error(error);
        }
    }

    async states(country) { 
        try {
            const response = await axios.get(`${RUTA}/ForeignInquiries/states/${country}`);  

            if (response.data.error) {  

                ErrorConnectios(response.status,response.statusText)
   
            }

            this.data.value = await response.data.body["recordset"];
        } catch (error) {
            console.error(error);
        }
    }


    async cities(country, state) { 
        try {
            const response = await axios.get(`${RUTA}/ForeignInquiries/cities/${country}/${state}`);  

            if (response.data.error) {  

                ErrorConnectios(response.status,response.statusText)
   
            }
            this.data.value = await response.data.body["recordset"];
        } catch (error) {
            console.error(error);
        }
    }

    
    async obpl() { 
        try {
            const response = await axios.get(`${RUTA}/ForeignInquiries/obpl`);  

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