export default function calcularEdad(fechaNacimiento) {
  
    if(fechaNacimiento){
    let partes = fechaNacimiento?.split('/');
    fechaNacimiento = `${partes[2]}-${partes[1]}-${partes[0]}`;
    }
    
    var hoy = new Date();
    var cumpleanos = new Date(fechaNacimiento);
    var edad = hoy.getFullYear() - cumpleanos.getFullYear();
    var m = hoy.getMonth() - cumpleanos.getMonth();
  
    if (m < 0 || (m === 0 && hoy.getDate() < cumpleanos.getDate())) {
      edad--;
    }

    if(fechaNacimiento === null) edad = 0

    return edad;
  }



