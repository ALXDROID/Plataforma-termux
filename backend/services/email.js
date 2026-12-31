
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

async function enviarCorreo({ destinatario, asunto, html }) {
    try {
        const { data, error } = await resend.emails.send({
            from: 'PLATAFORMA <onboarding@resend.dev>',
            to: destinatario,
            subject: asunto,
            html
        });

        if (error) {
            console.error('Error de Resend:', error);
            throw new Error('No fue posible enviar el correo.');
        }

        return data;

    } catch (error) {
        console.error('Error al enviar correo:', error);
        throw error;
    }
}

module.exports = {
    enviarCorreo
};
