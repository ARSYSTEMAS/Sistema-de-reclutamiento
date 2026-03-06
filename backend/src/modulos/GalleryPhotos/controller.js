//const db = require('../../DB/sqlserver');
const db = require("./sql");


function FilterEntrevistas(id) {

    return db.sql_FilterEntrevistas(id);
}


module.exports = {
    FilterEntrevistas,

}