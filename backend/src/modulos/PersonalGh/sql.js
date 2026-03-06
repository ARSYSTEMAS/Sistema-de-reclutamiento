const mssql = require("../../config");

function allForeign() {
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(
        `SELECT Pg.Id
        ,Pg.Cedula
        ,Pg.Nombre
        ,Pg.Apellido
        ,Pg.Telefono
        ,Pg.Direccion
        ,Pg.Ciudad as Cod_Ciudad
        ,Pg.Estado  as Cod_Estado
        ,Pg.Pais  as Cod_Pais
        ,Pg.Estatus
        ,Pg.UsrCrea
        ,Pg.FecCrea
        ,Pg.UsrAct
        ,Pg.FecAct
        ,P.Nombre as Pais
        ,E.Nombre as Estado
        ,C.Nombre as Ciudad
    FROM PersonalGh as Pg
     INNER JOIN [192.168.21.245].[INFOCENT].[dbo].[SPI_PAISES] as P ON P.CODIGO collate SQL_Latin1_General_CP1_CI_AS = Pg.Pais
     INNER JOIN [192.168.21.245].[INFOCENT].[dbo].[SPI_ENTIDAD_FEDERAL] as E ON E.CODIGO collate SQL_Latin1_General_CP1_CI_AS = Pg.Estado
     AND E.CODIGO_PAIS collate SQL_Latin1_General_CP1_CI_AS = Pg.Pais
     INNER JOIN [192.168.21.245].[INFOCENT].[dbo].[SPI_MUNICIPIOS] as C ON C.ID_ENTIDAD collate SQL_Latin1_General_CP1_CI_AS = Pg.Estado
     AND C.ID_PAIS collate SQL_Latin1_General_CP1_CI_AS = Pg.Pais
     AND cast(C.ID as int) = cast(Pg.Ciudad as int)
     --WHERE Pg.Cedula = 16570004
     ORDER BY Pg.Id desc`
     
    );
    return rta;
  };
  return getData();
}
module.exports = {
    allForeign
  };