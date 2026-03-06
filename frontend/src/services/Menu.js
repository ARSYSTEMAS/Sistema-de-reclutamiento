import { ref } from 'vue'
import axios from 'axios';
import Entorno from '../composables/entorno'
import  ErrorConnectios from '../composables/errorsConnection'

const { RUTA } = Entorno();

class Menu{

    constructor(){

        this.data = ref([])

    }


    getFuentesData(){

        return this.data  
    }



    async addMenu(data){
        
        const url = `${RUTA}/Menu`
        axios.post(url, data)
          .then(function (response) {
        //    console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 




    async delMenu(data){
        
        const url = `${RUTA}/Menu`

        axios.put(url, {
            Id: data.IdMenusir,
            IdUser:data.IdUser

          })
          .then(function (response) {
        //    console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 



    async allTodoMenu() { // todos los menus
        try {
            const response = await axios.get(`${RUTA}/Menu/list`);
            if (response.data.error) {  

                ErrorConnectios(response.status,response.statusText)
      
            }
            this.data.value = await response.data.body["recordset"];
        } catch (error) {
            console.error(error);
        }
    }


    async GetMenuListUser(id,tipo) { //Menu por usuario y tipo
        try {
            const response = await axios.get(`${RUTA}/Menu/${id}/${tipo}`);
            if (response.data.error) {  

                ErrorConnectios(response.status,response.statusText)
      
            }
            this.data.value = await response.data.body["recordset"];
        } catch (error) {
            console.error(error);
        }
    }

    async MenuListUser(id) { //menus asignados por usuarios
        try {
            const response = await axios.get(`${RUTA}/Menu/${id}`);  
            if (response.data.error) {  

                ErrorConnectios(response.status,response.statusText)
      
            }
            this.data.value = await response.data.body["recordset"];
        } catch (error) {
            console.error(error);
        }
    }


}

export default Menu