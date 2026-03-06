import { ref } from "vue";
import axios from "axios";
import FormatearFecha from "../composables/formatearFecha";
import Entorno from "../composables/entorno";
import ErrorConnectios from "../composables/errorsConnection";
import { toast } from 'vue3-toastify';

const { RUTA, RUTA_V1 } = Entorno();

class Service {
  constructor() {
    this.data = ref([]);
    this.columns = ref([]);
  }

  getFuentesData() {
    return this.data;
  }

  getFuentesColumn() {
    return this.columns;
  }

  async fetchAll() {
    try {
      const url = `${RUTA}/Candidatos`;
      const response = await fetch(url);

      if (!response.ok) {
        ErrorConnectios(response.status, response.statusText);
      }

      const json = await response.json();
      //this.data.value =  await json.body[0]
      this.data.value = await json.body["recordset"];

      this.data.value.forEach((item) => {
        item.FecNacimiento
          ? (item.FecNacimiento = FormatearFecha(item.FecNacimiento))
          : null;
      });

      this.data.value.length > 0
        ? (this.columns.value = Object.keys(this.data.value[0]).filter(
            (key) => {
              // Aquí debes especificar las claves que deseas obtener
              return (
                key !== "UsrCrea" &&
                key !== "FecCrea" &&
                key !== "UsrAct" &&
                key !== "FecAct" &&
                key !== "Nacionalidad" &&
                key !== "UrlFoto"
              );
            }
          ))
        : null;
    } catch (error) {
      console.error(error);
    }
  }

  async fetchPost(data) {
    const url = `${RUTA}/Candidatos`;
    await axios
      .post(url, data)
      .then(function (response) {
        //   console.log(response);
      })
      .catch(function (error) {
        
        console.log(error)
        // toast.error('Ocurrio un error al registrar candidatos', error, {
        //   position: toast.POSITION.BOTTOM_LEFT,
        //     transition: toast.TRANSITIONS.SLIDE,
        //     theme: 'dark'
        // });
      });
  }

  async fetchPostUpdate(data) {
    const url = `${RUTA}/Candidatos/u/`;

    await axios
      .post(url, data)
      .then(function (response) {
        // console.log(response);
      })
      .catch(function (error) {
       
      });
  }

  async fetchPut(Id) {
    const url = `${RUTA}/Candidatos`;

    await axios
      .put(url, {
        Id: Id,
      })
      .then(function (response) {
        //    console.log(response);
      })
      .catch(function (error) {
        console.log(error);
      });
  }

  async selected(id) {
    try {
      const response = await axios.get(`${RUTA}/Candidatos/selected/${id}`);
      if (response.data.error) {  

        ErrorConnectios(response.status,response.statusText)

    }
      this.data.value = await response.data.body["recordset"];
    } catch (error) {
      console.error(error);
    }
  }

  async searchInterview(id) {
    try {
      const response = await axios.get(`${RUTA}/Candidatos/searchInterview/${id}`);
      if (response.data.error) {  

        ErrorConnectios(response.status,response.statusText)

    }
      this.data.value = await response.data.body["recordset"];
    } catch (error) {
      console.error(error);
    }
  }


  //DESDE AQUI ES LA NUEVA VERSION
  
  async create({ data, token }) {

    const url = `${RUTA_V1}/Candidatos/`;

    await axios
      .post(url, data, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .catch(function (error) {
        console.error(error);
      });
  }


  async remove({ params, token }) {

    const url = `${RUTA_V1}/Candidatos/`;

    await axios.delete(url,{
      headers: { 'Authorization': `Bearer ${token}` },
      data:{ params }
  })
  .catch(function (error) {
    console.error(error);
  });
  }

  async unique({ params, token }) {
    const url = new URL(`${RUTA_V1}/Candidatos/unique`);
    // Agregar parámetros a la URL si es necesario
    Object.keys(params).forEach((key) =>
      url.searchParams.append(key, params[key])
    );

    try {
      const response = await axios.get(url.toString(), {
        headers: {
          Authorization: `Bearer ${token}`, //  token
        },
      });

      this.data.value = await response.data.body["recordset"];
    } catch (error) {
      console.error("Error al realizar la solicitud:", error);
    }
  }

  async update({data, params, token}) {
    const url = `${RUTA_V1}/Candidatos/`;
    let response = null;
    await axios.put(url, { data, params }, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(function (resp) {
        response = resp;
      })
      .catch(function (error) {
        response = error;
        return toast.error("Ocurrio un error. No se pudo actualizar", {
          position: toast.POSITION.BOTTOM_LEFT,
          transition: toast.TRANSITIONS.SLIDE,
          autoClose: 2000,
          theme: "dark",
        });
      });

    return response;
  }

  async uniquePagination({ params, token }) {
    const url = `${RUTA}/Candidatos/uniquePagination`;

    try {
      const response = await axios.get(url, { params });
      if (response.data.error) {
        ErrorConnectios(response.status, response.statusText);
      }
      this.data.value = await response.data.body;

    } catch (error) {
      console.error(error);
    }
  }


  async allPagination({ params, token }) {
    const url = `${RUTA}/Candidatos/allPagination`;

    try {
      const response = await axios.get(url, { params });
      if (response.data.error) {
        ErrorConnectios(response.status, response.statusText);
      }
      this.data.value = await response.data.body;

    } catch (error) {
      console.error(error);
    }
  }
}

export default Service;
