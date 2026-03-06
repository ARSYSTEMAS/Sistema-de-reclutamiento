//NUEVA VERSION DE CONTROLADOR 06-01-25
const db = require("../DB/sqlServer_newVersion");
const TABLE = "Candidatos";

function all() {
    return db.all(TABLE);
  }
  
  function unique(params) {
    return db.unique(TABLE, params);
  }
  
  function update(body) {
    return db.update({table:TABLE, obj:body});
  }
  
  function create(body) {
    return db.insert({table:TABLE, data:body});
  }
  
  function remove(body) {
    return db.del(TABLE, body);
  }
  
  
  module.exports = {
    all,
    unique,
    update,
    create,
    remove,
  };