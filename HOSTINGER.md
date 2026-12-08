# Hostinger — deploy pitucoclub.com

Actualizado: 2026-12-08 (America/Buenos_Aires)

## Estado

**NO LIVE.** `https://pitucoclub.com` aún no resuelve DNS (NXDOMAIN).

`dist/` listo en `C:\Users\Juan Pablo Bazán\Downloads\pituco-club\dist\` (Vite build OK).

Onboarding Single en curso:
- Order / suscripción: `169jXXvDdUews2R01`
- URL actual: `https://hpanel.hostinger.com/onboarding-v2/169jXXvDdUews2R01/server-select`
- Plataforma elegida: **PHP/HTML** (apto para subir `dist/`)

## Bloqueo exacto para Juan (paso 1)

En hPanel → Inducción → **Seleccioná un servidor**:

1. Abrí: https://hpanel.hostinger.com/onboarding-v2/169jXXvDdUews2R01/server-select
2. En **País** elegí ubicación (recomendado **Brasil** / São Paulo para Mendoza).
3. Clic **Siguiente**.

Sin eso el wizard no avanza a dominio / upload / SSL.

## Bloqueo probable siguiente (dominio)

`pitucoclub.com` **no está registrado**. En búsqueda Hostinger figura disponible con pago:

- ~**ARS 5.999** el 1er año (lista ~41.399) **con plazo de 3 años**
- Botón: **Comprarlo** en domain search

Si al conectar dominio pide checkout/tarjeta: completar ese pago (no hay credenciales en el agente).

El plan Single pagado **no incluye** automáticamente el dominio en la cuenta (hoy solo `playmen.live` y `nexorafintech.live`).

## Después de servidor + dominio

1. Subir contenido de `dist/` a `public_html` (File Manager) **o** conectar Git `juanpablobazan/pituco-club` y publicar build.
2. Activar SSL Let’s Encrypt.
3. Verificar `https://pitucoclub.com`.

## Cuenta / pago hosting (ya hecho)

- Plan: Single 4 años (2026-12-08 → 2030-12-08)
- Pago: `H_56619199` / factura `HCY-32645565` / total **119.952 AR$**