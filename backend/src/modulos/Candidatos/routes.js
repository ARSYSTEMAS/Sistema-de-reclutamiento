//NUEVA VERSION DE ROUTES 06-01-25
const express = require("express");
const respuesta = require("../../red/respuestas");
const controller = require("../../controllers/candidatos.controller");
const seguridad = require("../../red/seguridad");

const router = express.Router();

router.get("/", seguridad(), all); //select todos registros

router.get("/unique", seguridad(), unique); //select paramatrizado

router.delete("/", seguridad(), remove); //elimina

router.post("/",seguridad(), create); //inserta

router.put("/", seguridad(), update); //actualiza

async function all(req, res) {
  try {
    const items = await controller.all();
    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
  }
}

async function unique(req, res) {

  try {
    const items = await controller.unique(req.query);
    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
  }
}

async function remove(req, res, next) {
  try {
    const items = await controller.remove(req.body.params);
    respuesta.success(req, res, "ITEM ELIMINADO SASTIFACTORIAMENTE", 200);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const items = await controller.create(req.body);

    mensaje = "ITEM GUARDADO CON EXITO";

    respuesta.success(req, res, mensaje, 201);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {

  try {
    const items = await controller.update(req.body);

    mensaje = "ITEM ACTUALIZADO CON EXITO";

    respuesta.success(req, res, mensaje, 201);
  } catch (err) {
    respuesta.error(req, res, err, 500);
    //  next(err);
  }
}

module.exports = router;