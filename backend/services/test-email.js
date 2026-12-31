require('dotenv').config();

const { enviarCorreo } = require('./services/email');

async function probarCorreo() {
    try {
        const resultado = await enviarCorreo({
            destinatario: process.env.RESEND_TEST_EMAIL,
            asunto: 'Prueba de correo - PLATAFORMA',
            html: `
                <h1>¡Hola!</h1>
                <p>Resend está conectado correctamente con nuestro backend.</p>
                <p>Este es nuestro primer correo de prueba.</p>
                <strong>PLATAFORMA</strong>
            `
        });

        console.log('Correo enviado correctamente:', resultado);

    } catch (error) {
        console.error('Falló la prueba:', error.message);
        process.exitCode = 1;
    }
}

probarCorreo();
