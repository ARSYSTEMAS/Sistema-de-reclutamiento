const mssql = require("../../config");

function countries() {
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(
        `SELECT [CODIGO]
        ,[NOMBRE]
        FROM [192.168.21.245].[INFOCENT].[dbo].[SPI_PAISES]`
    );
    return rta;
  };
  return getData();
}

function states(id) {
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(
      `SELECT CODIGO_PAIS
      ,CODIGO
      ,upper(NOMBRE) as NOMBRE
        FROM [192.168.21.245].[INFOCENT].[dbo].[SPI_ENTIDAD_FEDERAL]
        WHERE CODIGO_PAIS = '${id}'`
    );
    return rta;
  };
  return getData();
}

function cities(country, state) {
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(
      `
        SELECT ID
        ,NOMBRE
        ,ID_PAIS
        ,ID_ENTIDAD
        FROM [192.168.21.245].[INFOCENT].[dbo].[SPI_MUNICIPIOS] 
        WHERE ID_PAIS = '${country}'
        AND ID_ENTIDAD = '${state}'`
    );
    return rta;
  };
  return getData();
}

function obpl() {
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(
       `SELECT [BPLId]
      ,[BPLName]
      ,[Address]
      ,[Disabled]
      ,[UpdateDate]
      ,[DflWhs]
      ,[AddrType]
      ,[Street]
      ,[City]
      ,[State]
      ,[Country]
      ,[Region]
      ,[InstanciaEjecucion]
  FROM [192.168.21.245].[SAP HANA].[dbo].[OBPL]
GO`
    );
    return rta;
  };
  return getData();
}


module.exports = {
  countries,
  states,
  cities,
  obpl
};
