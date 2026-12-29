namespace DietaFacil.Windows;

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        // Ajuste limitado al proceso: evita el fondo blanco previo a inicializar WebView2.
        Environment.SetEnvironmentVariable("WEBVIEW2_DEFAULT_BACKGROUND_COLOR", "FFF5F1E9", EnvironmentVariableTarget.Process);
        ApplicationConfiguration.Initialize();
        Application.Run(new MainWindow());
    }
}
