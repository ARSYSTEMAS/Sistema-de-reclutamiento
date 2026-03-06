const db = require('../../DB/sqlserver');


function consultarpersona(id) {

    return db.consultarpersona(id);
}


function ConsultarPersonaConfidencial(id) {

    return db.ConsultarPersonaConfidencial(id);
}


module.exports = {
    consultarpersona,
    ConsultarPersonaConfidencial
}