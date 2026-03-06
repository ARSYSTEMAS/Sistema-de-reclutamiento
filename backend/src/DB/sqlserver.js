const mssql = require('../config');
const bcrypt = require('bcrypt');

function allEntrevista(sucursal,tabla){
  
  let query = `SELECT * FROM ${tabla}`

  if(sucursal > 0 ){
    query+= ` WHERE IdSucursal = ${sucursal}`;
  }
  const getData = async () => {
  const pool = await mssql;
  const rta = await pool.request().query(query)
  return rta;
};
return getData();
}

function all(tabla){
  
    const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(`
    SELECT * FROM ${tabla}
    `)
    return rta;
  };
  return getData();
}

function allTodoMenu(tabla){
  
  const getData = async () => {
  const pool = await mssql;
  const rta = await pool.request().query(`
  SELECT * FROM ${tabla} WHERE Estatus = 1`)
  return rta;
};
return getData();
}

function allUnique(tabla,id){
  
  const getData = async () => {
  const pool = await mssql;
  const rta = await pool.request().query(`
  SELECT * FROM ${tabla}
  WHERE ID = ${id}
  `)
  return rta;
};
return getData();
}




function uniqueSolicitud(tabla,id){
  
  const getData = async () => {
  const pool = await mssql;
  const rta = await pool.request().query(`
  SELECT * FROM ${tabla}
  WHERE NUMSOLICITUD = ${id}
  `)
  return rta;
};
return getData();
}

function filter(tabla,tablaJoin,id,sucursal,sede){

  let query = `SELECT DISTINCT E.Id, C.Cedula,C.Nombre, C.Apellido,C.Telefono, FORMAT(E.FechaEntrevista, 'dd-MM-yyyy')as FechaEntrevista ,FORMAT(E.FechaVacante, 'dd-MM-yyyy') as FechaVacante, S.Nombre as EstatusNombre, E.EstatusEntrevista, REPLACE(REPLACE(E.Asistencia,'S','SI ASISTIO'),'N','NO ASISTIO') as Asistencia, REPLACE(REPLACE(E.Contratado,'S','SI CONTRATADO'),'N','NO CONTRATADO') as Contratado, E.IdSede as Sede, E.IdSucursal as Sucursal
  FROM ${tablaJoin} as C
  INNER JOIN ${tabla} as E ON C.Id = E.IdCandidato
  INNER JOIN StatusSystem as S ON S.Id = E.Estatus
  WHERE E.Estatus < = ${id}`

  if(sucursal!= '0'){
      query+= ` AND E.IdSucursal = ${sucursal}`;
  }

  if( sede != '0'){
    query+= ` AND E.IdSede = ${sede}`;
}

  const getData = async () => {
  const pool = await mssql;
  const rta = await pool.request().query(query)
 return rta;
};
return getData();
}


function reporteGeneral(sucursal){

  let query = `SELECT E.Id, Se.Nombre as Sede, Su.Nombre as Sucursal, Pe.Nombre as PersonalGh, Replace(FORMAT(E.FechaVacante, 'dd-MM-yyyy'),'01-01-1900','') as FechaVacante, Replace(FORMAT(E.FechaEntrevista, 'dd-MM-yyyy'),'01-01-1900','') as FechaEntrevista, E.HoraEntrevista , C.Cedula,C.Nombre, C.Apellido,C.Telefono, Ca.Nombre as Cargo, Replace(Replace(E.Asistencia,'S','ASISTIO'),'N','NO ASISTIO') as Asistencia, E.AspiraSueldo, E.BonifComision as Bonificaciones, E.EstatusEntrevista as Resultado, E.ObservFinal as Observaciones, Replace(Replace(E.EvalPsico,'S','ASISTIO'),'N','NO ASISTIO') as AsistioPsicologia, Replace(Replace(E.AproboEvalPsico,'S','APROBO'),'N','NO APROBO')  as AproboPsicologia, E.ObservPsico as ObservacionPsicologia, Replace(Replace(E.EvalTecnica,'S','ASISTIO'),'N','NO ASISTIO') as AsistioTecnica, Replace(Replace( E.AproboEvalTecnica,'S','APROBO'),'N','NO APROBO')  as AproboTecnica, Replace(FORMAT(E.FechaEvalTecnica, 'dd-MM-yyyy'),'01-01-1900','') as FechaEvaluaTecnica, E.ObservTecnica as ObservacionTecnica,Replace(Replace(E.AptoAp,'S','APTO'),'N','NO Apto') as AptoAP, replace(FORMAT(E.FechaVerifAp, 'dd-MM-yyyy'),'01-01-1900','') as FechaAP, E.ObservAp as ObservacionAp, Replace(Replace(E.EvalMedica,'S','ASISTIO'),'N','NO ASISTIO') as AsistioMedica, Replace(Replace(E.AproboEvalMedica,'S','APROBO'),'N','NO APROBO')  as AproboMedica, E.ObservMedica as ObservacionMedica, Replace(Replace(E.Contratado,'S','Si-'),'N','No-') as Contratado, S.Nombre as Estatus, E.Estatus as Status,E.IdSucursal,E.IdSede, Replace(FORMAT(E.FechaContratado, 'dd-MM-yyyy'),'01-01-1900','') as FechaContratado
  FROM Candidatos as C
  INNER JOIN Entrevistas as E ON C.Id = E.IdCandidato
  INNER JOIN StatusSystem as S ON S.Id = E.Estatus
  INNER JOIN Sucursales as Su ON Su.Id = E.IdSucursal
  INNER JOIN Sede as Se ON Se.Id = E.IdSede
  INNER JOIN Cargos as Ca ON Ca.Id = E.IdCargo
  INNER JOIN PersonalGh as Pe ON Pe.Id = E.IdPersonaGh`

  if(sucursal > 0 ){
    query+= `  WHERE Su.Id = ${sucursal}`;
  }

  query+=` order by E.FechaEntrevista desc`

  const getData = async () => {
  const pool = await mssql;
  const rta = await pool.request().query(query)
  return rta;
};
return getData();
}

function unique(tabla, id){
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(`
    SELECT C.*, E.*,E.Id as IdEntrevista, S.Nombre as EstatusNombre, Ca.Nombre as NombreCargo, Su.Nombre as NombreSucursal, Re.Nombre as NombreRegion, Se.Nombre as NombreSede, Fr.Nombre as NombreFuente, CONCAT(Pe.Nombre, ' ', Pe.Apellido)  as NombrePersonal
    FROM Candidatos as C
    INNER JOIN Entrevistas as E ON C.Id = E.IdCandidato
    INNER JOIN StatusSystem as S ON S.Id = E.Estatus
    INNER JOIN Cargos as Ca ON Ca.Id = E.IdCargo
    INNER JOIN Sucursales as Su ON Su.Id = E.IdSucursal
    INNER JOIN Regiones as Re ON Re.Id = E.IdRegion
    INNER JOIN Sede as Se ON Se.Id = E.IdSede
    INNER JOIN FuentesReclutamiento as Fr ON Fr.Id = E.IdFuente
    INNER JOIN PersonalGh as Pe ON Pe.Id = E.IdPersonaGh
    WHERE E.Id  =  ${id}`)
    return rta;
  };
  return getData();

}

function uniqueAuth(id){
  
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(`
    SELECT DISTINCT U.Nombre, U.Id, U.Activo, A.Usuario, A.Password, U.Sucursal, U.Sede, A.UsrCrea, A.FecCrea
    FROM  USUARIOS AS U
    INNER JOIN Auth as A ON U.Id = A.Id
    WHERE A.Usuario = '${id}'
    --AND U.Activo = 1
    `)

    return rta;
  };
  return getData();

}



function uniqueMenu(id,tipo){
  
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(` 
    SELECT Ms.Id, Ms.NombreMenu, Ms.IconoMenu, Ms.NombreRouter, Ms.TipoMenu
    FROM MENUSIR as Ms
    INNER JOIN MENULISTUSER as Ml ON Ms.Id = Ml.IdMenuSir
    WHERE Ml.IdUser = ${id}
    AND Ms.TipoMenu = '${tipo}'
    AND Ms.Estatus = 1
    order by Ms.Id`)

    return rta;
  };

  return getData();

}


function uniqueList(id){
  
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(` 
    SELECT Id,IdMenuSir
    FROM MenuListUser WHERE IduSER = ${id}
    `)

    return rta;
  };

  return getData();

}

function insert(tabla, data){

  const getData = async () => {
  
    const keys = Object.keys(data);
    const values = Object.values(data);
    
    const column = keys.map(key =>`\'${key}\'`).join(',');

    const columns = column.replace(/'/g,'');

    const placeholders = values.map(value =>`\'${value}\'` ).join(',');

    const query = `INSERT INTO ${tabla} (${columns}) VALUES (${placeholders})`;
    
    const pool = await mssql;
    const rta = await pool.request().query(query, {replacements: values });
    return rta;
  };
  
  return getData();



}

function MaxId(tabla){

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(`
    SELECT MAX(ID) as ID FROM ${tabla}`);
    //return rta[0][0].ID;
    return rta.recordset[0].ID
  };

  return getData();
}

function actualizar(tabla, data, model ){

  const getData = async () => {
 
    const query = model;
    
    //const rta = await sequelize.query(query);
    const pool = await mssql;
    const rta = await pool.request().query(query);
    return rta;
  };
  return getData();

}

function del(tabla, data){

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(`
    DELETE FROM ${tabla} WHERE Id = ${data.Id}`);
    return rta;
  };
  return getData();

}

function delSolicitud(tabla, data){

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(`
    DELETE FROM ${tabla} WHERE NumSolicitud = ${data.Id}`);
    return rta;
  };
  return getData();
}


function delNotificaciones(tabla, data){

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(`
    DELETE FROM ${tabla} WHERE IdNum = ${data.Id}`);
    return rta;
  };
  return getData();
}


function delMenu(tabla, data){

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(`
    DELETE FROM ${tabla} WHERE IdMenuSir = ${data.Id}
    AND IdUser = ${data.IdUser}`);
    return rta;
  };
  return getData();

}



function queryAuth(tabla, Usuario){
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(`
    SELECT Id, Usuario, Password FROM ${tabla} WHERE Usuario = '${Usuario}'
    And Id in (Select Id from USUARIOS where activo = 1)
    `);
   return rta;
  };

  return getData();

}

function users(tabla){
  
  const getData = async () => {
  const pool = await mssql;
  const rta = await pool.request().query(`
  SELECT DISTINCT  U.Id, U.Nombre, U.Activo, A.Usuario, U.Sucursal, U.Sede, A.UsrCrea, A.FecCrea, U.UsrAct, U.FecAct
  FROM  USUARIOS AS U
  INNER JOIN Auth as A ON U.Id = A.Id
  where U.Id not in(1)
  `)
  return rta;
};
return getData();
}




function consultarpersona(id){

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(`
    SELECT  [ID_EMPRESA]
      ,[NOMBRE_ABREV]
      ,[TIPNOM]
      ,[DESNOM] as DESC_NOMINA
      ,[FICHA] as CEDULA
      ,[NUM_IDEN]
      ,[NOMBRE1] as PRIMER_NOMBRE
      ,[NOMBRE2] as SEGUNDO_NOMBRE
      ,[APELLIDO1] as PRIMER_APELLIDO
      ,[APELLIDO2] as SEGUNDO_APELLIDO
      ,[SEXO]
      ,[F_INGRESO] as FECHA_INGRESO
      ,[F_FIN_CARGO]
      ,[F_RETIRO] as FECHA_RETIRO
      ,[DPTO]
      ,[DEPARTAMENTO] as NOMBRE_DPTO
      ,[CODCARGO] 
      ,[CARGO] as NOM_CARGO
      ,[MOTIVO]
      ,[MOT_FINIQUITO]
      ,[FINIQUITO]
      ,[Fecha_Rank2]
      FROM [192.168.21.245].[INFOCENT].[dbo].[ZP_EMPLEADOS_SPI]
      WHERE FICHA = '${id}'
    `)
    return rta;
  };
  return getData();
  
}



function ConsultarPersonaConfidencial(id){

  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(`
    SELECT [ID_EMPRESA] as COD_EMPRESA
    ,[TIPNOM] as COD_NOMINA
    ,[DESNOM] as DESC_NOMINA
    ,[SUCURSAL]
    ,[FICHA]
    ,[NUM_IDEN] as CEDULA
    ,[NOMBRE1] as PRIMER_NOMBRE
    ,[NOMBRE2] as SEGUNDO_NOMBRE
    ,[APELLIDO1] as PRIMER_APELLIDO
    ,[APELLIDO2] as SEGUNDO_APELLIDO
    ,[GENERO]
    ,[F_INGRESO] as FECHA_INGRESO
    ,[F_FIN_CARGO]
    ,[F_RETIRO] as FECHA_RETIRO
    ,[FECACT]
    ,[DPTO]
    ,[DEPARTAMENTO] as NOMBRE_DPTO
    ,[CODCARGO]
    ,[CARGO]
    ,[DESCAM]
FROM [192.168.21.245].[INFOCENT].[dbo].[EMPLEADOS_NCONFIDENCIAL]
WHERE NUM_IDEN = '${id}'
    `)
    return rta;
  };
  return getData();
  
}


function ListadoEvaluaciones(id){
  
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(` 
    SELECT FORMAT(En.FechaPsico, 'dd-MM-yyyy') as Fecha, Replace(Replace(En.EvalPsico,'S','Si'),'N','NO')  as Asistio, Replace(Replace(En.AproboEvalPsico,'S','Si'),'N','No') as Aprobo, En.ObservPsico as Observacion, En.Id as Id, 'Entrevistas' as tabla
    FROM ENTREVISTAS as En
    WHERE ID =  ${id}
    AND En.FechaPsico IS NOT NULL
    UNION
    SELECT FORMAT(Ev.fecha, 'dd-MM-yyyy') as Fecha, Replace(Replace(Ev.Asistio,'S','Si'),'N','NO') as Asistio, Replace(Replace(Ev.Aprobo,'S','Si'),'N','No') as Aprobo, Ev.Observacion, Ev.Id as Id, 'Evaluaciones' as tabla
    FROM EVALUACIONES as Ev
    WHERE IDENTREVISTA =  ${id}
    AND IdEvaluacion = 1
    ORDER BY 1 ASC`)

    return rta;
  };

  return getData();

}


function ListadoEvaluacionesMedica(id){
  
  const getData = async () => {
    const pool = await mssql;
    const rta = await pool.request().query(` 
    SELECT FORMAT(En.FechaEvalMedica, 'dd-MM-yyyy') as Fecha, Replace(Replace(En.EvalMedica,'S','Si'),'N','NO')  as Asistio, Replace(Replace(En.AproboEvalMedica,'S','Si'),'N','No') as Aprobo, En.ObservMedica as Observacion, En.Id as Id, 'Entrevistas' as tabla
    FROM ENTREVISTAS as En
    WHERE ID =  ${id}
    AND En.FechaEvalMedica IS NOT NULL
    UNION
    SELECT FORMAT(Ev.fecha, 'dd-MM-yyyy') as Fecha, Replace(Replace(Ev.Asistio,'S','Si'),'N','NO') as Asistio, Replace(Replace(Ev.Aprobo,'S','Si'),'N','No') as Aprobo, Ev.Observacion, Ev.Id as Id, 'Evaluaciones' as tabla
    FROM EVALUACIONES as Ev
    WHERE IDENTREVISTA =  ${id}
    AND IdEvaluacion = 2
    ORDER BY 1 ASC`)

    return rta;
  };

  return getData();

}


module.exports = {
all,
allUnique,
filter,
unique,
insert,
del,
actualizar,
MaxId,
queryAuth,
uniqueAuth,
uniqueMenu,
reporteGeneral,
users,
allTodoMenu,
uniqueList,
delMenu,
consultarpersona,
ListadoEvaluaciones,
ListadoEvaluacionesMedica,
ConsultarPersonaConfidencial,
delSolicitud,
delNotificaciones,
uniqueSolicitud,
allEntrevista
}