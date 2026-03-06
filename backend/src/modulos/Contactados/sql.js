const mssql = require('../../config');

function deletePostulados(data){

    const getData = async () => {
      const pool = await mssql;
      const rta = await pool.request().query(`
      DELETE FROM Postulados WHERE IdContactado= ${data.Id}`);
      return rta;
    };
    return getData();
  
  }

module.exports = {

    deletePostulados

}