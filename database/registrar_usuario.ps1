param(
    [Parameter(Mandatory=$true)][string]$Name,
    [Parameter(Mandatory=$true)][string]$LastName,
    [Parameter(Mandatory=$true)][string]$Age,
    [Parameter(Mandatory=$true)][string]$Email,
    [Parameter(Mandatory=$true)][string]$Password
)

$ErrorActionPreference = 'Stop'
$dbPath = Join-Path $PSScriptRoot 'HI-CODE-prueba.accdb'
if (!(Test-Path $dbPath)) { throw 'No existe HI-CODE-prueba.accdb.' }

function SqlText([string]$value) { "'" + ($value -replace "'", "''") + "'" }

$access = New-Object -ComObject Access.Application
try {
    $access.Visible = $false
    $access.OpenCurrentDatabase($dbPath)
    $connection = $access.CurrentProject.Connection
    $sql = "INSERT INTO [Usuarios] ([Nombre],[Apellidos],[Edad],[Correo],[Password],[XP],[Diamantes],[Racha],[Vidas],[UnidadActual],[NivelActual],[Tema]) VALUES ($(SqlText $Name),$(SqlText $LastName),$Age,$(SqlText $Email),$(SqlText $Password),0,150,0,5,1,1,'Claro')"
    $null = $connection.Execute($sql)
    Write-Output 'OK'
}
finally {
    try { $access.Quit() } catch {}
}
