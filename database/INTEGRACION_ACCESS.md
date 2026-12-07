# Conectar registros de usuarios con Access

La aplicación web puede guardar los registros en el navegador. Para enviarlos también a `HI-CODE-prueba.accdb`:

1. Instala Microsoft Access en Windows.
2. Ten abierta la carpeta del proyecto.
3. Ejecuta:

```powershell
npm run server
```

4. En otra terminal ejecuta:

```powershell
npm run dev
```

Al crear una cuenta, la app enviará automáticamente el registro a:

- `http://127.0.0.1:4175/api/register`

Ese servidor ejecuta `registrar_usuario.ps1`, que abre `HI-CODE-prueba.accdb` e inserta los datos en la tabla `Usuarios`.

Si el servidor está apagado, el registro seguirá funcionando en el navegador y no se perderá la cuenta.
