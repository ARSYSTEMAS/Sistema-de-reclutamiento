const db = require('../../DB/sqlserver');
const bd = require("./sql");
const model = require('../../modulos/Contactados/modelo');
const TABLA = 'Contactados';


function all() {

    return db.all(TABLA);
}

function unique(id) {

    return db.unique(TABLA,id);
}

function del(body) {

    return db.del(TABLA, body);
}

function insert(body) {

    return db.insert(TABLA, body);
}

function update(body) {

    return db.actualizar(TABLA, body, model.md(body,TABLA));
}

function deletePostulados(body) {

    return bd.deletePostulados(body);
}



module.exports = {
    all,
    unique,
    del,
    insert,
    update,
    deletePostulados
}