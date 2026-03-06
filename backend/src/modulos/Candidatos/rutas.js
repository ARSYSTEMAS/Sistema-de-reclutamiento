const express = require("express");
const fs = require("fs");
const respuesta = require("../../red/respuestas");
const controller = require("./controller");
const seguridad = require("../../red/seguridad");
const router = express.Router();

router.get("/uniquePagination", uniquePagination);

router.get("/allPagination", allPagination); //select paramatrizado

router.get("/", all);

router.get("/:id", unique);

router.put("/", del);

router.post("/", insert);

router.post("/u/", update);

router.get("/selected/:id", selected);

router.get("/searchInterview/:id", searchInterview);



async function all(req, res) {
  try {
    const items = await controller.all();

    // let data = {
    //   data:items
    // }

    // console.log(data)

    // let jsonData = items

    // fs.writeFile('../data/candidatos.json',jsonData, (error)=> {
    //   if(error){
    //     console.log(`Error: ${error}`)
    //   }else{
    //     console.log("Archivo generado correctamente")
    //   }
    // });

    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
  }
}

async function unique(req, res) {
  try {
    const items = await controller.unique(req.params.id);
    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
  }
}

async function insert(req, res, next) {
  try {
    const items = await controller.insert(req.body);

    mensaje = "ITEM GUARDADO CON EXITO";

    respuesta.success(req, res, mensaje, 201);
  } catch (err) {
    //  respuesta.error(req,res,err,500);
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const items = await controller.update(req.body);

    mensaje = "ITEM ACTUALIZADO CON EXITO";

    respuesta.success(req, res, mensaje, 201);
  } catch (err) {
    //  respuesta.error(req,res,err,500);
    next(err);
  }
}

async function del(req, res, next) {
  try {
    const items = await controller.del(req.body);
    respuesta.success(req, res, "Item Eliminado Sastifactoriamente", 200);
  } catch (err) {
    //  respuesta.error(req,res,err,500);
    next(err);
  }
}

async function selected(req, res) {
  try {
    const items = await controller.selected(req.params.id);
    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
  }
}

async function uniquePagination(req, res) {

  try {
    const items = await controller.uniquePagination(req.query);
    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
  }
}

async function allPagination(req, res) {

  try {
    const items = await controller.allPagination(req.query);
    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
  }
}

async function searchInterview(req, res) {
  try {
    const items = await controller.searchInterview(req.params.id);
    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
  }
}



module.exports = router;
