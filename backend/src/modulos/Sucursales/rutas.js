const express = require('express');

const respuesta = require('../../red/respuestas');
const controller = require("./controller");
const seguridad = require('../../red/seguridad');

const router = express.Router();

router.get("/", seguridad(), all);

router.get("/allForeign", seguridad(), allForeign);

router.get("/:id",unique);

router.put("/",del);

router.post("/",insert);

router.post("/u/",update);


 async function all (req, res) {
  try{
    const items = await controller.all();
    respuesta.success(req, res,items, 200);
  }catch(err){
    respuesta.error(req,res,err,500);
  }
};

async function allForeign (req, res) {
  try{
    const items = await controller.allForeign();
    respuesta.success(req, res,items, 200);
  }catch(err){
    respuesta.error(req,res,err,500);
  }
};


 async function unique (req, res) {
try{
  const items = await controller.allunique(req.params.id);
  respuesta.success(req, res, items, 200);
}catch(err){
  respuesta.error(req,res,err,500);
}
};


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


  async function update (req, res, next) {
    try{
      const items = await controller.update(req.body);
    
        mensaje = 'ITEM ACTUALIZADO CON EXITO';
    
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
  };

module.exports = router;