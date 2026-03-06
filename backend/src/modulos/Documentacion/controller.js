const db = require('../../DB/sqlserver');
const dbNew = require('../../DB/sqlServer_newVersion');
const model = require('../../modulos/Evaluaciones/modelo');
const TABLA = 'Documentacion';


function add(body) {

    return db.insert(TABLA, body);
}

function all() {

    return db.all(TABLA);
}

function del(body) {

    return db.delSolicitud(TABLA, body);
}

function unique(params) {
    return dbNew.unique(TABLA, params);
  }

module.exports = {
        add,
        all,
        del,
        unique
}