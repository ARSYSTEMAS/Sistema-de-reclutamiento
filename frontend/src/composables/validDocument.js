export default  function Validar_Numero(frmObj) 
{
	var index;
	var long =0;
	var sigla;
	var strlen;
	var tmpChar;
	var tmpStr = "";
	
	/*---------------------Comentarios-------------------------
	Espacio en Blanco Key = 32
	Guion (-) = 45
	Numeros (key > 47 && key < 58)
	Letras Mayusculas (key > 64 && key < 91)
	Letras Minusculas (key > 96 && key < 123)
	Caso Especial  = 209
	Caso Especial  = 241
	-----------------------------------------------------------*/

	sigla = frmObj.value?.toUpperCase();
	strlen = sigla?.length;
	
	if (strlen > 0)
	{
		for (index = 0; index < strlen; index++)  
		{
			tmpChar = sigla.substring(index,index+1).toUpperCase();
			if(tmpChar.charCodeAt(0) >47 && tmpChar.charCodeAt(0) <58) 
			{tmpStr = tmpStr + tmpChar;	long = long +1;}
			
			if(long >= 20){index = strlen;}
		}
	}
	
	frmObj.value = tmpStr;

 console.log(frmObj.value)
}