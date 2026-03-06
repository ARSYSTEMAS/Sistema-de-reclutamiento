export default function entorno() {

    let RUTA = ''
    let RUTA_UPLOAD = ''
    let RUTA_V1 = ''

    if( process.env.NODE_ENV === 'development'){

        RUTA = process.env.VUE_APP_RUTA_API_DEVELOPMENT
        RUTA_V1 = process.env.VUE_APP_RUTA_API_DEVELOPMENT_V1
        RUTA_UPLOAD = process.env.VUE_APP_URL_PUBLIC_DEVELOPMENT
 

    }else{

        RUTA = process.env.VUE_APP_RUTA_API_PRODUCTION
        RUTA_V1= process.env.VUE_APP_RUTA_API_PRODUCTION_V1
        RUTA_UPLOAD = process.env.VUE_APP_URL_PUBLIC
    }


    return { RUTA, RUTA_UPLOAD, RUTA_V1}
}