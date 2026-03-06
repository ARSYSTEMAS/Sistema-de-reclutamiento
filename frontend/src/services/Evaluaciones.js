import { ref } from "vue";
import axios from "axios";
import Entorno from "../composables/entorno";
import ErrorConnectios from "../composables/errorsConnection";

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
      const url = `${RUTA}/Evaluaciones`;
      const response = await fetch(url);
      if (!response.ok) {
        ErrorConnectios(response.status, response.statusText);
      }
      const json = await response.json();
      // this.data.value =  await json.body[0];
      this.data.value = await json.body["recordset"];
    } catch (error) {
      console.error(error);
    }
  }

  async fetchPost(data) {
    const url = `${RUTA}/Evaluaciones`;

    await axios
      .post(url, data)
      .then(function (response) {
        //    console.log(response);
      })
      .catch(function (error) {
        console.log(error);
      });
  }

  async fetchPut(id) {
    const url = `${RUTA}/Evaluaciones`;

    axios
      .put(url, {
        Id: id,
      })
      .then(function (response) {
        //  console.log(response);
      })
      .catch(function (error) {
        console.log(error);
      });
  }

  // async deleteReg(id) {
  //   const url = `${RUTA}/Evaluaciones/delete`;

  //   await axios
  //     .put(url, {
  //       Id: id,
  //     })
  //     .then(function (response) {
  //       //  console.log(response);
  //     })
  //     .catch(function (error) {
  //       console.log(error);
  //     });
  // }

  //DESDE AQUI ES LA NUEVA VERSION

  async remove({ params, token }) {
    const url = `${RUTA_V1}/Evaluaciones/`;

    await axios
      .delete(url, {
        headers: { Authorization: `Bearer ${token}` },
        data: { params },
      })
      .catch(function (error) {
        console.error(error);
      });
  }
}

export default Service;
