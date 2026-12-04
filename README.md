# Bloc de notas

Aplicación React + Vite con una API REST en Express. La API guarda usuarios y notas en `backend/db.json`; el frontend conserva el usuario autenticado únicamente en el estado de React.

## Iniciar en desarrollo

Instala las dependencias del frontend desde la raíz:

```sh
npm install
```

En una terminal, inicia la API:

```sh
cd backend
npm install
npm start
```

En otra terminal, desde la raíz del proyecto, inicia Vite:

```sh
npm run dev
```

La API escucha en `http://localhost:3000` y el frontend en la dirección que indique Vite.

## API

- `POST /api/registro` y `POST /api/login`
- `PUT /api/usuarios/:id` actualiza los datos del perfil
- `GET /api/notas/:usuarioId` y `POST /api/notas`
- `PUT /api/notas/:id` actualiza una nota
- `DELETE /api/notas/:id` elimina una nota
