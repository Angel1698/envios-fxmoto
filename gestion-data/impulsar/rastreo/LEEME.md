# Rastreo de precios de vendedores competidores

> **IMPORTANTE (30-dic):** NO guardar fotos de precios en la hoja compartida (Apps Script fx-*).
> Esa hoja es "ENVIOS FULL · AVANCE": llegadas, cajas, fotos y palomitas de bodega.
> Las fotos del 29/30-dic la llenaron y Google dejó de aceptar cambios ("document grown too large").
> Las fotos se guardan como archivo JSON descargado desde el navegador a Descargas (con permiso de Angel) y se traen con device_stage_files.
> Base del 29/30-dic: respaldo en la PC/sesión (snap_20261229.json para 58 vendedores; los 57 restantes y fx-comp-top80 se respaldaron fuera de la hoja).


Pedido por Angel el 29-dic-2026: medir cuánto sube cada competidor directo sus precios en enero 2027, para subir los nuestros quedando abajo de ellos.

## Qué hay
- `competidores_20261229.json`:
  - `R`: publicaciones de la competencia confirmadas por foto como la misma pieza (ver5_ids "si").
    Por cada una: nuestro MLM, url, vendedor (si ML lo muestra) y precio.
  - `S`: id de vendedor (seller_id), nickname si aparece y precio, por publicación.
  - 602 ubicadas en la búsqueda; 448 con vendedor identificado; 172 vendedores distintos.
- `snap_20261229.json`: foto base del catálogo de los 58 vendedores con 2 o más publicaciones iguales a las nuestras.
  - Lista de vendedor `_CustId_`, hasta 2,000 publicaciones por vendedor: 21,395 publicaciones.
  - Por publicación: precio, precio anterior, Full y título.
- Hoja compartida:
  - fx-comp-rastreo (r1_*, s1)
  - fx-comp-snap: s20261229_<sid>_<n> y d20261229 (precio directo de las 448 publicaciones iguales a las nuestras)

## Ampliación 29-dic noche: 80/20 de toda la cuenta
- Productos que hacen el 80% de la venta de 30 días (reporte stock_general del 29-dic): 1,603.
  - Por cada uno se buscó la competencia Full en el listado; 1,305 tienen competencia.
  - 5,820 candidatos; 4,589 con vendedor identificado; 504 vendedores.
  - Hoja compartida, fx-comp-top80:
    - q*: búsquedas
    - c*: candidatos por producto
    - s*: vendedor y precio de cada candidato al 29/30-dic (esta es la base directa)
    - names100: nombres
    - new57: vendedores añadidos
- Se sumaron 57 vendedores al catálogo base (fx-comp-snap s20261229_<sid>_*): ahora son 115 vendedores y unas 39 mil publicaciones.
- Los montos de venta del 80/20 no se suben a este repositorio, que es público. Están en la hoja privada y en el documento del proyecto.

## Cómo se repite (31-dic, 5-ene, 12-ene, 19-ene)
1. **Catálogo por vendedor.**
   - En una pestaña de listado.mercadolibre.com.mx, por cada vendedor: `listado.mercadolibre.com.mx/_CustId_<sid>[_Desde_<n>]_NoIndex_True`.
   - Leer las tarjetas "polycard" del HTML (función polys) y guardar en fx-comp-snap con prefijo sYYYYMMDD_.
2. **Publicaciones directas** (las 448 de impulsar y los candidatos s* de fx-comp-top80).
   - En una pestaña de www.mercadolibre.com.mx: fetch de la url de cada publicación + `?pdp_filters=item_id:<id>`.
   - Sacar "price", "original_price" y seller id.
   - Guardar en fx-comp-snap con id dYYYYMMDD.
3. **Comparar contra la base.**
   - Por vendedor: mediana y promedio del % de cambio, solo en publicaciones presentes en las dos fotos.
   - Por separado: cuántas subieron, bajaron o quedaron igual.
   - Ojo: un fin de promoción se ve como subida; revisar original_price.

Limitaciones: los vendedores grandes (Promoto 14k, Aphelios 8.6k, 47138062 7k) solo traen las primeras 2,000 por relevancia. Por eso se miden aparte las 448 publicaciones directas.

## Resultado 31-dic y aviso para las siguientes fotos
- 31-dic: catálogo de los 58 vendedores leído y comparado en el navegador (base bajada de este repo, sin guardar nada en la hoja). 18,917 publicaciones en ambas fotos: 96% igual, 216 subieron, 508 bajaron. Nadie ha subido precios en bloque.
- Las 448 directas: leer el precio de la página de la publicación con el primer `"price":{"value"` NO sirve; en páginas /up/ y /p/ ese primer precio suele ser de otra opción o de otra publicación (dio "subidas" falsas de x2-x3). Usar el precio del catálogo del vendedor (polycard) para esas mismas publicaciones.
