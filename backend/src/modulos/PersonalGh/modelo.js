function md(data, tabla){


    const keys = Object.keys(data);
    const values = [data];

    const query = `UPDATE ${tabla} SET Cedula = '${values[0].Cedula}', Nombre = '${values[0].Nombre}', Apellido = '${values[0].Apellido}', Telefono = '${values[0].Telefono}', Direccion = '${values[0].Direccion}', Ciudad = '${values[0].Ciudad}',Estado = '${values[0].Estado}', Pais = '${values[0].Pais}', Estatus = '${values[0].Estatus}', UsrAct = '${values[0].UsrAct}',FecAct = GETDATE() WHERE Id = ${values[0].Id}`              
    return query;
}

module.exports = {
    md,
    }