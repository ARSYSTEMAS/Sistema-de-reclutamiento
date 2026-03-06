import FormatearFecha from '../composables/formatearFecha'
import calcularEdad from '../composables/calcularEdad'

import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generatePDF = (candidateData, profileImage) => {
  const doc = new jsPDF();

  // Título
  doc.setFontSize(18);
  doc.text('Resumen de Entrevista', 105, 15, null, null, 'center');
  // Imagen de Perfil
  if (profileImage) {
    const imgWidth = 40; 
    const imgHeight = 40; 
    const pageWidth = doc.internal.pageSize.getWidth(); 
    const xOffset = (pageWidth - imgWidth) / 2; 
    doc.addImage(profileImage, 'JPEG', xOffset, 40, imgWidth, imgHeight);
  }

  // Datos del Candidato
  doc.setFontSize(12);
  doc.text('Datos del Candidato', 15, 90);
  doc.autoTable({
    startY: 95,
    // head: [['Campo', 'Valor']],
    body: [
      ['Nombre:', candidateData.Nombre],
      ['Cédula:', candidateData.Cedula],
      ['Fecha de nacimiento:', FormatearFecha(candidateData?.FecNacimiento)],
      ['Estado de residencia:', candidateData?.EstadoResidencia],
      ['Dirección de residencia:', candidateData?.DireccionResidencia],
      ['Estado civil:', candidateData?.EstadoCivil],
      ['Teléfono:', candidateData?.Telefono],
      ['Edad:', calcularEdad(FormatearFecha(candidateData?.FecNacimiento))],
      ['Correo electronico:', candidateData?.Email],
      // Añade más campos según sea necesario
    ],
    theme: 'grid',
  });

  // Datos de la Entrevista
  doc.text('Datos de la Entrevista', 15, doc.autoTable.previous.finalY + 10);
  doc.autoTable({
    startY: doc.autoTable.previous.finalY + 15,
    head: [['GESTION HUMANA', '']],
    body: [
      ['Fecha vacante:', FormatearFecha(candidateData?.FechaVacante)],
      ['Fecha entrevista:', FormatearFecha(candidateData?.FechaEntrevista)],
      ['Hora entrevista:', candidateData?.HoraEntrevista],
      ['Cargo al que postula:', candidateData?.NombreCargo],
      ['Asistio a la entrevista:', candidateData.Asistencia?.replace('S','Si')?.replace('N','No')],
      ['Resultado:', candidateData?.EstatusEntrevista],
      ['Observación:', candidateData?.ObservFinal],
      ['Fue contratado:', candidateData.Contratado?.replace('S','Si')?.replace('N','No')],
      ['Sucursal:', candidateData?.NombreSucursal],
      ['Fuente:', candidateData?.NombreFuente],
      ['Reclutador:', candidateData?.NombrePersonal],
      ['Sueldo que aspira:', candidateData?.AspiraSueldo],
      // Añade más campos según sea necesario
    ],
    theme: 'grid',
    headStyles: { fillColor: [0, 0, 255]},
  });


  // Datos de la Evaluacion Psicologica
  doc.autoTable({
    startY: doc.autoTable.previous.finalY + 15,
    head: [['EVALUACIÓN PSICOLOGICA', '']],
    body: [
        ['Fecha evaluación:', FormatearFecha(candidateData?.FechaPsico)],
        ['Asistio a la evaluación:', candidateData.EvalPsico?.replace('S','Si')?.replace('N','No')],
        ['Aprobo la evaluación:', candidateData.AproboEvalPsico?.replace('S','Si')?.replace('N','No')],
        ['Observación:', candidateData?.ObservPsico],
      // Añade más campos según sea necesario
    ],
    theme: 'grid',
    headStyles: { fillColor: [0, 0, 255]}
  });


  // Datos de la Evaluacion Tecnica
  doc.autoTable({
    startY: doc.autoTable.previous.finalY + 15,
    head: [['EVALUACIÓN TÉCNICA', '']],
    body: [
         ['Fecha evaluación:', FormatearFecha(candidateData?.FechaEvalTecnica)],
         ['Asistio a la evaluación:', candidateData.EvalTecnica?.replace('S','Si')?.replace('N','No')],
         ['Aprobo la evaluación:', candidateData.AproboEvalTecnica?.replace('S','Si')?.replace('N','No')],
         ['Observación:', candidateData?.ObservTecnica],
      // Añade más campos según sea necesario
    ],
    theme: 'grid',
    headStyles: { fillColor: [0, 0, 255]}
  });

  // Datos de la Evaluacion Verificacion AP
  doc.autoTable({
    startY: doc.autoTable.previous.finalY + 15,
    head: [['VERIFICACIÓN AP', '']],
    body: [
        ['Fecha revisión:', FormatearFecha(candidateData?.FechaVerifAp)],
        ['Apto:', candidateData.AptoAp?.replace('S','Si').replace('N','No')],
        ['Observación:', candidateData.ObservAp],
      // Añade más campos según sea necesario
    ],
    theme: 'grid',
    headStyles: { fillColor: [0, 0, 255]}
  });

    // Datos de la Evaluacion Medica
    doc.autoTable({
        startY: doc.autoTable.previous.finalY + 15,
        head: [['EVALUACIÓN MÉDICA', '']],
        body: [
            ['Fecha evaluación:', FormatearFecha(candidateData?.FechaEvalMedica)],
            ['Asistio a la evaluación:', candidateData.EvalMedica?.replace('S','Si')?.replace('N','No')],
            ['Aprobo la evaluación:', candidateData.AproboEvalMedica?.replace('S','Si')?.replace('N','No')],
            ['Observación:', candidateData?.ObservMedica],
          // Añade más campos según sea necesario
        ],
        theme: 'grid',
        headStyles: { fillColor: [0, 0, 255]}
      });

  // Guardar el PDF
  doc.save('ficha_entrevista.pdf');
};
