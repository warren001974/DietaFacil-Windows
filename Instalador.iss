; Dieta Fácil 4.0.3 · Instalador para Windows x64, para todos los usuarios, con permisos de administrador.
; El código de la interfaz aprobado y el motor 2.9 se distribuyen tal cual.
#define MyAppName "Dieta Fácil"
#define MyAppVersion "4.0.3"
#define MyAppExeName "DietaFacil.exe"
#define WebView2Guid "{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"

[Setup]
AppId={{B1E4F022-4726-4770-A0A4-DF03C0085203}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName=Dieta Fácil 4.0.3 · consolidación
AppPublisher=Dieta Fácil
DefaultDirName={autopf}\DietaFacil
DefaultGroupName=Dieta Fácil
DisableProgramGroupPage=yes
PrivilegesRequired=admin
ArchitecturesAllowed=x64compatible
OutputDir=INSTALADORES
OutputBaseFilename=DietaFacil_4_0_3_OPTIMIZADO_Setup_Win_x64_Todos_Usuarios
SetupIconFile=DietaFacil.Windows\Content\assets\dieta-facil-aprobado.ico
UninstallDisplayIcon={app}\DietaFacil.exe
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes
RestartApplications=no
UsePreviousAppDir=yes

[Languages]
Name: "spanish"; MessagesFile: "compiler:Languages\Spanish.isl"

[Tasks]
Name: "desktopicon"; Description: "Crear icono en el escritorio"; GroupDescription: "Accesos directos:"; Flags: checkedonce

[Files]
Source: "SALIDA_PUBLICACION\*"; DestDir: "{app}"; Excludes: "DietaFacil.pdb,Microsoft.Web.WebView2.Core.xml,Microsoft.Web.WebView2.WinForms.xml,Microsoft.Web.WebView2.Wpf.xml"; Flags: ignoreversion recursesubdirs createallsubdirs
#if FileExists("Dependencias\MicrosoftEdgeWebView2RuntimeInstallerX64.exe")
; WebView2 Evergreen Standalone oficial x64: permite instalación completamente offline.
Source: "Dependencias\MicrosoftEdgeWebView2RuntimeInstallerX64.exe"; DestDir: "{tmp}"; Flags: deleteafterinstall
#elif FileExists("Dependencias\MicrosoftEdgeWebView2Setup.exe")
; Bootstrapper oficial de Microsoft (necesita Internet si falta WebView2).
Source: "Dependencias\MicrosoftEdgeWebView2Setup.exe"; DestDir: "{tmp}"; Flags: deleteafterinstall
#endif

[Icons]
Name: "{autoprograms}\Dieta Fácil"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"
Name: "{autodesktop}\Dieta Fácil"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"; Tasks: desktopicon

[Run]
#if FileExists("Dependencias\MicrosoftEdgeWebView2RuntimeInstallerX64.exe")
Filename: "{tmp}\MicrosoftEdgeWebView2RuntimeInstallerX64.exe"; Parameters: "/silent /install"; StatusMsg: "Preparando Microsoft Edge WebView2..."; Flags: runhidden waituntilterminated; Check: not WebView2Installed
#elif FileExists("Dependencias\MicrosoftEdgeWebView2Setup.exe")
Filename: "{tmp}\MicrosoftEdgeWebView2Setup.exe"; Parameters: "/silent /install"; StatusMsg: "Instalando Microsoft Edge WebView2 (requiere Internet)..."; Flags: runhidden waituntilterminated; Check: not WebView2Installed
#endif
Filename: "{app}\DietaFacil.exe"; Description: "Abrir Dieta Fácil"; Flags: nowait postinstall skipifsilent

[Code]
function WebView2Installed(): Boolean;
var
  v: String;
  key: String;
begin
  key := 'Software\Microsoft\EdgeUpdate\Clients\{#WebView2Guid}';
  Result :=
    (RegQueryStringValue(HKCU, key, 'pv', v) and (v <> '') and (v <> '0.0.0.0')) or
    (RegQueryStringValue(HKLM32, key, 'pv', v) and (v <> '') and (v <> '0.0.0.0'));
end;
