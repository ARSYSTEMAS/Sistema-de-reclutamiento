const db = require('../../DB/sqlserver');
const auth = require('../../auth');
const TABLA = 'Auth';
const bcrypt = require('bcrypt');
const model = require('../../modulos/Auth/modelo');

async function login(Usuario, Password){

    const data =  await db.queryAuth(TABLA, Usuario);

if(data){
        
    return bcrypt.compare(Password, data.recordset[0].Password)
    
    .then(resultado => {

        if(resultado === true && data){
            //GENERAR TOKEN
            return auth.Token({...data})
            
        } else {

            throw new Error('Informacion Invalida');
        }
    })

} else {

    throw new Error('Usuario no Existe en la Bases de Datos.');
}


}

async function insert(data) {

    const authData = {
        Id: data.Id,
    }

    if(data.Usuario){
        authData.Usuario = data.Usuario
    }

    if(data.UsrCrea){
        authData.UsrCrea = data.UsrCrea
    }

    if(data.FecCrea){
        authData.FecCrea = data.FecCrea
    }

    if(data.Password){
        authData.Password = await bcrypt.hash(data.Password.toString(), 5);
    }

    return db.insert(TABLA, authData);
}


function del(body) {
    return db.del(TABLA, body);
}


 async function update(body) {

    
    if(body.Password){
        body.Password = await bcrypt.hash(body.Password.toString(), 5);
    }

    return db.actualizar(TABLA, body, model.md(body,TABLA));
}

function user() {

    return db.users(TABLA);
}

function all() {

    return db.all(TABLA);
}


module.exports = {
    insert,
    login,
    del,
    update,
    user,
    all
}