function md(data, tabla){

    const values = [data]; 

    let query = `UPDATE ${tabla} SET Nombre = '${values[0].Nombre}', Activo = '${values[0].Activo}'`;

    if(values[0].Sucursal != ''){
    query+= `, Sucursal = '${values[0].Sucursal}'`; 
    }
    
    if(values[0].Sede != ''){
    query+= `, Sede = '${values[0].Sede}'`;
    }
    
    query+= `, UsrAct = '${values[0].UsrAct}',FecAct = GETDATE() WHERE Id = ${values[0].Id}`;             
    
    return query;
}

module.exports = {
    md,
    }