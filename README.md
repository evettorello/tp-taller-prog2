TP – Taller de Programación 2 — “Manejando el backend”

Pequeña app web con formulario + listado (DOM) y backend Node.js nativo (sin Express).
Los datos se guardan en arreglos en memoria. La vista consume una API REST en JSON.


Estructura del proyecto
tp-taller-prog2/
  ├─ public/
  │   ├─ index.html     # Formulario y listado
  │   ├─ styles.css     # Estilos
  │   └─ app.js         # Lógica de UI + fetch
  ├─ server.js          # Servidor HTTP + API REST 
  ├─ .gitignore
  └─ package.json

API (JSON)

Base: http://localhost:3000

GET /api/concepts → Lista todos.

GET /api/concepts/:id → Devuelve un ítem por id.

POST /api/concepts → Crea { title, description }.

DELETE /api/concepts → Elimina todos.

DELETE /api/concepts/:id → Elimina uno.

Ejemplos con curl
# listar
curl http://localhost:3000/api/concepts

# crear
curl -X POST http://localhost:3000/api/concepts ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"DOM\",\"description\":\"Document Object Model\"}"

# por id
curl http://localhost:3000/api/concepts/1

# borrar uno
curl -X DELETE http://localhost:3000/api/concepts/1

# borrar todos
curl -X DELETE http://localhost:3000/api/concepts

CASOS DE PRUEBA

Alta por formulario

Ingreso: Título “Programación”, Descripción “Taller de programación”.

Acción: botón Guardar.
Esperado: aparece en el listado.
![Alta](img/imgcaso1_alta.png)
GET por id

Acción: botón Ver detalle en un ítem.
Esperado: alerta con ID, Título, Descripción.
![Detalle por ID](img/imgcaso2_get_id.png)
DELETE por id

Acción: botón Eliminar en un ítem.
Esperado: el ítem desaparece del listado.
![Delete uno](img/imgcaso3_delete_id.png)
DELETE todos

Acción: botón Eliminar todo.
Esperado: listado vacío y GET /api/concepts devuelve [].
![Delete todos](img/imgcaso4_delete_all.png)

Documentacion tecnica

Backend: http, fs, path nativos (sin Express)

Modelo: clase Concept y array en memoria (cumple requisito de arreglos).

Frontend: HTML + CSS + JS (DOM). Consumo de API con fetch.

CORS/OPTIONS: server maneja preflight y normaliza rutas (evita 405).

Ramas y flujo de trabajo

main: código de producción.

test: documentación de pruebas y conclusiones.

Commits : setup → HTML → estilos/JS → API → fixes.

Conclusiones

Practiqué backend sin frameworks: servidor HTTP, ruteo, estáticos y JSON.

Integré DOM + fetch para CRUD simple.

Apliqué Git con ramas y commits  para un historial claro.