const db = require('../../DB/sqlserver');
const bd = require("./sql");
const TABLA = 'UuidSession';


function unique(id) {

    return bd.unique(TABLA,id);
}


function insert(body) {

    return db.insert(TABLA, body);
}

function del(body) {

    return bd.del(TABLA, body);
}



module.exports = {
    insert,
    unique,
    del
}