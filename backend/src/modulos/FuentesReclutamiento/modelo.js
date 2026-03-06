function md(data, tabla){


    const keys = Object.keys(data);
    const values = [data];

    

    const query = `UPDATE ${tabla} SET Nombre = '${values[0].Nombre}',UsrAct = '${values[0].UsrAct}',FecAct = GETDATE() WHERE Id = ${values[0].Id}`              
    return query;
}

module.exports = {
    md,
    }