const db = require('../../DB/sqlserver');
const model = require('../../modulos/Limitantes/modelo');
const TABLA = 'Limitantes';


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


module.exports = {
    all,
    unique,
    del,
    insert,
    update
}