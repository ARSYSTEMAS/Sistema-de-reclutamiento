const db = require('../../DB/sqlserver');
const model = require('../../modulos/ListadoEvaluaciones/modelo');
const TABLA = 'Evaluaciones';



function all() {

    return db.all(TABLA);
}


function unique(id) {

    return db.ListadoEvaluaciones(id);
}

function uniqueMedica(id) {

    return db.ListadoEvaluacionesMedica(id);
}

function del(body) {

    return db.del(TABLA, body);
}


module.exports = {
    all,
    unique,
    del,
    uniqueMedica
}