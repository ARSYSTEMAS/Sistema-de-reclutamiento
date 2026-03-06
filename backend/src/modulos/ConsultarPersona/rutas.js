const express = require('express');

const respuesta = require('../../red/respuestas');
const controller = require("./controller");
const seguridad = require('../../red/seguridad');

const router = express.Router();

router.get("/", all);

router.get("/:id",consultarpersona);

router.get("/confidencial/:id",ConsultarPersonaConfidencial);

 async function all (req, res) {
  try{
    const items = await controller.all();
    respuesta.success(req, res,items, 200);
  }catch(err){
    respuesta.error(req,res,err,500);
  }
};

async function consultarpersona (req, res) {
  try{
    const items = await controller.consultarpersona(req.params.id);
    respuesta.success(req, res, items, 200);
  }catch(err){
    respuesta.error(req,res,err,500);
  }
  };

  async function ConsultarPersonaConfidencial (req, res) {
    try{
      const items = await controller.ConsultarPersonaConfidencial(req.params.id);
      respuesta.success(req, res, items, 200);
    }catch(err){
      respuesta.error(req,res,err,500);
    }
    };



module.exports = router;