const mssql = require("../../config");

function unique(TABLA,id) {
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(
        `SELECT * FROM ${TABLA} WHERE Uuid = '${id}' and Active = 1`
    );
    return rta;
  };
  return getData();
}

function del(tabla, data){

    const getData = async () => {
      const pool = await mssql;
      const rta = await pool.request().query(`
      DELETE FROM ${tabla} WHERE Usuario = '${data.Usuario}' AND Uuid = '${data.Id}' `);
      return rta;
    };
    return getData();
  
  }


module.exports = {
    unique,
    del
};
