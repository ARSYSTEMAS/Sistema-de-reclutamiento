const express = require('express');

const respuesta = require('../../red/respuestas');
const controller = require("./controller");
const seguridad = require('../../red/seguridad');

const router = express.Router();

router.get("/",all);  

router.post("/", update);

router.post("/add",insert);

router.put("/",del);

router.put("/del",dell);


async function insert (req, res, next) {
  try{
    const items = await controller.insert(req.body);
  
      mensaje = 'ITEM GUARDADO CON EXITO';
  
    respuesta.success(req, res,mensaje, 201);

  }catch(err){
  //  respuesta.error(req,res,err,500);
    next(err);
  }
  };

async function all (req, res) {

  try{
    const items = await controller.Notificaciones();
    respuesta.success(req, res,items, 200);
  }catch(err){
    respuesta.error(req,res,err,500);
  }
};

async function update (req, res, next) {
    try{
      const items = await controller.update(req.body);
    
        mensaje = 'ITEM ACTUALIZADO CON EXITO';
    
      respuesta.success(req, res,mensaje, 201);

    }catch(err){
      respuesta.error(req,res,err,500);
    //  next(err);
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

    
  async function dell (req, res, next) {
    try{
      const items = await controller.dell(req.body);
      respuesta.success(req, res,'Item Eliminado Sastifactoriamente', 200);
    }catch(err){
    //  respuesta.error(req,res,err,500);
      next(err);
    }
    };
module.exports = router;