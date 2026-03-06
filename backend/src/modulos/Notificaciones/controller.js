const db = require('../../DB/sqlserver');
const model = require('../../modulos/Notificaciones/modelo');
const TABLA = 'NOTIFICACIONES';

function Notificaciones() {

    return db.all(TABLA);
}

function update(body) {

    return db.actualizar(TABLA, body, model.md(body,TABLA));
}

function insert(body) { 

    return db.insert(TABLA, body);
}

function del(body) {

    return db.delNotificaciones(TABLA, body);
}

function dell(body) {

    return db.del(TABLA, body);
}


module.exports = {
    Notificaciones,
    update,
    insert,
    del,
    dell
}