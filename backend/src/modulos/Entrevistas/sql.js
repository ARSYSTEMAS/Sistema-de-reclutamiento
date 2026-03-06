const mssql = require('../../config');

function selected(id){

    const getData = async () => {
        const pool = await mssql;
        const rta = await pool.request().query(`SELECT * FROM ENTREVISTAS WHERE IDCANDIDATO = ${id}`)
        return rta;
      };
      return getData();
}


function uniquePagination(params) {

    const nroPage = params.nroPage;
  
    const elementForPage = params.nroElementForPage;

    const sucursal = params.sucursal;

    const sede = params.sede;
  
    const getData = async () => {
      const pool = await mssql;
      const rta = await pool
        .request()
        .query(`EXECUTE getDataPaginadoEntrevistas ${nroPage},${elementForPage},${sucursal},${sede}`);
      return rta;
    };
    return getData();
  }
  
  function allPagination(params) {
  
    const elementForPage = params.nroElementForPage;

    const sucursal = params.sucursal;

    const sede = params.sede;

    const getData = async () => {
      const pool = await mssql;
      const rta = await pool
        .request()
        .query(`EXECUTE getNroPageEntrevistas ${elementForPage},${sucursal},${sede}`);
      return rta;
    };
    return getData();
  }
module.exports = {

    selected,
    uniquePagination,
    allPagination

}