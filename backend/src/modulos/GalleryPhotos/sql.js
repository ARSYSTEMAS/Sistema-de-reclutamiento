const mssql = require('../../config');

function sql_FilterEntrevistas(id){

    const getData = async () => {
        const pool = await mssql;
        const rta = await pool.request().query(`
        SELECT C.*, E.*,E.Id as IdEntrevista, S.Nombre as EstatusNombre, Ca.Nombre as NombreCargo, Su.Nombre as NombreSucursal, Re.Nombre as NombreRegion, Se.Nombre as NombreSede, Fr.Nombre as NombreFuente, CONCAT(Pe.Nombre, ' ', Pe.Apellido)  as NombrePersonal, FORMAT(E.FechaEntrevista, 'dd-MM-yyyy') as FechaEntrevistaF, FORMAT(E.Fechavacante, 'dd-MM-yyyy') as FechaVacanteF
        FROM Candidatos as C
        INNER JOIN Entrevistas as E ON C.Id = E.IdCandidato
        INNER JOIN StatusSystem as S ON S.Id = E.Estatus
        INNER JOIN Cargos as Ca ON Ca.Id = E.IdCargo
        INNER JOIN Sucursales as Su ON Su.Id = E.IdSucursal
        INNER JOIN Regiones as Re ON Re.Id = E.IdRegion
        INNER JOIN Sede as Se ON Se.Id = E.IdSede
        INNER JOIN FuentesReclutamiento as Fr ON Fr.Id = E.IdFuente
        INNER JOIN PersonalGh as Pe ON Pe.Id = E.IdPersonaGh
        WHERE C.Cedula = ${id}
        `)
        return rta;
      };
      return getData();
}

module.exports = {

    sql_FilterEntrevistas

}