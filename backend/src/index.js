const app = require('./app');

// Starting the server
app.listen(app.get("port"), () => {
    console.log("Servidor escuchando en el puerto", app.get("port"));
  });

