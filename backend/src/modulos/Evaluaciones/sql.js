const mssql = require('../../config');

function deleteR(tabla, data){

    const getData = async () => {
      const pool = await mssql;
      const rta = await pool.request().query(`
      DELETE FROM ${tabla} WHERE IdEntrevista = ${data.Id}`);
      return rta;
    };
    return getData();
  
  }

module.exports = {

    deleteR

}