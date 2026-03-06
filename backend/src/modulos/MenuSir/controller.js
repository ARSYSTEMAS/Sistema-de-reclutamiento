const db = require('../../DB/sqlserver');
const model = require('../../modulos/MenuSir/modelo');
const TABLA = 'MENULISTUSER';
const TABLAMENU = 'MENUSIR';


function all() {

    return db.all(TABLA);
}


function allTodoMenu() {

    return db.allTodoMenu(TABLAMENU);
}

function unique(id,tipo) {

    return db.uniqueMenu(id,tipo);
}


function uniqueList(id) {

    return db.uniqueList(id);
}


function insert(body) {

    return db.insert(TABLA, body);
}

function del(body) {

    return db.delMenu(TABLA, body);
}

module.exports = {
    all,
    unique,
    allTodoMenu,
    uniqueList,
    insert,
    del
}