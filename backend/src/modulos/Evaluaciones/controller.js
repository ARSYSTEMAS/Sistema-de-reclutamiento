const db = require('../../DB/sqlserver');
const bd = require("./sql");
const model = require('../../modulos/Evaluaciones/modelo');
const TABLA = 'Evaluaciones';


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

function deleteR(body) {

    return bd.deleteR(TABLA, body);
}


module.exports = {
    all,
    unique,
    del,
    insert,
    update,
    deleteR
}