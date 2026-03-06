function md(data, tabla) {
  const keys = Object.keys(data);
  const values = [data];

  const query = `UPDATE ${tabla} SET FechaEntrevista = '${values[0].FechaEntrevista}', HoraEntrevista = '${values[0].HoraEntrevista}', FechaVacante = '${values[0].FechaVacante}', IdCargo = '${values[0].CargoVacante}', IdSucursal = '${values[0].Sucursal}', IdRegion = '${values[0].Region}',IdSede = '${values[0].Sede}', IdFuente = '${values[0].Fuente}', Referido = '${values[0].Referido}', UsrAct = '${values[0].UsrAct}',FecAct = GETDATE() WHERE Id = ${values[0].Id}`;

  return query;
}


function mdEvaluacion(data, tabla) {
  const keys = Object.keys(data);
  const values = [data];

    query = `UPDATE ${tabla} SET FechaPsico = '${values[0].Fecha}', EvalPsico = '${values[0].Asistio}', AproboEvalPsico = '${values[0].Aprobo}', ObservPsico = '${values[0].Observacion}' WHERE Id = ${values[0].Id}`;

  return query;
}

function mdEvaluacionMedica(data, tabla) {
  const keys = Object.keys(data);
  const values = [data];
 
  query = `UPDATE ${tabla} SET FechaEvalMedica = '${values[0].Fecha}', EvalMedica = '${values[0].Asistio}', AproboEvalMedica = '${values[0].Aprobo}', ObservMedica = '${values[0].Observacion}' WHERE Id = ${values[0].Id}`;
 
  return query;
}

function mdNull(data, tabla) {
  const keys = Object.keys(data);
  const values = [data];

  const query = `UPDATE ${tabla} SET FechaPsico = NULL, EvalPsico = NULL, AproboEvalPsico = NULL, ObservPsico = NULL WHERE Id = ${values[0].Id}`;

  return query;
}

function mdNullMedica(data, tabla) {
  const keys = Object.keys(data);
  const values = [data];

  const query = `UPDATE ${tabla} SET FechaEvalMedica = NULL, EvalMedica = NULL , AproboEvalMedica = NULL , ObservMedica = NULL WHERE Id = ${values[0].Id}`;
  
  return query;
}

function Ismodel(data, tabla, id) {
  const keys = Object.keys(data);
  const values = [data];
  let query = "";
  switch (id) {
    case "1": //Proceso No asistio a la entrevista
      query = `UPDATE ${tabla} SET EstatusEntrevista = '${values[0].EstatusEntrevista}', Contratado = '${values[0].Contratado}', EvalPsico = '${values[0].EvalPsico}', EvalTecnica = '${values[0].EvalTecnica}', EvalMedica = '${values[0].EvalMedica}', ObservFinal = '${values[0].ObservFinal}', Estatus = '${values[0].Estatus}', Asistencia = '${values[0].Asistencia}', UsrAct = '${values[0].UsrAct}',FecAct = GETDATE() WHERE Id = ${values[0].Id}`;
      break;

    case "2":
      query = `UPDATE ${tabla} SET AspiraSueldo =${values[0].AspiraSueldo}, TipoMoneda = '${values[0].TipoMoneda}', BonifComision = ${values[0].BonifComision}, EstatusEntrevista = '${values[0].EstatusEntrevista}', FechaPsico = TRY_CONVERT(date,'${values[0].FechaPsico}'),EvalPsico = '${values[0].EvalPsico}',AproboEvalPsico = '${values[0].AproboEvalPsico}',ObservPsico = '${values[0].ObservPsico}',FechaEvalTecnica = TRY_CONVERT(date,'${values[0].FechaEvalTecnica}'), EvalTecnica = '${values[0].EvalTecnica}',AproboEvalTecnica = '${values[0].AproboEvalTecnica}',ObservTecnica = '${values[0].ObservTecnica}',FechaEvalMedica = TRY_CONVERT(date,'${values[0].FechaEvalMedica}'), EvalMedica = '${values[0].EvalMedica}', AproboEvalMedica = '${values[0].AproboEvalMedica}', ObservMedica = '${values[0].ObservMedica}',FechaVerifAp = TRY_CONVERT(date,'${values[0].FechaVerifAp}'),AptoAp = '${values[0].AptoAp}',ObservAp = '${values[0].ObservAp}', Contratado = '${values[0].Contratado}', Limitante = ${values[0].Limitante}, ObservFinal = '${values[0].ObservFinal}', Estatus = ${values[0].Estatus}, Asistencia = '${values[0].Asistencia}', FechaRecepAp = TRY_CONVERT(date,'${values[0].FechaRecepAp}'), FechaContratado = TRY_CONVERT(date,'${values[0].FechaContratado}'), ObservContratado = '${values[0].ObservContratado}', BotasSeguridad = '${values[0].BotasSeguridad}',UsrAct = '${values[0].UsrAct}',FecAct = GETDATE() WHERE Id = ${values[0].Id}`;

      break;

    case "3": //REACTIVA ENTREVISTA DESDE CERO
      
      query = `UPDATE ${tabla} SET Estatus = '${values[0].Estatus}', Contratado = NULL, FechaContratado = NULL, ObservContratado = NULL, Limitante = NULL, ObservFinal = NULL,  UsrAct = '${values[0].UsrAct}',FecAct = GETDATE() WHERE Id = ${values[0].Id}`;

      break;

    default:
      false;
  }
  return query;
}


module.exports = {
  md,
  Ismodel,
  mdEvaluacion,
  mdNull,
  mdEvaluacionMedica,
  mdNullMedica
};
