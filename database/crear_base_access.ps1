$ErrorActionPreference = 'Stop'
$dbPath = Join-Path $PSScriptRoot 'HI-CODE-prueba.accdb'
$jsonDir = Join-Path $PSScriptRoot '..\public\question-banks'

function SqlText([string] $value) {
    if ($null -eq $value) { return "''" }
    return "'" + ($value -replace "'", "''") + "'"
}

if (Test-Path $dbPath) { Remove-Item $dbPath -Force }

$access = New-Object -ComObject Access.Application
try {
    $access.Visible = $false
    $access.NewCurrentDatabase($dbPath)

    $connection = $access.CurrentProject.Connection

    $connection.Execute("CREATE TABLE [Usuarios] ([ID] AUTOINCREMENT PRIMARY KEY, [Nombre] VARCHAR(50), [Apellidos] VARCHAR(50), [Edad] INTEGER, [Correo] VARCHAR(100), [Password] VARCHAR(100), [XP] INTEGER, [Diamantes] INTEGER, [Racha] INTEGER, [Vidas] INTEGER, [UnidadActual] INTEGER, [NivelActual] INTEGER, [Tema] VARCHAR(10))")
    $connection.Execute("CREATE TABLE [Unidades] ([ID] AUTOINCREMENT PRIMARY KEY, [Nombre] VARCHAR(80), [CantidadNiveles] INTEGER)")
    $connection.Execute("CREATE TABLE [Niveles] ([ID] AUTOINCREMENT PRIMARY KEY, [UnidadID] INTEGER, [NumeroUnidad] INTEGER, [Titulo] VARCHAR(100), [Dificultad] VARCHAR(20))")
    $connection.Execute("CREATE TABLE [Preguntas] ([ID] AUTOINCREMENT PRIMARY KEY, [UnidadID] INTEGER, [Nivel] INTEGER, [Numero] INTEGER, [Tipo] VARCHAR(20), [Enunciado] MEMO, [Opciones] MEMO, [Respuesta] VARCHAR(255))")
    $connection.Execute("CREATE TABLE [ProgresoUsuario] ([ID] AUTOINCREMENT PRIMARY KEY, [UsuarioID] INTEGER, [UnidadActual] INTEGER, [NivelActual] INTEGER, [XP] INTEGER, [Diamantes] INTEGER, [Racha] INTEGER, [FechaUltimaActividad] DATETIME)")
    $connection.Execute("CREATE TABLE [Rachas] ([ID] AUTOINCREMENT PRIMARY KEY, [UsuarioID] INTEGER, [Dias] INTEGER, [FechaUltimaActividad] DATETIME, [Activa] YESNO)")
    $connection.Execute("CREATE TABLE [Tienda] ([ID] AUTOINCREMENT PRIMARY KEY, [Nombre] VARCHAR(80), [Categoria] VARCHAR(30), [Costo] INTEGER, [Descripcion] MEMO)")
    $connection.Execute("CREATE TABLE [Compras] ([ID] AUTOINCREMENT PRIMARY KEY, [UsuarioID] INTEGER, [ProductoID] INTEGER, [Fecha] DATETIME)")

    $connection.Execute("INSERT INTO [Usuarios] ([Nombre],[Apellidos],[Edad],[Correo],[Password],[XP],[Diamantes],[Racha],[Vidas],[UnidadActual],[NivelActual],[Tema]) VALUES ('Luna','Perez',16,'luna@hicode.com','123456',900,115,2,5,1,4,'Claro')")
    $connection.Execute("INSERT INTO [Usuarios] ([Nombre],[Apellidos],[Edad],[Correo],[Password],[XP],[Diamantes],[Racha],[Vidas],[UnidadActual],[NivelActual],[Tema]) VALUES ('Mateo','Gomez',15,'mateo@hicode.com','123456',420,150,1,5,1,2,'Oscuro')")
    $connection.Execute("INSERT INTO [Usuarios] ([Nombre],[Apellidos],[Edad],[Correo],[Password],[XP],[Diamantes],[Racha],[Vidas],[UnidadActual],[NivelActual],[Tema]) VALUES ('Sofia','Lopez',17,'sofia@hicode.com','123456',120,80,0,5,1,1,'Claro')")

    $connection.Execute("INSERT INTO [Unidades] ([Nombre],[CantidadNiveles]) VALUES ('Programacion en general',15)")
    $connection.Execute("INSERT INTO [Unidades] ([Nombre],[CantidadNiveles]) VALUES ('PSeInt',20)")
    $connection.Execute("INSERT INTO [Unidades] ([Nombre],[CantidadNiveles]) VALUES ('Visual Basic',22)")

    $unitTitles = @(
        @('Pensamiento logico','Que es programar','Algoritmos','Lenguajes de programación','Variables','Tipos de datos','Operadores','Entrada y salida','Condicionales','Bucles','Funciones','Arreglos','Depuracion','Diagramas de flujo','Proyecto general'),
        @('Abrir PSeInt','Proceso y FinProceso','Escribir','Leer','Variables','Tipos de datos','Operadores','Si','Segun','Mientras','Para','Repetir','Funciones','Subprocesos','Arreglos','Matrices','Depuracion','Diagrama de flujo','Proyecto de consola','Proyecto PSeInt'),
        @('Entorno Visual Basic','Proyecto Windows','Controles','Propiedades','Eventos','Variables','Tipos de datos','Operadores','If','Select Case','TextBox','Label','Botones','Combobox','Listbox','For','While','Funciones','Procedimientos','Arreglos','Bases visuales','Proyecto final')
    )

    for ($u = 0; $u -lt 3; $u++) {
        for ($n = 0; $n -lt $unitTitles[$u].Count; $n++) {
            $difficulty = if ($u -eq 0 -or $n -lt 8) { 'Basico' } elseif ($n -lt 16) { 'Medio' } else { 'Avanzado' }
            $sql = "INSERT INTO [Niveles] ([UnidadID],[NumeroUnidad],[Titulo],[Dificultad]) VALUES ($($u+1),$($n+1),$(SqlText $unitTitles[$u][$n]),$(SqlText $difficulty))"
            $connection.Execute($sql)
        }
    }

    $questionFiles = @('unidad1.json','unidad2.json','unidad3.json')
    for ($u = 0; $u -lt $questionFiles.Count; $u++) {
        $questions = Get-Content -Raw -LiteralPath (Join-Path $jsonDir $questionFiles[$u]) | ConvertFrom-Json
        foreach ($question in $questions) {
            $options = if ($question.opciones) { $question.opciones -join ' | ' } else { '' }
            $sql = "INSERT INTO [Preguntas] ([UnidadID],[Nivel],[Numero],[Tipo],[Enunciado],[Opciones],[Respuesta]) VALUES ($($u+1),$($question.nivel),$($question.numero),$(SqlText $question.tipo),$(SqlText $question.enunciado),$(SqlText $options),$(SqlText $question.respuestaCorrecta))"
            $connection.Execute($sql)
        }
    }

    $connection.Execute("INSERT INTO [ProgresoUsuario] ([UsuarioID],[UnidadActual],[NivelActual],[XP],[Diamantes],[Racha],[FechaUltimaActividad]) VALUES (1,1,4,900,115,2,Now())")
    $connection.Execute("INSERT INTO [ProgresoUsuario] ([UsuarioID],[UnidadActual],[NivelActual],[XP],[Diamantes],[Racha],[FechaUltimaActividad]) VALUES (2,1,2,420,150,1,Now())")
    $connection.Execute("INSERT INTO [ProgresoUsuario] ([UsuarioID],[UnidadActual],[NivelActual],[XP],[Diamantes],[Racha],[FechaUltimaActividad]) VALUES (3,1,1,120,80,0,Now())")

    $connection.Execute("INSERT INTO [Rachas] ([UsuarioID],[Dias],[FechaUltimaActividad],[Activa]) VALUES (1,2,Now(),Yes)")
    $connection.Execute("INSERT INTO [Rachas] ([UsuarioID],[Dias],[FechaUltimaActividad],[Activa]) VALUES (2,1,Now(),Yes)")
    $connection.Execute("INSERT INTO [Rachas] ([UsuarioID],[Dias],[FechaUltimaActividad],[Activa]) VALUES (3,0,Now(),No)")

    $connection.Execute("INSERT INTO [Tienda] ([Nombre],[Categoria],[Costo],[Descripcion]) VALUES ('Pistas','Potenciadores',3,'Tres pistas adicionales')")
    $connection.Execute("INSERT INTO [Tienda] ([Nombre],[Categoria],[Costo],[Descripcion]) VALUES ('Corazones llenos','Potenciadores',5,'Recupera cinco corazones')")
    $connection.Execute("INSERT INTO [Tienda] ([Nombre],[Categoria],[Costo],[Descripcion]) VALUES ('Tiempo extra','Potenciadores',10,'Añade diez minutos de juego')")
    $connection.Execute("INSERT INTO [Tienda] ([Nombre],[Categoria],[Costo],[Descripcion]) VALUES ('Escudo de racha','Potenciadores',20,'Protege la racha por un dia')")
    $connection.Execute("INSERT INTO [Tienda] ([Nombre],[Categoria],[Costo],[Descripcion]) VALUES ('Congelador','Potenciadores',5,'Evita perder racha hoy')")
    $connection.Execute("INSERT INTO [Tienda] ([Nombre],[Categoria],[Costo],[Descripcion]) VALUES ('Tema oscuro','Personalizacion',15,'Activa el tema oscuro')")

    $connection.Execute("INSERT INTO [Compras] ([UsuarioID],[ProductoID],[Fecha]) VALUES (1,1,Now())")
    $connection.Execute("INSERT INTO [Compras] ([UsuarioID],[ProductoID],[Fecha]) VALUES (1,3,Now())")
    $connection.Execute("INSERT INTO [Compras] ([UsuarioID],[ProductoID],[Fecha]) VALUES (2,2,Now())")
}
finally {
    if ($access) {
        try { $access.Quit() } catch {}
        [Runtime.Interopservices.Marshal]::ReleaseComObject($access) | Out-Null
    }
}

Write-Host "Base creada: $dbPath"
