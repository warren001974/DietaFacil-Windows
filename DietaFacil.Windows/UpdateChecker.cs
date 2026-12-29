using System.Diagnostics;
using System.Text.Json;

namespace DietaFacil.Windows;

/// <summary>
/// Consulta VOLUNTARIA de un manifiesto HTTPS. No manda dietas ni datos personales
/// y no descarga ni ejecuta actualizaciones de forma automática.
/// </summary>
internal static class UpdateChecker
{
    public static async Task CheckAsync(Form owner, string currentVersion)
    {
        var configPath = Path.Combine(AppContext.BaseDirectory, "actualizaciones.json");
        string? endpoint;
        try
        {
            using var config = JsonDocument.Parse(await File.ReadAllTextAsync(configPath));
            endpoint = config.RootElement.TryGetProperty("manifest_url", out var url)
                && url.ValueKind == JsonValueKind.String ? url.GetString()?.Trim() : null;
        }
        catch (FileNotFoundException)
        {
            endpoint = null;
        }
        catch (Exception ex)
        {
            MessageBox.Show(owner, "La configuración de actualizaciones no es válida: " + ex.Message,
                "Dieta Fácil", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }

        if (string.IsNullOrWhiteSpace(endpoint))
        {
            MessageBox.Show(owner,
                "La comprobación de actualizaciones está preparada, pero todavía no hay " +
                "un servidor oficial configurado.\n\n" +
                "Dieta Fácil seguirá funcionando sin Internet. No se ha realizado ninguna conexión.",
                "Actualizaciones · Dieta Fácil", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }

        if (!Uri.TryCreate(endpoint, UriKind.Absolute, out var manifestUri) ||
            manifestUri.Scheme != Uri.UriSchemeHttps ||
            !string.IsNullOrEmpty(manifestUri.UserInfo))
        {
            MessageBox.Show(owner, "La dirección del manifiesto debe ser HTTPS y no incluir credenciales.",
                "Dieta Fácil", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            return;
        }

        try
        {
            using var client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false })
            {
                Timeout = TimeSpan.FromSeconds(10),
                MaxResponseContentBufferSize = 64 * 1024
            };
            using var response = await client.GetAsync(manifestUri);
            response.EnsureSuccessStatusCode();
            using var data = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
            var root = data.RootElement;
            var newVersion = GetText(root, "version");
            var downloadLink = GetText(root, "url");
            var notes = GetText(root, "notas");
            if (!Version.TryParse(newVersion, out var remoteVersion) ||
                !Version.TryParse(currentVersion, out var localVersion))
                throw new InvalidDataException("La versión del manifiesto es inválida.");

            if (remoteVersion <= localVersion)
            {
                MessageBox.Show(owner, "Tienes Dieta Fácil " + currentVersion +
                    ". No hay una versión más reciente publicada en el manifiesto configurado.",
                    "Actualizaciones · Dieta Fácil", MessageBoxButtons.OK, MessageBoxIcon.Information);
                return;
            }
            // Enlace del mismo dominio HTTPS que el manifiesto; nunca se ejecuta en silencio.
            if (!Uri.TryCreate(downloadLink, UriKind.Absolute, out var downloadUri) ||
                downloadUri.Scheme != Uri.UriSchemeHttps ||
                !downloadUri.Host.Equals(manifestUri.Host, StringComparison.OrdinalIgnoreCase) ||
                !string.IsNullOrEmpty(downloadUri.UserInfo))
                throw new InvalidDataException("El enlace de descarga no pertenece al servidor de actualizaciones.");

            var message = "Nueva versión disponible: " + newVersion + "\n" +
                "Versión instalada: " + currentVersion + "\n\n" +
                (notes.Length > 0 ? notes[..Math.Min(notes.Length, 800)] + "\n\n" : "") +
                "¿Abrir en tu navegador la página de descarga?\n" +
                "No se instalará nada automáticamente.";
            if (MessageBox.Show(owner, message, "Actualizaciones · Dieta Fácil",
                MessageBoxButtons.YesNo, MessageBoxIcon.Question) == DialogResult.Yes)
                Process.Start(new ProcessStartInfo(downloadUri.AbsoluteUri) { UseShellExecute = true });
        }
        catch (Exception ex)
        {
            MessageBox.Show(owner,
                "No se pudieron comprobar las actualizaciones.\n" + ex.Message +
                "\n\nPuedes seguir utilizando Dieta Fácil sin conexión.",
                "Actualizaciones · Dieta Fácil", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }

    private static string GetText(JsonElement element, string property) =>
        element.ValueKind == JsonValueKind.Object &&
        element.TryGetProperty(property, out var value) && value.ValueKind == JsonValueKind.String
            ? value.GetString() ?? "" : "";
}
