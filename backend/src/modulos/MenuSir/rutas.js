const express = require('express');

const respuesta = require('../../red/respuestas');
const controller = require("./controller");
const seguridad = require('../../red/seguridad');

const router = express.Router();

router.get("/", all);

router.get("/list", allTodoMenu);

router.get("/:id/:tipo",unique);

router.get("/:id",uniqueList);

router.put("/",del); //elimina

router.post("/",insert); //inserta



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


  async function del (req, res, next) {
    try{
      const items = await controller.del(req.body);
      respuesta.success(req, res,'Item Eliminado Sastifactoriamente', 200);
    }catch(err){
    //  respuesta.error(req,res,err,500);
      next(err);
    }
  }

 async function all (req, res) {
  try{
    const items = await controller.all();
    respuesta.success(req, res,items, 200);
  }catch(err){
    respuesta.error(req,res,err,500);
  }
};

async function allTodoMenu (req, res) {
  try{
    const items = await controller.allTodoMenu();
    respuesta.success(req, res,items, 200);
  }catch(err){
    respuesta.error(req,res,err,500);
  }
};


 async function unique (req, res) {
try{
  const items = await controller.unique(req.params.id,req.params.tipo);
  respuesta.success(req, res, items, 200);
}catch(err){
  respuesta.error(req,res,err,500);
}
};

async function uniqueList (req, res) {
  try{
    const items = await controller.uniqueList(req.params.id);
    respuesta.success(req, res, items, 200);
  }catch(err){
    respuesta.error(req,res,err,500);
  }
  };


module.exports = router;