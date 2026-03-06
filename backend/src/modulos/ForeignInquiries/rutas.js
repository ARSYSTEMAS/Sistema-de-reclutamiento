const express = require('express');

const respuesta = require('../../red/respuestas');
const controller = require("./controller");
const seguridad = require('../../red/seguridad');

const router = express.Router();

router.get("/countries", countries);

router.get("/states/:id", states);

router.get("/cities/:country/:state", cities);

router.get("/obpl/", obpl);

 async function countries (req, res) {
  try{
    const items = await controller.countries();
    respuesta.success(req, res,items, 200);
  }catch(err){
    respuesta.error(req,res,err,500);
  }
};

async function states (req, res) {
  try{
    const items = await controller.states(req.params.id);
    respuesta.success(req, res, items, 200);
  }catch(err){
    respuesta.error(req,res,err,500);
  }
  };

  async function cities (req, res) {
    try{
      const items = await controller.cities(req.params.country,req.params.state);
      respuesta.success(req, res, items, 200);
    }catch(err){
      respuesta.error(req,res,err,500);
    }
    };


    async function obpl (req, res) {
      try{
        const items = await controller.obpl(req.params.country,req.params.state);
        respuesta.success(req, res, items, 200);
      }catch(err){
        respuesta.error(req,res,err,500);
      }
      };


module.exports = router;