# Backend de anamnesis de Mavera

Este Worker expone `GET /test` y `POST /test`. El navegador genera el PDF y lo cifra con OpenPGP antes de enviarlo. El Worker solo recibe el archivo cifrado y lo reenvía como adjunto mediante Cloudflare Email Service; no recibe las respuestas en texto plano ni las guarda.

## Puesta en marcha

Requiere Node.js y una cuenta de Cloudflare.

```bash
cd worker
npm install
npx wrangler login
npm run check
npm run deploy
```

Antes de desplegar, cambia `ALLOWED_ORIGIN` en `wrangler.jsonc` por la URL exacta de GitHub Pages, por ejemplo `https://tu-usuario.github.io`.

Para el envío de correo también debes configurar en `wrangler.jsonc`:

- `MAIL_FROM`: una dirección de un dominio verificado en Cloudflare Email Service.
- `RECIPIENT_EMAIL`: la dirección que recibirá las anamnesis y que debe estar verificada en el plan gratuito.

Cloudflare Email Service requiere que el dominio remitente esté configurado en Cloudflare DNS. En el plan gratuito, el destinatario debe estar verificado.

La web necesita además un archivo `../recipient-public-key.asc` con la clave pública OpenPGP de la destinataria. La clave privada correspondiente debe conservarla exclusivamente la destinataria y protegerla con una contraseña fuerte.

Después del despliegue, copia la URL pública del Worker en `../anamnesis.js`.

Para probarlo directamente:

```bash
curl https://maeva-anamnesis-api.TU_SUBDOMINIO.workers.dev/test
```
