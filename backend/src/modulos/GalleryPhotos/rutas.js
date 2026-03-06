const express = require('express');

const respuesta = require('../../red/respuestas');
const controller = require("./controller");
const seguridad = require('../../red/seguridad');

const router = express.Router();

router.get("/:id", route_FilterEntrevistas);


 async function route_FilterEntrevistas (req, res) {
  try{
    const items = await controller.FilterEntrevistas(req.params.id);
    respuesta.success(req, res,items, 200);
  }catch(err){
    respuesta.error(req,res,err,500);
  }
};


module.exports = router;