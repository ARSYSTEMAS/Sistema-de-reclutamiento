const bcrypt = require('bcrypt');

   function md(data, tabla){

    const values = [data];
    
    let query = `UPDATE ${tabla} SET Usuario = '${values[0].Usuario}'`;

    if(values[0].Password != ''){
        query+= `, Password = '${values[0].Password}'`;
    }

    query += `, UsrAct = '${values[0].UsrAct}', FecAct = GETDATE() WHERE Id = ${values[0].Id}`;

    return query;
}


module.exports = {
    md,
    }