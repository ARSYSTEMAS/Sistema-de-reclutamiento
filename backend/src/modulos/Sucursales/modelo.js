function md(data, tabla){


    const keys = Object.keys(data);
    const values = [data];

    const query = `UPDATE ${tabla} SET Nombre = '${values[0].Nombre}', Direccion = '${values[0].Direccion}', Ciudad = '${values[0].Ciudad}',Estado = '${values[0].Estado}',  IdRegion = '${values[0].IdRegion}', Pais = '${values[0].Pais}', UsrAct = '${values[0].UsrAct}',FecAct = GETDATE() WHERE Id = ${values[0].Id}`              
    return query;
}

module.exports = {
    md,
    }