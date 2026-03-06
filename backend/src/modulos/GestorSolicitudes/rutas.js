const express = require("express");

const respuesta = require("../../red/respuestas");
const controller = require("./controller");
const seguridad = require("../../red/seguridad");

const router = express.Router();

router.get("/uniquePagination", seguridad(), uniquePagination);

router.get("/allPagination", seguridad(), allPagination);

router.get("/temp", temp);

router.post("/", add);

router.post("/temp", addTemp);

router.get("/", all);

router.get("/solicitud", filterUnique);

router.get("/filter/:user/:tPBandeja", filter);

router.get("/:id", unique);

router.get("/unique/:id", allUnique);

router.put("/", del);

router.put("/temp", delTemp);

router.post("/u/", update);

router.post("/estatus/", updateEstatus);

async function add(req, res, next) {
  try {
    const items = await controller.add(req.body);

    mensaje = "ITEM GUARDADO CON EXITO";

    respuesta.success(req, res, mensaje, 201);
  } catch (err) {
    //  respuesta.error(req,res,err,500);
    next(err);
  }
}

async function addTemp(req, res, next) {
  try {
    const items = await controller.addTemp(req.body);

    mensaje = "ITEM GUARDADO CON EXITO";

    respuesta.success(req, res, mensaje, 201);
  } catch (err) {
    //  respuesta.error(req,res,err,500);
    next(err);
  }
}

async function all(req, res) {
  try {
    const items = await controller.all();
    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
  }
}

async function filter(req, res) {
  try {
    const items = await controller.filter(
      req.params.user,
      req.params.tPBandeja
    );
    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
  }
}

async function temp(req, res) {
  try {
    const items = await controller.temp();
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

async function filterUnique(req, res) {
  try {
    const items = await controller.filterUnique(req.query);
    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
  }
}

async function allUnique(req, res) {
  try {
    const items = await controller.allUnique(req.params.id);
    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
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

async function updateEstatus(req, res, next) {
  try {
    const items = await controller.updateEstatus(req.body);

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

async function delTemp(req, res, next) {
  try {
    const items = await controller.delTemp(req.body);
    respuesta.success(req, res, "Item Eliminado Sastifactoriamente", 200);
  } catch (err) {
    //  respuesta.error(req,res,err,500);
    next(err);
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

module.exports = router;
