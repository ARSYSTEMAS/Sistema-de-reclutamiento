function md(data, tabla){


    const keys = Object.keys(data);
    const values = [data];

    const query = `UPDATE ${tabla} SET Ano = '${values[0].Ano}', Mes = '${values[0].Mes}', IdSucursal = '${values[0].IdSucursal}',IdCargo = '${values[0].IdCargo}',  Cantidad = '${values[0].Cantidad}', UsrAct = '${values[0].UsrAct}',FecAct = GETDATE() WHERE Id = ${values[0].Id}`              
    console.log(query)
    return query;
}

module.exports = {
    md,
    }