export default function validarCedula(cedula) {
    var cedulaRegex = /^\d{7,8}$/;
   
    let result = !cedulaRegex.test(cedula) ?  false : true;
    
    return result
  }
  
