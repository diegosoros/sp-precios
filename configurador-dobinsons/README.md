# Configurador Dobinsons

Arma configuraciones de suspensión Dobinsons por vehículo, con precio individual y total.

1. Abre `index.html` y carga la lista de precios (PDF, CSV o productos pegados).
2. Escribe o elige el vehículo y tipo de precio.
3. Elige una configuración; puedes cambiar piezas, cantidades y complementos, copiarla o imprimirla.

**Los precios nunca van en este repositorio, que es público.** Se guardan sólo en el navegador de cada equipo.

## Archivos
- `catalogo.js`: qué pieza corresponde a cada vehículo, su posición, alza y origen del dato. Para corregir o agregar piezas, edita este archivo.
- `lista.js`: lectura de listas de precios.
- `buscador.js`: búsqueda de vehículos por texto; ahí se agregan apodos.
- `motor.js`: combinaciones, cantidades y totales.

## Criterios
- Resortes: precio por par (cantidad 1). Amortiguadores y muelles: precio por pieza (cantidad 2). `L19-135-RP` es la excepción: su precio es por par.
- No se combinan piezas cuya alza publicada difiera en más de 25 mm.
- dobinsons.com bloquea la lectura automática, así que el catálogo no se actualiza solo.
