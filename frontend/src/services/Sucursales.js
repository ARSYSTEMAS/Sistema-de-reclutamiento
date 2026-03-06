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

    async fetchAll(sucursal,token){
        try {
            const url = `${RUTA}/Sucursales`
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
            this.data.value =  await json.body["recordset"].filter(data =>  (sucursal ? data.Id == sucursal : true))
            this.data.value.length > 0 ? this.columns.value =  Object.keys(this.data.value[0]).filter(key => {
              // Aquí debes especificar las claves que deseas obtener
              return key !== 'UsrCrea' && key !== 'FecCrea' && key !== 'UsrAct' && key !== 'FecAct' && key !== 'IdRegion';
            }):null;
          } catch (error) {
            console.error(error);
          }
    }  



    async fetchAllForeign(token){
      try {
          const url = `${RUTA}/Sucursales/allForeign`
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
          this.data.value =  await json.body["recordset"]
          this.data.value.length > 0 ? this.columns.value =  Object.keys(this.data.value[0]).filter(key => {
              // Aquí debes especificar las claves que deseas obtener
              return key == 'Id' || key == 'Nombre'  || key == 'Direccion' || key == 'Ciudad' || key == 'Estado' || key == 'BPLId'
            }):null;
        } catch (error) {
          console.error(error);
        }
  }

    async fetchPost(data){
        
        const url = `${RUTA}/Sucursales`
        axios.post(url, data)
          .then(function (response) {
         //   console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 


    async fetchPostUpdate(data){
        
        const url = `${RUTA}/Sucursales/u/`

        axios.post(url, data)
          .then(function (response) {
         //   console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 


    async fetchPut(Id){
        
        const url = `${RUTA}/Sucursales`

        axios.put(url, {
            Id: Id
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