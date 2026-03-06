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

    async fetchFilterEntrevistas(id){ 
        try {
            const url = `${RUTA}/GalleryPhotos/${id}`
            const response = await fetch(url);
            
            if (!response.ok) {  

              ErrorConnectios(response.status,response.statusText)
  
             }
            const json = await response.json();
            //this.data.value =  await json.body[0]
            this.data.value =  await json.body["recordset"]
            this.data.value.length > 0 ? this.columns.value =  Object.keys(this.data.value[0]).filter(key => {
              // Aquí debes especificar las claves que deseas obtener
              return key == 'IdEntrevista' || key == 'Nombre' || key == 'Apellido' || key == 'FechaVacanteF' || key == 'FechaEntrevistaF' || key == 'NombreCargo' || key == 'NombreSucursal' || key == 'EstatusNombre';
            }):null;
          } catch (error) {
            console.error(error);
          }
    }  

}

export default Service