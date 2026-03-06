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


    async add(data){
        
        const url = `${RUTA}/Notificaciones/add`

       await axios.post(url, data)
          .then(function (response) {
          //  console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 



    async notificaciones() {
        try {
            const response = await axios.get(`${RUTA}/Notificaciones/`);
            if (response.data.error) {  

              ErrorConnectios(response.status,response.statusText)
    
          }
            this.data.value = await response.data.body["recordset"];
        } catch (error) {
            console.error(error);
        }
    }


    async UpdateNotificacion(data){
        
        const url = `${RUTA}/Notificaciones/`
        

        axios.post(url, data)
          .then(function (response) {
          //  console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    }



    async delete(Id){
        
        const url = `${RUTA}/Notificaciones/del`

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



}

export default Service