const bcrypt = require('bcrypt');

  function md(data, tabla){

    const keys = Object.keys(data);
    const values = [data];
    let password =  values[0].Password
    

    const query = `UPDATE ${tabla} SET Usuario = '${values[0].Usuario}', Password = '${password}', UsrAct = '${values[0].UsrAct}',FecAct = '${values[0].FecAct}' WHERE Id = ${values[0].Id}`              
    return query;
}

module.exports = {
    md,
    }