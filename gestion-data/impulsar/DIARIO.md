# Actualización diaria de la página Impulsar ventas y stock antiguo

Página: https://envios.motofix.com.mx/impulsar-7a3e5c.html · Código: gestion-data/impulsar/ · Angel lo pidió el 15-dic-2026: "la actualización tiene que ser diaria… para que en la mañana todo esté al día".

## Qué se mide y por qué
- Cada noche se leen en Mercado Libre (cuenta física FXMoto) el precio, la promoción, la comisión, el envío, lo que se recibe, el stock Full y las métricas de 7 días (visitas, ventas, ventas de la semana anterior) de todas las publicaciones de la página y de sus publicaciones hermanas (mismo producto).
- Con esas lecturas la página detecta sola los cambios de precio (fecha, antes → después) y compara las ventas de 7 días antes y después de cada cambio o acción. La comparación queda completa a los 7 días.
- Bitácora: cada acción (qué se hizo, quién, fecha) se registra desde la página ("Registrar acción") en la hoja compartida, clave fx-imp-acciones. Cuando Claude aplica un cambio de precio por orden de Angel, también lo registra ahí (tipo "precio", con los cambios [mlm, antes, después]).

## Pasos de la corrida nocturna
1. Repo envios-fxmoto, rama production. Trabaja en gestion-data/impulsar.
2. Chrome con Claude in Chrome (computadora DESKTOP-HBKGLN4, deviceId 17ea9278-8b14-4856-99ee-b7a4c62b26f9; antes carga la skill anthropic-skills:chrome-browser). Abre una pestaña nueva en https://vendedores.mercadolibre.com.mx/publicaciones y déjala AL FRENTE: las métricas de 7 días solo cargan si la pestaña está visible. Si ML pide iniciar sesión o verificación, no escribas nada: anótalo y termina.
3. Pega el contenido de lector_ml.js con la herramienta javascript_tool (no lo cargues con un script externo: la página lo bloquea). Luego, en otra llamada:
   `const a=await (await fetch('https://envios.motofix.com.mx/gestion-data/impulsar/leer.json')).json(); const b=await (await fetch('https://envios.motofix.com.mx/gestion-data/impulsar/leer_hermanas.json')).json(); window.__LECTOR([...new Set([...a,...b])]); 'ok'`
   Revisa el avance cada pocos minutos con `JSON.stringify({h:__LEC.hechos,t:__LEC.total,listo:__LEC.listo})` (llamadas cortas, de menos de 40 s). Tarda unos 40-60 min. Al terminar guarda solo en la hoja (fx-imp-precios-ml y fx-imp-diario).
   Si menos del 80 % trae ventas de 7 días (`Object.values(__LEC.P).filter(x=>x.ven7!=null).length`), la pestaña no estuvo visible: anótalo en el resumen.
4. `python3 impulsar.py traer && python3 impulsar.py armar && python3 impulsar.py publicar`
5. Commit de gestion-data/impulsar/*.json e impulsar-7a3e5c.html y push a production (antes `git checkout -- gestion-data/__pycache__` y `git pull --rebase`).
6. Abre la página y comprueba que diga la lectura de hoy en "Lecturas diarias".

## Reglas
- Solo lectura en Mercado Libre: nunca cambiar precios, promociones ni publicaciones. Los cambios de precio solo los aplica Claude con orden explícita de Angel en el chat.
- Ritmo humano: un lote de 25 a la vez con pausa (ya lo hace el lector).
- Nunca contraseñas, códigos ni captchas.
- No escribir a nadie. Solo si algo falló de forma nueva, un mensaje corto a Angel.
