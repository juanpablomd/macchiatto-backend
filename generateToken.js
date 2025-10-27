import { OAuth2Client } from 'google-auth-library';
import dotenv from 'dotenv';
import { google } from 'googleapis';

// Cargar variables de entorno del archivo .env
dotenv.config();

// 🔒 CRÍTICO: Leer las claves SÓLO desde process.env
// Si process.env falla, el script NO funcionará, lo cual es más seguro que exponer la clave.
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

// Tu URL de redirección local o de producción
const REDIRECT_URI = 'http://127.0.0.1:5500'; 

// 🚨 Verificación de seguridad: si no hay claves, abortar
if (!CLIENT_ID || !CLIENT_SECRET) {
    console.error("ERROR DE SEGURIDAD: Las claves GOOGLE_CLIENT_ID o GOOGLE_CLIENT_SECRET no se encontraron en .env.");
    process.exit(1); // Sale del script con error
}

const oauth2Client = new OAuth2Client(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI
);

const scopes = [
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile'
];

// Generar la URL de autorización
const url = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: scopes,
});

console.log('—————————————————————————————————————————————————————');
console.log('✅ ESTE ARCHIVO ESTÁ LIMPIO Y LISTO PARA SUBIR A GITHUB.');
console.log('URL de Autorización (Pégala en tu navegador):');
console.log(url);
console.log('—————————————————————————————————————————————————————');

// ❌ CÓDIGO ELIMINADO: La sección de prueba para obtener tokens (que usaba 'const code = ...')
// ha sido eliminada. Ese código es solo para pruebas temporales y no debe permanecer.

// Si necesitas probar el token exchange, deberás manejar el código de redirección 
// en una ruta Express o ejecutar esta función manualmente con el código.

/*
// Ejemplo de cómo llamar a la función si necesitas obtener tokens manualmente:
async function getTokens(authCode) {
    try {
        const { tokens } = await oauth2Client.getToken(authCode);
        console.log('Tokens obtenidos:', tokens);
        console.log('\nID Token que necesitas para Postman:', tokens.id_token);
    } catch (error) {
        console.error('Error al obtener los tokens:', error.message);
    }
}
// getTokens('PEGA_EL_CODIGO_DE_AUTORIZACION_AQUI');
*/