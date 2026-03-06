const express = require('express');
const multer=require('multer');
const path = require('path');
const router = express.Router();

const fs = require('fs')

const fileFilter=function(req,file,cb){

  const allowedTypes=["image/jpg","image/jpeg","image/png"];

  if(!allowedTypes.includes(file.mimetype)){

    const error=new Error("wrong file type");
    error.code="LIMIT_FILE_TYPES";
    return cb(error,false);
  }

  cb(null,true);
}

//Con la dependencia multer lo que hacemos es asignar a qué ruta irán guardados los archivos y qué tipo de nombre tendrá (en este caso he preferido que no conserve el nombre original).

var storage = multer.diskStorage({
  destination: function (req, file, cb) {
      cb(null, '../imagenes')
  },
  filename: function (req, file, cb){
       const extension = file.originalname.split('.').pop()
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
      cb(null, `${file.fieldname}-${uniqueSuffix}.${extension}`)
  }
})
const upload=multer({storage,fileFilter});

const files=[];


router.post('/',upload.single('file'),(req, res) => {

  files.push(req.file); 
  res.json({file: req.file});
});


router.get('/:id',(req, res) => {

  let isRuta = path.join(__dirname, '../../../imagenes').replace(/\\/g, "/");

  try {

    fs.unlinkSync(`${isRuta}/${req.params.id}`);
    console.log("Delete File successfully.",req.params.id);
  } catch (error) {
    console.log(error);
  }

});

module.exports = router;