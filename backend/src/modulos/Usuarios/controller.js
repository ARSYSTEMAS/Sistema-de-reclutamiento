const db = require('../../DB/sqlserver');
const model = require('../../modulos/Usuarios/modelo');
//const modelAuth = require('../../modulos/Usuarios/modeloAuth');
const TABLA = 'USUARIOS';
const auth = require('../Auth/controller')

function all() {

    return db.all(TABLA);
}


function unique(id) {

    return db.uniqueAuth(id);
}

function del(body) {

    return db.del(TABLA, body);
}

async function insert(body) {

      const usuario = {
          Nombre:body.Nombre,
          Activo: body.Activo,
          Sucursal:body.Sucursal,
          Sede: body.Sede,
          UsrCrea: body.UsrCrea,
          FecCrea: body.FecCrea
      }

      db.insert(TABLA,usuario);
      const respuesta =  await db.MaxId(TABLA);

     if(body.Usuario || body.Password && respuesta){

       await auth.insert({
            Id:respuesta,
            Usuario: body.Usuario,
            Password: body.Password,
            UsrCrea: body.UsrCrea,
            FecCrea: body.FecCrea
        })
    }


    return true;
}

function update(body) {

    return db.actualizar(TABLA, body, model.md(body,TABLA));
}

// function updateAuth(body) {

//     return db.actualizar('AUTH', body, modelAuth.md(body,'AUTH'));
// }


module.exports = {
    all,
    unique,
    del,
    insert,
    update
   // updateAuth
}