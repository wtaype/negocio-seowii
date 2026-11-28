// src/semillas/configurar.js
// 🛠️ Tablero Maestro de Configuración — negocio.seowii.com
import { id, app, slogan, by, version, linkweb } from '@wii';

export const configurar = {
  id,
  app,
  slogan,
  by,
  version,
  linkweb,
  dominioOficial: 'negocio.seowii.com',
  temaDefecto: 'noche',
  storageKeys: {
    tema: 'witema',
    sidebar: 'ng_sidebar_collapsed'
  },

  navPrincipal: [
    { id: 'inicio', href: '/', icono: 'fa-solid fa-store' },
    { id: 'qr', href: '/qr', icono: 'fa-solid fa-qrcode' },
    { id: 'yape', href: '/yape', icono: 'fa-solid fa-mobile-screen-button' }
  ],

  navInferior: [
    { id: 'tema', tipo: 'accion', accion: 'toggle-tema', icono: 'fa-solid fa-sun', key: 'temaNoche' },
    { id: 'idioma', tipo: 'accion', accion: 'toggle-idioma', icono: 'fa-solid fa-globe', key: 'idioma' },
    { id: 'acerca', tipo: 'accion', accion: 'open-acerca', icono: 'fa-solid fa-circle-info', key: 'acerca' },
    { id: 'colapsar', tipo: 'accion', accion: 'toggle-sidebar', icono: 'fa-solid fa-angles-left', key: 'colapsar' }
  ],

  enlacesAcerca: [
    { id: 'nosotros', href: '/nosotros', icono: 'fa-solid fa-users' },
    { id: 'contacto', href: '/contacto', icono: 'fa-solid fa-envelope' },
    { id: 'feedback', href: '/feedback', icono: 'fa-solid fa-comment-dots' },
    { id: 'privacidad', href: '/privacidad', icono: 'fa-solid fa-shield-halved' },
    { id: 'terminos', href: '/terminos', icono: 'fa-solid fa-file-contract' },
    { id: 'cookies', href: '/cookies', icono: 'fa-solid fa-cookie-bite' }
  ]
};
