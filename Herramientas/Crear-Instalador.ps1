param([switch]$SoloInstalador)

$ErrorActionPreference = 'Stop'
$Raiz = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
Set-Location $Raiz
Write-Host ''
Write-Host '=== DIETA FACIL 4.0.3 CONSOLIDACION - COMPILACION WINDOWS ===' -ForegroundColor Cyan
Write-Host 'Los archivos originales 2.9 y 3.2 no se modifican.'

if ($SoloInstalador) {
  Write-Host 'Utilizando la compilacion existente sin recompilar .NET...' -ForegroundColor Cyan
  $Salida = Join-Path $Raiz 'SALIDA_PUBLICACION'
  foreach ($File in @('DietaFacil.exe', 'Content\index.html', 'Content\motor_29.js', 'Content\catalogo_maestro_38.js', 'Content\pantallas\compra.html', 'Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll', 'WebView2Loader.dll')) {
    if (-not (Test-Path (Join-Path $Salida $File))) { throw "Publicacion incompleta: falta $File. Ejecuta primero 01_CREAR_INSTALADOR_WINDOWS.cmd." }
  }
} else {
  $Sdk = Get-Command dotnet -ErrorAction SilentlyContinue
  if (-not $Sdk) {
    Write-Host 'Falta .NET SDK 10. Instala el SDK oficial en https://dotnet.microsoft.com/download/dotnet/10.0' -ForegroundColor Yellow
    exit 2
  }
  $VersionesSdk = & dotnet --list-sdks
  if ($LASTEXITCODE -ne 0 -or -not ($VersionesSdk | Where-Object { $_ -match '^10\.' })) {
    Write-Host 'Se requiere .NET SDK 10 (version LTS con soporte vigente).' -ForegroundColor Yellow
    exit 3
  }

  $Proyecto = Join-Path $Raiz 'DietaFacil.Windows\DietaFacil.Windows.csproj'
  $Salida = Join-Path $Raiz 'SALIDA_PUBLICACION'
  if (-not (Test-Path $Proyecto)) { throw 'No aparece el archivo de proyecto .csproj.' }
  if (Test-Path $Salida) { Get-ChildItem -LiteralPath $Salida -Force | Remove-Item -Recurse -Force }
  New-Item -Path $Salida -ItemType Directory -Force | Out-Null
  Write-Host 'Publicando app Win-x64 autonoma (.NET incluido)...'
  & dotnet publish $Proyecto --configuration Release --runtime win-x64 --self-contained true --output $Salida '-p:PublishTrimmed=false' '-p:PublishReadyToRun=false' '-p:PublishSingleFile=false'
  if ($LASTEXITCODE -ne 0) { throw 'Fallo la compilacion .NET. Revisa los errores mostrados.' }
  foreach ($File in @('DietaFacil.exe', 'Content\index.html', 'Content\motor_29.js', 'Content\catalogo_maestro_38.js', 'Content\pantallas\compra.html', 'Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll', 'WebView2Loader.dll')) {
    if (-not (Test-Path (Join-Path $Salida $File))) { throw "Publicacion incompleta: falta $File" }
  }
  Write-Host 'Publicacion terminada: SALIDA_PUBLICACION\DietaFacil.exe' -ForegroundColor Green

  # Si no se aporta el instalador offline completo, incorpora el bootstrapper oficial.
  $Offline = Join-Path $Raiz 'Dependencias\MicrosoftEdgeWebView2RuntimeInstallerX64.exe'
  $Bootstrap = Join-Path $Raiz 'Dependencias\MicrosoftEdgeWebView2Setup.exe'
  if (-not (Test-Path $Offline) -and -not (Test-Path $Bootstrap)) {
    Write-Host 'Intentando obtener el bootstrapper oficial WebView2 (solo para instalacion inicial)...'
    try {
      Invoke-WebRequest -Uri 'https://go.microsoft.com/fwlink/p/?LinkId=2124703' -OutFile $Bootstrap -UseBasicParsing -TimeoutSec 35
      if ((Get-Item $Bootstrap).Length -lt 100000) { Remove-Item $Bootstrap -Force; throw 'Descarga demasiado pequena.' }
      Write-Host 'WebView2 bootstrapper incluido. Requerira Internet en un PC sin WebView2.' -ForegroundColor Green
    } catch {
      Write-Warning 'No se pudo descargar WebView2. El instalador solo funcionara directamente en PCs que ya lo tengan instalado.'
      if (Test-Path $Bootstrap) { Remove-Item $Bootstrap -Force }
    }
  }
}

  # Prohibir accidentalmente empaquetar el ejecutable antiguo con nombre nuevo.
  $Ejecutable = Join-Path $Salida 'DietaFacil.exe'
  $VersionPublicada = (Get-Item $Ejecutable).VersionInfo.FileVersion
  $PaginaPublicada = Get-Content -LiteralPath (Join-Path $Salida 'Content\index.html') -Raw
  $GuardarPublicado = Get-Content -LiteralPath (Join-Path $Salida 'Content\ventanas\guardar.html') -Raw
  if ($VersionPublicada -notmatch '^4\.0\.3\.0$' -or $PaginaPublicada -notmatch 'id="navigationWait"' -or $GuardarPublicado -notmatch 'id="saveNewNow"') {
    throw 'La publicacion no es 4.0.3 consolidacion. Ejecuta 01_CREAR_INSTALADOR_WINDOWS.cmd para recompilar.'
  }

# Verificar los recursos de ejecución publicados antes de empaquetar.
$Manifest = Join-Path $Raiz 'DietaFacil.Windows\Content\MANIFEST_SHA256.txt'
$PublishedManifest = Join-Path $Salida 'Content\MANIFEST_SHA256.txt'
if (-not (Test-Path -LiteralPath $PublishedManifest)) { throw 'Falta el manifiesto del contenido publicado.' }
if ((Get-FileHash -LiteralPath $Manifest).Hash -ne (Get-FileHash -LiteralPath $PublishedManifest).Hash) { throw 'Manifiesto publicado desactualizado. Recompila.' }
$ExpectedPaths = @('MANIFEST_SHA256.txt')
foreach ($Line in (Get-Content -LiteralPath $Manifest -Encoding UTF8)) {
  if ($Line -notmatch '^([a-fA-F0-9]{64})  (.+)$') { throw 'Manifiesto no valido.' }
  $ExpectedHash = $Matches[1]; $RelativePath = $Matches[2]
  $ExpectedPaths += $RelativePath.Replace('\', '/')
  $PublishedFile = Join-Path (Join-Path $Salida 'Content') $RelativePath
  $SourceFile = Join-Path (Join-Path $Raiz 'DietaFacil.Windows\Content') $RelativePath
  if (-not (Test-Path -LiteralPath $PublishedFile -PathType Leaf) -or -not (Test-Path -LiteralPath $SourceFile -PathType Leaf)) { throw "Falta recurso: $RelativePath" }
  if ((Get-FileHash -LiteralPath $PublishedFile -Algorithm SHA256).Hash -ne $ExpectedHash -or (Get-FileHash -LiteralPath $SourceFile -Algorithm SHA256).Hash -ne $ExpectedHash) { throw "Recurso modificado: $RelativePath. Recompila con la entrega original." }
}
$ContentRoot = Join-Path $Salida 'Content'
$ActualPaths = @(Get-ChildItem -LiteralPath $ContentRoot -File -Recurse -Force | ForEach-Object { $_.FullName.Substring($ContentRoot.Length + 1).Replace('\', '/') })
$Difference = @(Compare-Object -ReferenceObject ($ExpectedPaths | Sort-Object) -DifferenceObject ($ActualPaths | Sort-Object))
if ($Difference.Count -gt 0) { throw 'La publicacion contiene recursos no declarados o ausentes. Recompila en una carpeta limpia.' }
if (Test-Path -LiteralPath (Join-Path $Salida 'Microsoft.Web.WebView2.Wpf.dll')) { Write-Warning 'La publicacion conserva WebView2 WPF; revisar MSB3277. No se eliminan DLL manualmente.' }
Write-Host 'Recursos de ejecucion verificados.' -ForegroundColor Green

# Localizar Inno Setup 7 o 6 instalado para el usuario o para todos.
# Permite ruta personalizada con INNO_SETUP_ISCC o ISCC_PATH.
$Posibles = @()
foreach ($Variable in @('INNO_SETUP_ISCC', 'ISCC_PATH')) {
  $Valor = [Environment]::GetEnvironmentVariable($Variable)
  if ($Valor) { $Posibles += $Valor }
}

# Ubicaciones habituales (ambos tipos de instalacion y ambas arquitecturas).
$RaicesInno = @()
if ($env:LOCALAPPDATA) {
  $RaicesInno += (Join-Path $env:LOCALAPPDATA 'Programs')
  $RaicesInno += $env:LOCALAPPDATA
}
if ($env:ProgramFiles) { $RaicesInno += $env:ProgramFiles }
if (${env:ProgramFiles(x86)}) { $RaicesInno += ${env:ProgramFiles(x86)} }
foreach ($Version in @('Inno Setup 7', 'Inno Setup 6')) {
  foreach ($Carpeta in $RaicesInno) {
    $Posibles += (Join-Path (Join-Path $Carpeta $Version) 'ISCC.exe')
  }
}

# Si se instalo en una ruta personalizada, consultar la ubicacion registrada.
foreach ($Version in @(7, 6)) {
  foreach ($Hive in @('HKCU:', 'HKLM:')) {
    foreach ($Rama in @('SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall', 'SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall')) {
      $Clave = "$Hive\$Rama\Inno Setup ${Version}_is1"
      try {
        $Datos = Get-ItemProperty -LiteralPath $Clave -ErrorAction Stop
        if ($Datos.InstallLocation) {
          $Posibles += (Join-Path $Datos.InstallLocation 'ISCC.exe')
        }
      } catch { }
    }
  }
}

$Iscc = $Posibles | Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Leaf) } | Select-Object -First 1
if (-not $Iscc) {
  $EnRuta = Get-Command ISCC.exe -ErrorAction SilentlyContinue
  if ($EnRuta) { $Iscc = $EnRuta.Source }
}
if (-not $Iscc) {
  Write-Host ''
  Write-Host 'La aplicacion portable esta LISTA en SALIDA_PUBLICACION.' -ForegroundColor Green
  Write-Host 'No se encuentra ISCC.exe de Inno Setup 7 ni 6.' -ForegroundColor Yellow
  Write-Host 'Comprueba que Inno Setup esta instalado para tu usuario o todos los usuarios.'
  Write-Host 'Si utilizaste una carpeta personalizada, configura INNO_SETUP_ISCC con la ruta completa de ISCC.exe.'
  Write-Host 'https://jrsoftware.org/isdl.php'
  exit 4
}
Write-Host "Compilador Inno Setup localizado: $Iscc" -ForegroundColor Green
Write-Host 'Creando el instalador con Inno Setup...'
$Setup = Join-Path $Raiz 'INSTALADORES\DietaFacil_4_0_3_OPTIMIZADO_Setup_Win_x64_Todos_Usuarios.exe'
& $Iscc (Join-Path $Raiz 'Instalador.iss')
if ($LASTEXITCODE -ne 0) { throw 'Fallo la creacion del instalador Inno Setup.' }
if (-not (Test-Path $Setup)) { throw 'No se genero el instalador esperado.' }
$Hash = (Get-FileHash $Setup -Algorithm SHA256).Hash
Write-Host ''
Write-Host 'INSTALADOR CREADO:' -ForegroundColor Green
Write-Host $Setup
Write-Host "SHA256: $Hash"
Write-Host 'Puedes copiar este instalador a otros equipos Windows x64.'
exit 0
