const db = require('../../DB/sqlserver');
const bd = require("./sql");
const model = require('../../modulos/PersonalGh/modelo');
const TABLA = 'PersonalGh';


function all() {

    return db.all(TABLA);
}

function allForeign() {

    return bd.allForeign();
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
    update,
    allForeign
}