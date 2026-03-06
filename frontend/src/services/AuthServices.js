import { ref } from "vue";
import axios from "axios";
import FormatearFecha from "../composables/formatearFecha";
import Entorno from "../composables/entorno";
import Swal from "sweetalert2";
import ErrorConnectios from "../composables/errorsConnection";

const { RUTA } = Entorno();

class AuthService {
  constructor() {
    this.jwt = ref();
    this.error = ref();
    this.data = ref([]);
    this.columns = ref([]);
  }

  getJwt() {
    return this.jwt;
  }

  getError() {
    return this.error;
  }

  getFuentesData() {
    return this.data;
  }

  getFuentesColumn() {
    return this.columns;
  }

  async fetchAll(token) {
    try {
      const url = `${RUTA}/Auth/getUsers/`;
      const response = await fetch(url, {
        headers: {
          "Content-type": "application/json",
          Authorization: `Bearer ${token}`, // notice the Bearer before your token
        },
      });

      if (!response.ok) {
        ErrorConnectios(response.status, response.statusText);
      }

      const json = await response.json();
      this.data.value = await json.body["recordset"];

      this.data.value.forEach((item) => {
        item.FecCrea ? (item.FecCrea = FormatearFecha(item.FecCrea)) : null;
        item.FecAct ? (item.FecAct = FormatearFecha(item.FecAct)) : null;
      });

      this.data.value.length > 0
        ? (this.columns.value = Object.keys(this.data.value[0]).filter(
            (key) => {
              // Aquí debes especificar las claves que deseas obtener
              //return  key == 'Id' || key == 'FechaEntrevista' || key == 'HoraEntrevista'|| key == 'Cedula' || key == 'Nombre'  || key == 'Telefono'  || key == 'Cargo' || key == 'AspiraSueldo' || key == 'Asistencia' || key == 'Observaciones' || key == 'Resultado';
              return (
                key == "Id" ||
                key == "Nombre" ||
                key == "Usuario" ||
                key == "UsrCrea" ||
                key == "FecCrea"
              );
            }
          ))
        : null;
    } catch (error) {
      return Swal.fire({
        icon: "error",
        title: "¡¡¡ATENCIÓN!!!",
        text: error,
      });
    }
  }

  async login(usuario, password) {
    try {
      const response = await axios.post(
        `${RUTA}/Auth/login`,
        {
          Usuario: usuario,
          Password: password,
        },
        {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );

      if ("errors" in response) {
        this.error.value = "Login failed";
        return false;
      } else {
        this.jwt.value = response.data.body;
        return true;
      }
    } catch (error) {
      this.error.value = error;
      // console.log(error)
    }
  }

  async GetDataUser(id) {
    try {
      const response = await axios.get(`${RUTA}/Usuarios/${id}`);
      if (response.data.error) {
        ErrorConnectios(response.status, response.statusText);
      }
      this.data.value = await response.data.body["recordset"];
    } catch (error) {
      if (error.code === "ERR_NETWORK")
        Swal.fire({
          icon: "error",
          title:
            "No se puede establecer una conexión de datos fiable con el servidor",
        });
    }
  }

  async DeleteUser(Id) {
    const url = `${RUTA}/Usuarios`;

    axios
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

  async DeleteAuth(Id) {
    const url = `${RUTA}/Auth`;

    axios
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

  async InsertUserData(data) {
    const url = `${RUTA}/Usuarios/`;

    axios
      .post(url, data)
      .then(function (response) {
        //  console.log(response);
      })
      .catch(function (error) {
        console.log(error);
      });
  }

  async UpdateUsuario(data) {
    const url = `${RUTA}/Usuarios/u/`;

    axios
      .post(url, data)
      .then(function (response) {
        //  console.log(response);
      })
      .catch(function (error) {
        console.log(error);
      });
  }

  async UpdateAuth(data) {
    const url = `${RUTA}/Auth/u/`;

    axios
      .post(url, data)
      .then(function (response) {
        //  console.log(response);
      })
      .catch(function (error) {
        console.log(error);
      });
  }

  async All() {
    try {
      const response = await axios.get(`${RUTA}/Auth`);
      if (response.data.error) {  

        ErrorConnectios(response.status,response.statusText)

    }
      this.data.value = await response.data.body["recordset"];
    } catch (error) {
      console.error(error);
    }
  }
}

export default AuthService;
