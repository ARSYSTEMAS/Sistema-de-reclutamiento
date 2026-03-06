export default function FormatNacimiento(fechaNacimiento) {

var fecha = fechaNacimiento
var partes = fecha.split('/');
var fechaFormateada = new Date(partes[2], partes[1] - 1, partes[0]);

var ano = fechaFormateada.getUTCFullYear();
// Los meses en JavaScript comienzan desde 0, por lo que debemos agregar 1
var mes = fechaFormateada.getUTCMonth() + 1;
var dia = fechaFormateada.getUTCDate();

// Asegurándose de que el mes y el día sean de dos dígitos
if (mes < 10) mes = '0' + mes;
if (dia < 10) dia = '0' + dia;

var fechaFinal = ano + '-' + mes + '-' + dia;

return fechaFinal
}