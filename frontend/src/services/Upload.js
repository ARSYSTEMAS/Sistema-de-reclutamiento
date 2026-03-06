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
  

    async uploadImage(data){
        
        const url = `${RUTA}/Upload`

        axios.post(url, {
            FormData:data
          })
          .then(function (response) {
        //    console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 

}

export default Service