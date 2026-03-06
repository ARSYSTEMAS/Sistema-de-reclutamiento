# SISTEMA INTEGRAL DE RECLUTAMIENTO

SIR es una aplicación para gestionar y optimizar el proceso de contratación de personal en DAKA

## Características

- Maestros de Configuracion: fuentes de reclutamiento, sucursales, sedes, cargos, personal gestion humana, regiones, limitantes, creacion de usuarios
- Registros de candidatos
- Programacion de la entrevista
- Cargar la entrevista
- Consultar Persona
- Consultar Confidencial
- Gestionar solicitudes
- Bandeja solicitudes(psicologia)
- Contactados postulados
- Carga Masiva de candidatos y entrevistas
- Reporte General
- Reporte Estatus
- Fotos de candidatos


## Instalación

Sigue los pasos a continuación para instalar y ejecutar la aplicación localmente.

### 1. Clonar el repositorio

Primero, clona este repositorio en tu máquina local:

```bash
git clone https://github.com/desarrollosDaka/sir.git
```

### 2. Instalar las dependencias

El proyecto está dividido en dos carpetas: `backend` y `frontend`. Instala las dependencias de ambas:

#### Backend
Navega al directorio `backend` e instala las dependencias:

```bash
cd sir/backend
npm install
```
El backend no usa ORM, por lo que deberas primeramente crear la bases de datos en un motor sqlserver. Los script se encuentran en la carpeta scripts.
1. ejecutar primeramente el archivo createDatabase.sql
2. ejecutar el archivo createTables.sql
3. crea un archivo .env en la raiz de la carpeta "backend", puedes tomar el ejemplo del archivo env_example.txt configurando las variables de entorno en base a tu bases de datos. 
4. ejecutar data de prueba para el funcionamiento del login (archivo data.sql)

#### Frontend
Navega al directorio `frontend` e instala las dependencias:

```bash
cd sir/frontend
npm install
```
1. crea un archivo .env en la raiz de la carpeta "frontend", puedes tomar el ejemplo del archivo env_example.txt configurando las variables de entorno en base a tu datos de dominio(produccion). Las variables en entorno desarrollo lo dejas tal cual

### 3. Iniciar la aplicación

Inicia el backend y el frontend en orden. Asegúrate de estar en el directorio correspondiente antes de ejecutar los comandos:

#### Backend
Dentro del directorio `backend`, ejecuta:

```bash
npm run dev
```

#### Frontend
Dentro del directorio `frontend`, ejecuta:

```bash
npm run serve
```

La aplicación estará disponible en tu navegador localmente.



