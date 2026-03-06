const db = require('../../DB/sqlserver');
const bd = require("./sql");
const model = require('../../modulos/Candidatos/modelo');
const TABLA = 'Candidatos';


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

function selected(id) {

    return bd.selected(id);
}


function searchInterview(id) {

    return bd.searchInterview(id);
}

function uniquePagination(params) {

    return bd.uniquePagination(params);;
}

function allPagination(params) {
    return bd.allPagination(params);
  }

module.exports = {
    all,
    unique,
    del,
    insert,
    update,
    selected,
    searchInterview,
    uniquePagination,
    allPagination
}