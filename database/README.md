# Base de datos HI-CODE

Archivo: `HI-CODE-prueba.accdb`

## Contenido de prueba

- 3 usuarios
- 3 unidades
- 57 niveles
- 283 preguntas
- 3 registros de progreso
- 3 registros de racha
- 6 productos de tienda
- 3 compras de ejemplo

## Tablas

- Usuarios
- Unidades
- Niveles
- Preguntas
- ProgresoUsuario
- Rachas
- Tienda
- Compras

Para volver a crear o regenerar la base, ejecuta:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
.\crear_base_access.ps1
```

El script debe ejecutarse en Windows con Microsoft Access instalado.
