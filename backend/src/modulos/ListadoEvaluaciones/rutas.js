const express = require('express');

const respuesta = require('../../red/respuestas');
const controller = require("./controller");
const seguridad = require('../../red/seguridad');

const router = express.Router();

router.get("/", all);

router.get("/:id",unique);

router.get("/medica/:id",uniqueMedica);

router.put("/",del);


async function all (req, res) {
  try{
    const items = await controller.all();
    respuesta.success(req, res,items, 200);
  }catch(err){
    respuesta.error(req,res,err,500);
  }
};

async function unique (req, res) {
  try{
    const items = await controller.unique(req.params.id);
    respuesta.success(req, res, items, 200);
  }catch(err){
    respuesta.error(req,res,err,500);
  }
  };

  async function uniqueMedica (req, res) {
    try{
      const items = await controller.uniqueMedica(req.params.id);
      respuesta.success(req, res, items, 200);
    }catch(err){
      respuesta.error(req,res,err,500);
    }
    };


  async function del (req, res, next) {
    try{
      const items = await controller.del(req.body);
      respuesta.success(req, res,'Item Eliminado Sastifactoriamente', 200);
    }catch(err){
    //  respuesta.error(req,res,err,500);
      next(err);
    }
    };

module.exports = router;