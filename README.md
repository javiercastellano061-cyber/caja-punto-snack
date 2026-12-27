# Caja Punto Snack

App de caja para Punto Snack: productos con foto, pedidos con nombre, pago en efectivo o transferencia, ticket, pizzas mitad y mitad y resumen de ventas del día. Los datos se guardan en Supabase y se entra con email y contraseña.

## Cómo probarla en tu PC

1. Descomprimí la carpeta `caja-punto-snack`.
2. Abrí una terminal **dentro de esa carpeta**.
3. Ejecutá: `node server.js`
4. Abrí en el navegador: http://localhost:3000
5. Entrá con el email y la contraseña que creaste en Supabase (Authentication → Users).

Para detener el servidor: `Ctrl + C` en la terminal.

## Qué hace cada archivo

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La estructura de las pantallas (carga, login y la app). |
| `styles.css` | Todos los estilos (colores, tamaños, versión celular y PC). |
| `config.js` | La URL y la clave pública de tu Supabase. |
| `db.js` | Todo lo que habla con la base de datos. |
| `app.js` | La lógica de la pantalla: carrito, cobro, ticket, resumen. |
| `art.js` | Los dibujos de los productos. |
| `supabase.js` | La librería de Supabase (no se toca). |
| `server.js` | Servidor mínimo para probar en tu PC. |
| `logo.jpg` | El logo de Punto Snack. |

## Seguridad

- `config.js` lleva solo la clave **publishable**, que es pública por diseño.
- Nunca pegues ahí la clave `secret` ni la `service_role`.
- Los datos están protegidos por el login y por las reglas (RLS) que creaste en la base: sin sesión iniciada, la base no devuelve nada.
