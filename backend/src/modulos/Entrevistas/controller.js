const db = require("../../DB/sqlserver");
const sql = require("./sql");
const model = require("../../modulos/Entrevistas/modelo");
const modelUpload = require("../../modulos/Uploads/modelo");
const TABLA = "Entrevistas";

function all() {
  return db.all(TABLA);
}

function allEntrevista(sucursal) {
  return db.allEntrevista(sucursal, TABLA);
}

function FilterEntrevista(id, sucursal, sede) {
  return db.filter(TABLA, "Candidatos", id, sucursal, sede);
}

function reporteGeneral(sucursal) {
  return db.reporteGeneral(sucursal);
}

function unique(id) {
  return db.unique(TABLA, id);
}

function del(body) {
  return db.del(TABLA, body);
}

function insert(body) {
  return db.insert(TABLA, body);
}

function update(body) {
  return db.actualizar(TABLA, body, model.md(body, TABLA));
}

function updateEvaluacion(body) {
  return db.actualizar(TABLA, body, model.mdEvaluacion(body, TABLA));
}

function updateEvaluacionMedica(body) {
  return db.actualizar(TABLA, body, model.mdEvaluacionMedica(body, TABLA));
}

function upload(body) {
  return db.actualizar(TABLA, body, modelUpload.md(body, "CANDIDATOS"));
}

function updateUnique(body, id) {
  return db.actualizar(TABLA, body, model.Ismodel(body, TABLA, id));
}

function updatep(body) {
  return db.actualizar(TABLA, body, model.NoAsistioEntrev(body, TABLA));
}

function updatEp(body) {
  return db.actualizar(TABLA, body, model.ActEntrevista(body, TABLA));
}

function updateNull(body) {
  return db.actualizar(TABLA, body, model.mdNull(body, TABLA));
}

function updateNullMedica(body) {
  return db.actualizar(TABLA, body, model.mdNullMedica(body, TABLA));
}

function selected(id) {
  return sql.selected(id);
}

function uniquePagination(params) {
  return sql.uniquePagination(params);
}

function allPagination(params) {
  return sql.allPagination(params);
}

module.exports = {
  all,
  FilterEntrevista,
  unique,
  del,
  insert,
  update,
  updateUnique,
  updatep,
  updatEp,
  reporteGeneral,
  upload,
  updateEvaluacion,
  updateNull,
  updateEvaluacionMedica,
  updateNullMedica,
  allEntrevista,
  selected,
  uniquePagination,
  allPagination
};
