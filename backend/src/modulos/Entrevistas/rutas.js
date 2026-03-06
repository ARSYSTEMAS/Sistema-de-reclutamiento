const express = require("express");

const respuesta = require("../../red/respuestas");
const controller = require("./controller");
const seguridad = require("../../red/seguridad");

const router = express.Router();

router.get("/uniquePagination", seguridad(),  uniquePagination);

router.get("/allPagination", seguridad(), allPagination); 

router.get("/", all);

router.get("/filter/:sucursal", filtro);

router.get("/fp/:id/:sucursal/:sede", FilterEntrevista);

router.get("/reporteGeneral/:sucursal", reporteGeneral);

router.get("/:id", unique);

router.put("/", del);

router.post("/", insert);

router.post("/u/", update);

router.post("/e/", updateEvaluacion);

router.post("/em/", updateEvaluacionMedica);

router.post("/upload/", upload);

router.post("/u/:id", updateUnique);

router.put("/", seguridad(), update); //actualiza

router.post("/up/", updatep);

router.post("/ue/", updatEp);

router.post("/updateNull/", updateNull);

router.post("/updateNullMedica/", updateNullMedica);

router.get("/selected/:id", selected);

async function filtro(req, res) {
  try {
    const items = await controller.allEntrevista(req.params.sucursal);
    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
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

async function reporteGeneral(req, res) {
  try {
    const items = await controller.reporteGeneral(req.params.sucursal);
    respuesta.success(req, res, items, 200);
  } catch (err) {
    respuesta.error(req, res, err, 500);
  }
}

async function FilterEntrevista(req, res) {
  try {
    const items = await controller.FilterEntrevista(
      req.params.id,
      req.params.sucursal,
      req.params.sede
    );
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

async function updateEvaluacion(req, res, next) {
  try {
    const items = await controller.updateEvaluacion(req.body);

    mensaje = "ITEM ACTUALIZADO CON EXITO";

    respuesta.success(req, res, mensaje, 201);
  } catch (err) {
    //  respuesta.error(req,res,err,500);
    next(err);
  }
}

async function updateEvaluacionMedica(req, res, next) {
  try {
    const items = await controller.updateEvaluacionMedica(req.body);

    mensaje = "ITEM ACTUALIZADO CON EXITO";

    respuesta.success(req, res, mensaje, 201);
  } catch (err) {
    //  respuesta.error(req,res,err,500);
    next(err);
  }
}

async function updateNull(req, res, next) {
  try {
    const items = await controller.updateNull(req.body);

    mensaje = "ITEM ACTUALIZADO CON EXITO";

    respuesta.success(req, res, mensaje, 201);
  } catch (err) {
    //  respuesta.error(req,res,err,500);
    next(err);
  }
}

async function updateNullMedica(req, res, next) {
  try {
    const items = await controller.updateNullMedica(req.body);

    mensaje = "ITEM ACTUALIZADO CON EXITO";

    respuesta.success(req, res, mensaje, 201);
  } catch (err) {
    //  respuesta.error(req,res,err,500);
    next(err);
  }
}

async function upload(req, res, next) {
  try {
    const items = await controller.upload(req.body);

    mensaje = "ITEM ACTUALIZADO CON EXITO";

    respuesta.success(req, res, mensaje, 201);
  } catch (err) {
    //  respuesta.error(req,res,err,500);
    next(err);
  }
}

async function updateUnique(req, res, next) {
  try {
    const items = await controller.updateUnique(req.body, req.params.id);

    mensaje = "ITEM ACTUALIZADO CON EXITO";

    respuesta.success(req, res, mensaje, 201);
  } catch (err) {
    //  respuesta.error(req,res,err,500);
    next(err);
  }
}

async function updatep(req, res, next) {
  try {
    const items = await controller.updatep(req.body);

    mensaje = "ITEM ACTUALIZADO CON EXITO";

    respuesta.success(req, res, mensaje, 201);
  } catch (err) {
    //  respuesta.error(req,res,err,500);
    next(err);
  }
}

async function updatEp(req, res, next) {
  try {
    const items = await controller.updatEp(req.body);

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

async function unique(req, res) {
  try {
    const items = await controller.unique(req.params.id);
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


module.exports = router;
