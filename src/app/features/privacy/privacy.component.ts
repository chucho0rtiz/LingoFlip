import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NOTICE_DETAILS, PRIVACY_NOTICE_VERSION, type NoticeDetails } from '@app/core/domain/privacy-notice';

@Component({
  selector: 'app-privacy',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="w-full max-w-2xl mx-auto px-1 md:px-4 pt-4 text-base leading-relaxed text-slate-700 dark:text-slate-200 [&_h2]:mt-6 [&_h2]:font-black [&_h2]:text-slate-900 dark:[&_h2]:text-white [&_ul]:mt-2 [&_ul]:pl-5 [&_ul]:list-disc [&_li]:mt-1 [&_p]:mt-2">
      <h1 class="text-3xl font-black text-blue-900 tracking-tight dark:text-blue-300">Aviso de privacidad</h1>
      @if (!details) {
        <p role="note" class="p-3 rounded-xl bg-amber-100 font-bold text-amber-900">Borrador: falta indicar quién responde por los datos y cómo contactarlo.</p>
      }
      <p>La cuenta es opcional. Sin ella puedes practicar igual, y tu progreso y tu nombre o alias se quedan en tu equipo.</p>

      <h2>Quién responde por tus datos</h2>
      <p>{{ details?.responsible ?? 'Pendiente' }}. Contacto: {{ details?.contact ?? 'pendiente' }}.</p>

      <h2>Qué se guarda si entras</h2>
      <ul>
        <li>Tu correo, tu nombre y tu foto de la cuenta de Google. No recibimos tu contraseña.</li>
        <li>El nombre o alias que elijas en «Mi perfil», para saludarte. Es opcional y puedes cambiarlo o quitarlo.</li>
        <li>Tu rango de edad, por ejemplo 25 a 34 años. No guardamos la edad exacta.</li>
        <li>Tu progreso: aciertos y fallos por palabra, días de práctica, palabras por corregir, favoritas y las que agregues.</li>
        <li>Un código por equipo, para sumar tu progreso sin repetirlo.</li>
        <li>La fecha en que aceptaste este aviso y su versión.</li>
        <li>Datos técnicos de conexión, como la dirección IP y el navegador, que Google registra por seguridad.</li>
      </ul>

      <h2>Menores de 18 años</h2>
      <p>Las cuentas son para personas de 18 años en adelante. Preguntamos la edad después de entrar con Google: si es menor de 18, borramos enseguida el correo, el nombre y la foto que llegaron. Los menores pueden practicar sin cuenta, y su progreso y su alias se quedan en su equipo. Solo sumamos uno a un contador general, sin nombre, correo ni edad, para saber que también usan LingoFlip.</p>

      <h2>Para qué se usa</h2>
      <p>Para que entres y tengas el mismo progreso en todos tus equipos. El rango de edad sirve para saber a qué público le interesa LingoFlip. Tus datos no se venden ni se usan para entrenar inteligencia artificial.</p>
      <p>Hoy LingoFlip no tiene publicidad. Si más adelante la tiene, este aviso lo explicará y te pediremos aceptarlo de nuevo.</p>

      <h2>Dónde está y quién puede verlo</h2>
      <ul>
        <li>Se guarda en Firebase, un servicio de Google. Los datos para entrar se tratan en Estados Unidos. Tu progreso se guarda en: {{ details?.databaseRegion ?? 'pendiente' }}.</li>
        <li>Las demás personas no pueden ver tu progreso, tu nombre ni tu correo.</li>
        <li>Quien administra LingoFlip puede verlos en Firebase, y solo debe hacerlo para resolver un problema o atender tu solicitud.</li>
        <li>La página se publica con Vercel y con Cloudflare, que reciben los datos técnicos de cada visita.</li>
      </ul>

      <h2>Cuánto tiempo</h2>
      <p>Si entras con Google y no completas tu perfil, puedes borrar esos datos con «Cancelar registro». Hasta que borres tu cuenta o pidas que se borre. Google puede tardar hasta 180 días en quitar de sus copias los datos para entrar. Después del borrado queda un código sin tu nombre ni tu correo, para que otro equipo no vuelva a subir tu progreso.</p>

      <h2>Qué puedes hacer</h2>
      <ul>
        <li>Borrar tu cuenta y tu progreso de la nube en «Mi perfil».</li>
        <li>Descargar una copia de tu progreso en «Mi perfil».</li>
        <li>Pedir por el contacto de arriba que te digan qué datos hay, que los corrijan o los borren, o retirar tu autorización.</li>
        <li>Presentar una queja ante la Superintendencia de Industria y Comercio, si estás en Colombia.</li>
      </ul>

      <p class="text-sm text-slate-500 dark:text-slate-400">Versión {{ version }}. Si el aviso cambia, te pediremos aceptarlo de nuevo antes de sincronizar.</p>
      <a routerLink="/profile" class="mt-4 inline-flex items-center min-h-11 px-5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">Volver a mi cuenta</a>
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PrivacyComponent {
  protected readonly details: NoticeDetails | null = NOTICE_DETAILS;
  protected readonly version = PRIVACY_NOTICE_VERSION;
}
