function md(data, tabla){


    const keys = Object.keys(data);
    const values = [data];

    //Cagada de query, sorry
    const query = `UPDATE ${tabla} SET Nacionalidad = '${values[0].Nacionalidad}', Cedula = '${values[0].Cedula}', Nombre = '${values[0].Nombre}', Apellido = '${values[0].Apellido}', Telefono = '${values[0].Telefono}', FecNacimiento = '${values[0].FecNacimiento}',
    EstadoResidencia = '${values[0].EstadoResidencia}', DireccionResidencia = '${values[0].DireccionResidencia}', EstadoCivil = '${values[0].EstadoCivil}', Email = '${values[0].Email}', EstatusReg = '${values[0].EstatusReg}', UsrAct = '${values[0].UsrAct}',FecAct = GETDATE() WHERE Id = ${values[0].Id}`  

    return query;
}

module.exports = {
    md,
    }