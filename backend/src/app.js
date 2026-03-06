const express = require("express");
//const config =  require('./config');
const morgan = require('morgan');

const path = require('path');

const FuentesReclutamiento = require('./modulos/FuentesReclutamiento/rutas');
const Sucursales = require('./modulos/Sucursales/rutas');
const Sede = require('./modulos/Sede/rutas');
const Cargos = require('./modulos/Cargos/rutas');
const PersonalGh = require('./modulos/PersonalGh/rutas');
const Regiones = require('./modulos/Regiones/rutas');
const Candidatos = require('./modulos/Candidatos/rutas');
const Limitantes = require('./modulos/Limitantes/rutas');
const Entrevistas = require('./modulos/Entrevistas/rutas');
const Usuarios = require('./modulos/Usuarios/rutas');
const Auth = require('./modulos/Auth/rutas');
const MenuSir = require('./modulos/MenuSir/rutas');
const Persona = require('./modulos/ConsultarPersona/rutas');
const Uploads = require('./modulos/Uploads/rutas');
const Evaluaciones = require('./modulos/Evaluaciones/rutas');
const ListadoEvaluaciones = require('./modulos/ListadoEvaluaciones/rutas');
const GestorSolicitudes = require('./modulos/GestorSolicitudes/rutas');
const Documentacion = require('./modulos/Documentacion/rutas');
const Notificaciones = require('./modulos/Notificaciones/rutas');
const Contactados = require('./modulos/Contactados/rutas');
const Postulados = require('./modulos/Postulados/rutas');
const GalleryPhotos = require('./modulos/GalleryPhotos/rutas');
const ForeignInquiries = require('./modulos/ForeignInquiries/rutas');
const GenerateUUID = require('./modulos/GenerateUUID/rutas');

//Nueva version
const Candidatos_V1 = require('./modulos/Candidatos/routes');
const Entrevistas_V1 = require('./modulos/Entrevistas/routes');
const Evaluaciones_V1= require('./modulos/Evaluaciones/routes');



const error = require('./red/errors');
const cors = require('cors'); 
// initializations
const app = express();

app.use(cors());

//Middleware
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true}));

app.use('/public', express.static(path.join(__dirname, '../imagenes')));

app.use('/public', express.static(path.join(__dirname, '../documentacion')));


app.set("port", process.env.PORT || 3000);

app.use('/api/gestionhumana/FuentesReclutamiento', FuentesReclutamiento);
app.use('/api/gestionhumana/Sucursales', Sucursales);
app.use('/api/gestionhumana/Sede', Sede);
app.use('/api/gestionhumana/Cargos', Cargos);
app.use('/api/gestionhumana/PersonalGh', PersonalGh);
app.use('/api/gestionhumana/Regiones', Regiones);
app.use('/api/gestionhumana/Candidatos', Candidatos);
app.use('/api/gestionhumana/Limitantes', Limitantes);
app.use('/api/gestionhumana/Entrevistas', Entrevistas);
app.use('/api/gestionhumana/Usuarios', Usuarios);
app.use('/api/gestionhumana/Auth', Auth);
app.use('/api/gestionhumana/Menu', MenuSir);
app.use('/api/gestionhumana/ConsultarPersona', Persona);
app.use('/api/gestionhumana/Uploads', Uploads);
app.use('/api/gestionhumana/Evaluaciones', Evaluaciones);
app.use('/api/gestionhumana/ListadoEvaluaciones', ListadoEvaluaciones);
app.use('/api/gestionhumana/GestorSolicitudes', GestorSolicitudes);
app.use('/api/gestionhumana/Documentacion', Documentacion);
app.use('/api/gestionhumana/Notificaciones', Notificaciones);
app.use('/api/gestionhumana/Contactados', Contactados);
app.use('/api/gestionhumana/Postulados', Postulados);
app.use('/api/gestionhumana/GalleryPhotos', GalleryPhotos);
app.use('/api/gestionhumana/ForeignInquiries',ForeignInquiries);
app.use('/api/gestionhumana/GenerateUUID',GenerateUUID);


//Nueva version
app.use('/api/v1/gestionhumana/Entrevistas', Entrevistas_V1);
app.use('/api/v1/gestionhumana/Candidatos', Candidatos_V1);
app.use('/api/v1/gestionhumana/Evaluaciones', Evaluaciones_V1);


app.use(error);

module.exports = app;