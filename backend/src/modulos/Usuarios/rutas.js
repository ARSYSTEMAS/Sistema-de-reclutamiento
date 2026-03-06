const express = require('express');

const seguridad = require('../../red/seguridad');
const respuesta = require('../../red/respuestas');
const controller = require("./controller");

const router = express.Router();

router.get("/", all);

router.get("/:id",unique);

router.put("/", del);

router.post("/", insert);

router.post("/u/", update);

router.post("/u/auth/", updateAuth);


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


async function insert (req, res, next) {
  try{
    const items = await controller.insert(req.body);
  
      mensaje = 'ITEM GUARDADO CON EXITO';
  
    respuesta.success(req, res,mensaje, 201);

  }catch(err){
    //respuesta.error(req,res,err,500);
    next(err);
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


    async function updateAuth (req, res, next) {
      try{
        const items = await controller.updateAuth(req.body);
      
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
    respuesta.error(req,res,err,500);
  //  next(err);
  }
  };

module.exports = router;