using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using System.Diagnostics;
using System.Text;
using System.Text.Json;

namespace DietaFacil.Windows;

/// <summary>
/// Contenedor Windows de la interfaz 3.2 APROBADA. No sustituye sus fuentes ni
/// altera sus cálculos: los HTML/CSS/JS se cargan desde Content, sin CDN ni red.
/// </summary>
public sealed class MainWindow : Form
{
    private const string LocalOrigin = "https://dietafacil.local";
    private const string AppVersion = "4.0.3";
    private readonly WebView2 browser = new() { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(245, 241, 233) };
    private readonly StartupCover startupCover = new() { Dock = DockStyle.Fill, Text = "Iniciando la aplicación…" };
    private readonly ToolStripStatusLabel status = new("Iniciando Dieta Fácil…");
    private readonly Stopwatch startupClock = Stopwatch.StartNew();
    private readonly string startupLog = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "DietaFacil", "Windows", "V3", "Diagnostico", "ultimo_arranque.log");
    private void StartupTrace(string phase)
    {
        try
        {
            var folder = Path.GetDirectoryName(startupLog)!;
            Directory.CreateDirectory(folder);
            File.AppendAllText(startupLog,
                $"{DateTime.Now:HH:mm:ss.fff} | +{startupClock.ElapsedMilliseconds,6} ms | {phase}{Environment.NewLine}",
                Encoding.UTF8);
        }
        catch { /* El diagnóstico nunca debe bloquear la aplicación. */ }
    }
    private readonly SemaphoreSlim fileGate = new(1,1);
    private bool libraryLoaded;
    private readonly string saveFile = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "DietaFacil", "Windows", "V3", "Datos", "biblioteca.json");
    private readonly string profileFolder = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "DietaFacil", "Windows", "V3", "WebView2");

    public MainWindow()
    {
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(startupLog)!);
            File.WriteAllText(startupLog, "Dieta Fácil 4.0.3 consolidación - Registro local de inicio (sin datos personales)" + Environment.NewLine, Encoding.UTF8);
        }
        catch { }
        StartupTrace("WinForms_constructor_inicio");
        try
        {
            var desdeProceso = (int)Math.Max(0, (DateTime.Now - Process.GetCurrentProcess().StartTime).TotalMilliseconds);
            StartupTrace("Proceso_hasta_constructor_" + desdeProceso + "ms");
        }
        catch { }
        Text = "Dieta Fácil 4.0.3 · consolidación";
        AutoScaleMode = AutoScaleMode.Dpi;
        MinimumSize = new Size(1060, 720);
        Size = new Size(1480, 920);
        StartPosition = FormStartPosition.CenterScreen;
        try
        {
            var path = Path.Combine(AppContext.BaseDirectory, "Content", "assets", "dieta-facil-aprobado.ico");
            if (File.Exists(path)) Icon = new Icon(path);
        }
        catch { /* No impedir el inicio por un icono defectuoso. */ }

        var menu = new MenuStrip();
        var archivo = new ToolStripMenuItem("Archivo");
        var exportar = new ToolStripMenuItem("Exportar copia de los menús (.json)…", null,
            async (_, _) => await ExportMenusAsync())
        {
            ShortcutKeys = Keys.Control | Keys.Alt | Keys.B
        };
        archivo.DropDownItems.Add(exportar);
        archivo.DropDownItems.Add("Abrir carpeta de menús guardados", null, (_, _) => OpenDataFolder());
        archivo.DropDownItems.Add("Abrir diagnóstico del último arranque", null, (_, _) =>
        {
            try
            {
                Directory.CreateDirectory(Path.GetDirectoryName(startupLog)!);
                Process.Start(new ProcessStartInfo { FileName = "explorer.exe", Arguments = $"/select,\"{startupLog}\"", UseShellExecute = true });
            }
            catch (Exception ex) { MessageBox.Show(this, ex.Message, "Diagnóstico", MessageBoxButtons.OK, MessageBoxIcon.Warning); }
        });
        archivo.DropDownItems.Add(new ToolStripSeparator());
        archivo.DropDownItems.Add("Salir", null, (_, _) => Close());

        var ver = new ToolStripMenuItem("Ver");
        ver.DropDownItems.Add("Aumentar tamaño", null, (_, _) => Zoom(0.1));
        ver.DropDownItems.Add("Reducir tamaño", null, (_, _) => Zoom(-0.1));
        ver.DropDownItems.Add("Tamaño original", null, (_, _) => browser.ZoomFactor = 1.0);

        var ayuda = new ToolStripMenuItem("Ayuda");
        ayuda.DropDownItems.Add("Comprobar actualizaciones…", null,
            async (_, _) => await UpdateChecker.CheckAsync(this, AppVersion));
        ayuda.DropDownItems.Add(new ToolStripSeparator());
        ayuda.DropDownItems.Add("Acerca de Dieta Fácil…", null, (_, _) => MessageBox.Show(this,
            "Dieta Fácil 4.0.3 · consolidación\n" +
            "Motor nutricional 2.9 · datos experimentales no validados clínicamente.\n\n" +
            "Todas las dietas y los menús se guardan en un archivo de tu perfil de Windows.\n" +
            "Las actualizaciones online se consultan solo cuando las solicitas.\n" +
            "Para exportar tus menús: Archivo > Exportar copia de los menús.\n" +
            "Las alergias y trazas no están certificadas.",
            "Dieta Fácil · Información", MessageBoxButtons.OK, MessageBoxIcon.Information));
        menu.Items.AddRange(new ToolStripItem[] { archivo, ver, ayuda });

        var statusBar = new StatusStrip();
        statusBar.Items.Add(status);
        BackColor = Color.FromArgb(245, 241, 233);
        var webHost = new Panel { Dock = DockStyle.Fill, BackColor = BackColor };
        webHost.Controls.Add(browser);
        webHost.Controls.Add(startupCover);
        startupCover.BringToFront();
        Controls.Add(webHost);
        Controls.Add(statusBar);
        Controls.Add(menu);
        MainMenuStrip = menu;
        Shown += async (_, _) =>
        {
            StartupTrace("WinForms_ventana_mostrada");
            await InitializeWebViewAsync();
        };
    }

    private void Zoom(double step)
    {
        if (browser.CoreWebView2 != null)
            browser.ZoomFactor = Math.Clamp(browser.ZoomFactor + step, 0.7, 1.7);
    }

    private async Task InitializeWebViewAsync()
    {
        StartupTrace("WebView2_inicializacion_inicio");
        try
        {
            var content = Path.Combine(AppContext.BaseDirectory, "Content");
            foreach (var necessary in new[] { "index.html", "aplicacion.js", "motor_29.js", "motor_29_catalogos.js", "catalogo_maestro_38.js", "integridad.js" })
                if (!File.Exists(Path.Combine(content, necessary)))
                    throw new FileNotFoundException("Falta Content\\" + necessary + ". No separe el ejecutable de su carpeta Content.");

            StartupTrace("Archivos_Content_verificados");
            Directory.CreateDirectory(profileFolder);
            StartupTrace("WebView2_entorno_inicio");
            var environment = await CoreWebView2Environment.CreateAsync(userDataFolder: profileFolder);
            StartupTrace("WebView2_entorno_listo");
            StartupTrace("WebView2_runtime_" + environment.BrowserVersionString);
            StartupTrace("WebView2_control_inicio");
            await browser.EnsureCoreWebView2Async(environment);
            StartupTrace("WebView2_control_listo");
            var core = browser.CoreWebView2;
            core.DOMContentLoaded += (_, _) => { StartupTrace("index_DOMContentLoaded"); startupCover.Visible = false; };
            core.NavigationCompleted += (_, e) => {
                StartupTrace("index_NavigationCompleted_" + (e.IsSuccess ? "OK" : "ERROR"));
                startupCover.Visible = false;
                status.Text = e.IsSuccess ? (libraryLoaded ? "Dieta Fácil 4.0.3 · lista para usar" : "Abriendo biblioteca…") : "No se ha cargado la aplicación. Cierra y vuelve a abrir Dieta Fácil.";
            };
            core.Settings.IsScriptEnabled = true;
            core.Settings.IsWebMessageEnabled = true; // Canal limitado al documento index.html para guardar el menú en Windows.
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreHostObjectsAllowed = false;
            core.Settings.AreDefaultContextMenusEnabled = true;

            core.SetVirtualHostNameToFolderMapping("dietafacil.local", content,
                CoreWebView2HostResourceAccessKind.DenyCors);
            // No transmitir datos clínicos ni solicitudes HTTP/HTTPS a páginas remotas.
            core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
            core.WebResourceRequested += (_, e) =>
            {
                if (!Uri.TryCreate(e.Request.Uri, UriKind.Absolute, out var uri)) return;
                if (uri.Scheme != Uri.UriSchemeHttps && uri.Scheme != Uri.UriSchemeHttp) return;
                if (uri.Scheme == Uri.UriSchemeHttps &&
                    uri.Host.Equals("dietafacil.local", StringComparison.OrdinalIgnoreCase)) return;
                e.Response = core.Environment.CreateWebResourceResponse(null, 403, "Bloqueado", "Content-Type: text/plain");
            };
            core.NavigationStarting += (_, e) =>
            {
                if (e.Uri.StartsWith(LocalOrigin + "/", StringComparison.OrdinalIgnoreCase)) return;
                e.Cancel = true; // El contenido de la app nunca abandona el origen local.
            };
            core.FrameNavigationStarting += (_, e) =>
            {
                if (e.Uri.StartsWith(LocalOrigin + "/", StringComparison.OrdinalIgnoreCase) ||
                    e.Uri.StartsWith("about:blank", StringComparison.OrdinalIgnoreCase) ||
                    e.Uri.StartsWith("about:srcdoc", StringComparison.OrdinalIgnoreCase)) return;
                e.Cancel = true;
            };
            core.NewWindowRequested += (_, e) => { e.Handled = true; };
            core.PermissionRequested += (_, e) => { e.State = CoreWebView2PermissionState.Deny; };
            core.ProcessFailed += (_, args) => {
                StartupTrace("WebView2_ProcessFailed_" + args.ProcessFailedKind);
                status.Text = "El componente web se ha cerrado inesperadamente. Consulta Archivo > Abrir diagnóstico del último arranque.";
            };
            core.WebMessageReceived += async (_, e) => await HandleStorageMessageAsync(e);

            StartupTrace("index_Navigate_inicio");
            core.Navigate(LocalOrigin + "/index.html");
            StartupTrace("index_Navigate_llamada_finalizada");
            status.Text = "Cargando Dieta Fácil…";
        }
        catch (Exception ex)
        {
            StartupTrace("ERROR_inicio_" + ex.GetType().Name);
            startupCover.Text = "No se pudo iniciar Dieta Fácil";
            status.Text = "No se pudo iniciar Dieta Fácil";
            MessageBox.Show(this,
                "No se ha podido abrir Dieta Fácil.\n\n" + ex.Message +
                "\n\nComprueba que Microsoft Edge WebView2 Runtime esté instalado.\n" +
                "Descarga oficial: https://developer.microsoft.com/microsoft-edge/webview2/",
                "Dieta Fácil · Inicio", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    private void OpenDataFolder()
    {
        try
        {
            var folder = Path.GetDirectoryName(saveFile)!;
            Directory.CreateDirectory(folder);
            Process.Start(new ProcessStartInfo { FileName = "explorer.exe", Arguments = $"\"{folder}\"", UseShellExecute = true });
        }
        catch (Exception ex)
        {
            MessageBox.Show(this, "No se puede abrir la carpeta: " + ex.Message, "Dieta Fácil", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }

    // Solo el documento principal del origen virtual y local puede acceder al archivo.
    // Las pantallas incrustadas envían eventos al padre mediante postMessage normal.
    private async Task HandleStorageMessageAsync(CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (!Uri.TryCreate(e.Source, UriKind.Absolute, out var source)
            || !source.Scheme.Equals("https", StringComparison.OrdinalIgnoreCase)
            || !source.Host.Equals("dietafacil.local", StringComparison.OrdinalIgnoreCase)
            || !source.AbsolutePath.Equals("/index.html", StringComparison.OrdinalIgnoreCase)) return;

        string operation = "";
        int requestId = 0;
        bool confirm = false;
        string message = "";
        try
        {
            using var document = JsonDocument.Parse(e.WebMessageAsJson);
            var root = document.RootElement;
            if (root.ValueKind != JsonValueKind.Object) return;
            if (root.TryGetProperty("df3Startup", out var phase) && phase.ValueKind == JsonValueKind.String)
            {
                var phaseName = phase.GetString() ?? "";
                if (phaseName.Length > 0 && phaseName.Length <= 80 &&
                    phaseName.All(ch => char.IsAsciiLetterOrDigit(ch) || ch == '_' || ch == '-'))
                {
                    var jsTime = root.TryGetProperty("jsMs", out var tick) && tick.TryGetDouble(out var ms)
                        ? $" (JS +{ms:0}ms)" : "";
                    StartupTrace("JS_" + phaseName + jsTime);
                }
                return;
            }
            if (!root.TryGetProperty("df3Desktop", out var flag) || flag.ValueKind != JsonValueKind.String) return;
            operation = flag.GetString() ?? "";
            if (operation == "load")
            {
                StartupTrace("Biblioteca_lectura_inicio");
                await fileGate.WaitAsync();
                try
                {
                    libraryLoaded = false;
                    string data = "null";
                    if (File.Exists(saveFile))
                    {
                        var raw = await File.ReadAllTextAsync(saveFile, Encoding.UTF8);
                        using var stored = JsonDocument.Parse(raw);
                        if (stored.RootElement.ValueKind != JsonValueKind.Object)
                            throw new InvalidDataException("El archivo de biblioteca no contiene un objeto JSON.");
                        if (stored.RootElement.TryGetProperty("menus", out var menus) && menus.ValueKind != JsonValueKind.Array)
                            throw new InvalidDataException("La lista de menús guardados no es válida.");
                        data = stored.RootElement.GetRawText();
                    }
                    libraryLoaded = true;
                    browser.CoreWebView2?.PostWebMessageAsJson("{\"df3Desktop\":\"loaded\",\"state\":" + data + "}");
                    StartupTrace("Biblioteca_lectura_fin_estado_entregado");
                    status.Text = "Dieta Fácil 4.0.3 · lista para usar";
                }
                finally { fileGate.Release(); }
                return;
            }
            if (operation != "save") return;
            if (!root.TryGetProperty("stateJson", out var content) || content.ValueKind != JsonValueKind.String) return;
            var json = content.GetString() ?? "";
            if (json.Length > 50_000_000) throw new InvalidDataException("La biblioteca ha superado el límite de seguridad de 50 MB.");
            using (var validation = JsonDocument.Parse(json))
                if (validation.RootElement.ValueKind != JsonValueKind.Object) throw new InvalidDataException("El estado no es un objeto JSON.");
            if (root.TryGetProperty("requestId", out var id) && id.TryGetInt32(out int parsed)) requestId = parsed;
            confirm = root.TryGetProperty("confirm", out var conf) && conf.ValueKind == JsonValueKind.True;
            if (root.TryGetProperty("message", out var msg) && msg.ValueKind == JsonValueKind.String)
                message = msg.GetString() ?? "";
            await fileGate.WaitAsync();
            try
            {
                if (!libraryLoaded) throw new InvalidOperationException("La biblioteca no se ha leído correctamente. No se sobrescribirá.");
                var folder = Path.GetDirectoryName(saveFile)!;
                Directory.CreateDirectory(folder);
                var temp = Path.Combine(folder, ".biblioteca-" + Guid.NewGuid().ToString("N") + ".tmp");
                try
                {
                    await File.WriteAllTextAsync(temp, json, new UTF8Encoding(false));
                    if (File.Exists(saveFile))
                    {
                        var backup = Path.Combine(folder, "biblioteca.anterior.json");
                        File.Replace(temp, saveFile, backup, true);
                    }
                    else File.Move(temp, saveFile);
                }
                finally { if (File.Exists(temp)) File.Delete(temp); }
            }
            finally { fileGate.Release(); }
            if (confirm) browser.CoreWebView2?.PostWebMessageAsJson(JsonSerializer.Serialize(
                new { df3Desktop = "saved", requestId, success = true, confirm, message }));
        }
        catch (Exception ex)
        {
            try
            {
                if (operation == "load")
                {
                    libraryLoaded = false;
                    StartupTrace("Biblioteca_lectura_ERROR_" + ex.GetType().Name);
                    status.Text = "Biblioteca no disponible · reintenta la lectura";
                    browser.CoreWebView2?.PostWebMessageAsJson("{\"df3Desktop\":\"loadFailed\"}");
                }
                else browser.CoreWebView2?.PostWebMessageAsJson(JsonSerializer.Serialize(
                    new { df3Desktop = confirm ? "saved" : "error", requestId, success = false, confirm,
                          error = "No se han podido escribir los datos. " + ex.Message }));
            }
            catch { /* La ventana puede haberse cerrado al guardar. */ }
        }
    }

    private async Task ExportMenusAsync()
    {
        if (browser.CoreWebView2 == null || !libraryLoaded)
        {
            MessageBox.Show(this, "La biblioteca todavía no está disponible. Si no se abre, conserva una copia de los archivos desde Archivo > Abrir carpeta de menús guardados.", "Dieta Fácil");
            return;
        }
        // Acceso al mecanismo JSON original de la versión 3.2, sin duplicar
        // la lógica de validación ni los formatos de guardado de la aplicación.
        try
        {
            await browser.ExecuteScriptAsync("document.dispatchEvent(new KeyboardEvent('keydown', {key:'b', ctrlKey:true, altKey:true, bubbles:true}));");
            status.Text = "Exportación solicitada; comprueba la carpeta Descargas.";
        }
        catch (Exception ex)
        {
            MessageBox.Show(this, "No se pudo solicitar la copia: " + ex.Message,
                "Dieta Fácil", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }
}
