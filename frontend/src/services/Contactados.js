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

    async fetchAll(sucursal,objSucursales,objCargos){
        try {
            const url = `${RUTA}/Contactados`
            const response = await fetch(url);

            if (!response.ok) {  

              ErrorConnectios(response.status,response.statusText)

          }
          
            const json = await response.json();
            //this.data.value =  await json.body[0]
            this.data.value =  await json.body["recordset"].filter(data =>  (sucursal ? data.IdSucursal == sucursal : true)).map(contactados => {
                return {
                  ...contactados,
                    IdSucursal: objSucursales.filter(item => item.Id === contactados.IdSucursal)[0].Nombre,
                    IdCargo: objCargos.filter(item => item.Id === contactados.IdCargo)[0].Nombre,
                    IdSucursalReg: contactados.IdSucursal,
                    IdCargoReg: contactados.IdCargo
                };
            })
            this.data.value.length > 0 ? this.columns.value =  Object.keys(this.data.value[0]).filter(key => {
              // Aquí debes especificar las claves que deseas obtener
              return key !== 'UsrCrea' && key !== 'FecCrea' && key !== 'UsrAct' && key !== 'FecAct' && key != 'IdSucursalReg' && key != 'IdCargoReg';
            }):null;
          } catch (error) {
            console.error(error);
          }
    }  

    async add(data){
        
        const url = `${RUTA}/Contactados`
        axios.post(url, data)
          .then(function (response) {
         //   console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 


    async update(data){
        
        const url = `${RUTA}/Contactados/`

        axios.put(url, data)
          .then(function (response) {
         //   console.log(response);
          })
          .catch(function (error) {
            console.log(error);
          });
    } 


    async delete(Id){
        
        const url = `${RUTA}/Contactados/delete`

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

    async deletePostulados(Id){
        
      const url = `${RUTA}/Contactados/deletePostulados`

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