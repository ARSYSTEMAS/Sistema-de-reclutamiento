const mssql = require("../../config");

function selected(id) {
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool
      .request()
      .query(`SELECT * FROM CANDIDATOS WHERE CEDULA = ${id}`);
    return rta;
  };
  return getData();
}

function searchInterview(id) {
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool
      .request()
      .query(`SELECT * FROM ENTREVISTAS WHERE IDCANDIDATO = ${id}`);
    return rta;
  };
  return getData();
}

function uniquePagination(params) {

  const nroPage = params.nroPage;

  const elementForPage = params.nroElementForPage;

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool
      .request()
      .query(`EXECUTE getDataPaginadoCandidatos ${nroPage},${elementForPage}`);
    return rta;
  };
  return getData();
}

function allPagination(params) {

  const elementForPage = params.nroElementForPage;

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool
      .request()
      .query(`EXECUTE getNroPageCandidatos ${elementForPage}`);
    return rta;
  };
  return getData();
}

module.exports = {
  selected,
  searchInterview,
  uniquePagination,
  allPagination
};
