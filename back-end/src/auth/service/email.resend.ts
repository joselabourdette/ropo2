import { Injectable } from '@nestjs/common';              // Importa el decorador Injectable para que la clase pueda ser inyectada como servicio
import { ConfigService } from '@nestjs/config';           // Importa ConfigService para leer variables de entorno del .env
import { Resend } from 'resend';                          // Importa la librería Resend para enviar emails

@Injectable()                                             // Marca la clase como "inyectable" para NestJS
export class EmailService {                               // Declara la clase del servicio de email
  private resend: Resend;                                 // Define propiedad privada para la instancia de Resend
  private backendUrl: string;                             // URL base del backend (para armar links)

  constructor(private readonly config: ConfigService) {   // Inyección del ConfigService
    this.resend = new Resend(                             // Crea una instancia de Resend
      this.config.get<string>('RESEND_API_KEY') ||        // Toma la API key del .env
      're_TAizyhn3_MfUiVcNoDMkc1ifHvxWQaDkN'               // Si no existe, usa una clave por defecto
    );

    this.backendUrl =                                     // Configura la URL del backend
      this.config.get<string>('BACKEND_URL') ||           // Intenta leerla del .env
      'https://rop-ke9k.onrender.com';                    // Si no existe, usa la de Render por defecto
  }

  /**
   * 📩 Envío simple de email con Resend (igual al ejemplo)
   */
  async sendMail(to: string, subject: string, html: string) {  // Método para enviar correo genérico
    try {
      const sent = await this.resend.emails.send({        // Llama a la API de Resend para enviar email
        from: 'onboarding@resend.dev',                    // Remitente configurado (dominio permitido por Resend)
        to,                                               // Dirección destino
        subject,                                          // Asunto del correo
        html,                                             // Contenido HTML del mensaje
      });

      console.log('Email enviado:', sent);                // Muestra en consola la respuesta del envío
      return sent;                                        // Devuelve resultado del envío
    } catch (error) {
      console.error('Error enviando email:', error);      // Muestra error en consola
      throw new Error('No se pudo enviar el email');      // Lanza error manejable por el controlador
    }
  }

  /**
   * ✉ Email de verificación
   */
  async sendVerificationEmail(                            // Método para enviar emails de verificación
    to: string,                                           // Email del usuario
    token: string,                                        // Token de verificación
    nombreUsuario: string,                                // Nombre del usuario
    contrasena: string,                                   // Contraseña generada
  ) {
    const verifyLink = `${this.backendUrl}/auth/verify?token=${token}`; // Construye URL del botón de verificación

    const html = `                                        // HTML completo del correo
      <div style="                                        // Estilos y estructura
        font-family: Arial, sans-serif;
        background: #f5f7fa;
        padding: 30px;
        color: #333;
      ">
        <div style="
          max-width: 600px;
          background: white;
          margin: auto;
          padding: 25px;
          border-radius: 12px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        ">
          <h2 style="text-align:center; color:#4a90e2;">¡Bienvenido/a a <strong>Ropo</strong>! 🎉</h2>

          <p style="font-size: 16px;">
            Estamos muy contentos de tenerte con nosotros. Tu cuenta fue creada exitosamente.
          </p>

          <div style="
            background: #f0f4ff;
            padding: 15px;
            border-left: 4px solid #4a90e2;
            border-radius: 8px;
            margin: 20px 0;
          ">
            <p style="margin:0; font-size: 15px;"><strong>🧑 Nombre de usuario:</strong> ${nombreUsuario}</p>
            <p style="margin:0; font-size: 15px;"><strong>🔑 Contraseña:</strong> ${contrasena}</p>
          </div>

          <p style="font-size: 16px;">
            Para activar tu cuenta, hacé clic en el siguiente botón:
          </p>

          <div style="text-align: center; margin-top: 25px;">
            <a href="${verifyLink}"
              style="
                background: #4CAF50;
                color: white;
                padding: 12px 20px;
                text-decoration: none;
                font-size: 16px;
                border-radius: 6px;
                display: inline-block;
              ">
              ✔ Verificar mi cuenta
            </a>
          </div>

          <p style="margin-top: 25px; font-size: 14px; color:#777;">
            Si no creaste esta cuenta, simplemente ignorá este mensaje.
          </p>

          <p style="text-align:center; font-size: 12px; color:#aaa; margin-top: 40px;">
            © ${new Date().getFullYear()} Ropo — Todos los derechos reservados.
          </p>
        </div>
      </div>
    `;

    return this.sendMail(to, 'Confirmá tu cuenta', html); // Llama al método genérico para enviar el email
  }
}