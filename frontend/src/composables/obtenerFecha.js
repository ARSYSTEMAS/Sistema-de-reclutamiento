export default function ObtenerFecha() {

const hora = new Date().toLocaleTimeString('en-US');
const HoraNow = hora.replace(/(a. m.|p. m.)/gi, '');
const date = new Date().toLocaleString('en-US');
const formattedDate = date.split(',')[0].split('/');
const year = formattedDate[2];
const month = formattedDate[0].length === 1 ? '0' + formattedDate[0] : formattedDate[0];
const day = formattedDate[1].length === 1 ? '0' + formattedDate[1] : formattedDate[1];
const result = `${year}-${month}-${day} ${HoraNow}`;

    return result
}