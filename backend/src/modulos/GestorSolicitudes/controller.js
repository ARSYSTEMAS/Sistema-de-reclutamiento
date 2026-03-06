const db = require('../../DB/sqlserver');
const sql = require("./sql");
const model = require('../../modulos/GestorSolicitudes/modelo');
const TABLA = 'Solicitudes';

const fs = require('fs')


function all() {

    return db.all(TABLA);
}

function filter(user,bandeja) {

    return sql.filter(user,bandeja);
}

function temp() {

    return db.all('TempSolicitudes');
}



function unique(id) {

    return db.allUnique(TABLA,id);
}

function filterUnique(params) {

    return sql.filterUnique(TABLA,params);
}

function allUnique(id) {

    return db.uniqueSolicitud(TABLA,id);
}

function del(body) {

    return db.delSolicitud(TABLA, body);
}

function delTemp(body) {

    return db.delSolicitud('TempSolicitudes', body);

}

function add(body) {

    return db.insert(TABLA, body);
}


function addTemp(body) {


    // fs.writeFile("./solicitudes.md" , '9149731', (error) => {

    //     if(error){

    //        throw error;
        
    //     }

    //         console.log('archivo creado')

    // })

    return db.insert('TempSolicitudes', body);
}

function update(body) {

    return db.actualizar(TABLA, body, model.md(body,TABLA));
}

function updateEstatus(body) {

    return db.actualizar(TABLA, body, model.estatus(body,TABLA));
}

function uniquePagination(params) {
    return sql.uniquePagination(params);
  }
  
  function allPagination(params) {
    return sql.allPagination(params);
  }

module.exports = {
    all,
    unique,
    del,
    add,
    update,
    allUnique,
    updateEstatus,
    temp,
    addTemp,
    delTemp,
    filter,
    allPagination,
    uniquePagination,
    filterUnique
}