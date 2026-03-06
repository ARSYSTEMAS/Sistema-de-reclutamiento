const mssql = require("../../config");

function filter(user, bandeja) {
  let query = "";

  if (bandeja == "0") {
    query += `SELECT S.Id, S.NumSolicitud, S.Cedula, FORMAT(S.FechaEmision, 'dd-MM-yyyy')as FechaEmision, S.Receptor, Replace(Replace(S.Estatus,5,'CERRADO'),4,'ABIERTO') as Estatus, C.Nombre, C.Apellido,S.IdEntrevista
    FROM SOLICITUDES as S 
    INNER JOIN Candidatos as C ON S.Cedula = C.Cedula`;
  } else {
    query += `SELECT S.Id, S.NumSolicitud, S.Cedula, FORMAT(S.FechaEmision, 'dd-MM-yyyy')as FechaEmision, S.Emisor, Replace(Replace(S.Estatus,5,'CERRADO'),4,'ABIERTO') as Estatus, C.Nombre, C.Apellido,S.IdEntrevista
    FROM SOLICITUDES as S 
    INNER JOIN Candidatos as C ON S.Cedula = C.Cedula`;
  }

  if (bandeja == "0") {
    query += ` where S.Emisor = '${user}'`;
  } else {
    query += ` where S.Receptor = '${user}'`;
  }

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(query);
    return rta;
  };
  return getData();
}

function uniquePagination(params) {
  const { nroPage, nroElementForPage, user, bandeja } = params;

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool
      .request()
      .query(
        `EXECUTE getDataPaginadoGestorSolicitudes ${nroPage},${nroElementForPage},"${user}",${bandeja}`
      );
    return rta;
  };
  return getData();
}

function allPagination(params) {
  const { nroPage, nroElementForPage, user, bandeja } = params;

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool
      .request()
      .query(
        `EXECUTE getNroPageGestorSolicitudes ${nroElementForPage},"${user}",${bandeja}`
      );
    return rta;
  };
  return getData();
}

function filterUnique(tabla, params) {

  const {cedula, estatus, receptor } = params

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(`
    SELECT * FROM ${tabla}
    WHERE CEDULA = ${cedula}
    AND Estatus = ${estatus}
    AND Receptor = '${receptor}'
    `);
    return rta;
  };
  return getData();
}

module.exports = {
  filter,
  uniquePagination,
  allPagination,
  filterUnique,
};
