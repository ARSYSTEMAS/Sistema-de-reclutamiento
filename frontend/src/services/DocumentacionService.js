import { ref } from 'vue'
import axios from 'axios';
import Entorno from '../composables/entorno'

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
            const url = `${RUTA}/Documentacion`
            const response = await fetch(url);

            if (!response.ok) {  

              ErrorConnectios(response.status,response.statusText)

             }
             
            const json = await response.json();
            //this.data.value =  await json.body[0]
            this.data.value =  await json.body["recordset"]
            this.data.value.length > 0 ? this.columns.value =  Object.keys(this.data.value[0]).filter(key => {
              // Aquí debes especificar las claves que deseas obtener
              return key !== 'UsrCrea' && key !== 'FecCrea' && key !== 'UsrAct' && key !== 'FecAct';
            }): null;
          } catch (error) {
            console.error(error);
          }
    }



    async Documentacion(data){
        
        const url = `${RUTA}/Documentacion/add`
  
      await  axios.post(url, data)
          .then(function (response) {
         //   console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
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

          async delete(Id){
              
            const url = `${RUTA}/Documentacion`

          await  axios.put(url, {
                Id: Id
              })
              .then(function (response) {
     //           console.log(response);
              })
              .catch(function (error) {
                console.log(error);
              });
        } 


        async unique({ params, token }) {
          const url = new URL(`${RUTA}/Documentacion/unique`);
      
          // Agregar parámetros a la URL si es necesario
          Object.keys(params).forEach((key) =>
            url.searchParams.append(key, params[key])
          );
      
          try {
            const response = await axios.get(url.toString(), {
              headers: {
                Authorization: `Bearer ${token}`, // token
              },
            });
    
            this.data.value = await response.data.body["recordset"];
            
          } catch (error) {
            console.error("Error al realizar la solicitud:", error);
          }
        }

}

export default Service