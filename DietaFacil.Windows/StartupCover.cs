using System.Drawing.Drawing2D;

namespace DietaFacil.Windows;

// Decoración local de inicio. No interviene en la coordinación de WebView2.
internal sealed class StartupCover : Panel
{
    private readonly Image? backdrop;
    public StartupCover()
    {
        DoubleBuffered = true;
        ResizeRedraw = true;
        BackColor = Color.FromArgb(245, 241, 233);
        AccessibleRole = AccessibleRole.StaticText;
        AccessibleName = "Dieta Fácil. Iniciando la aplicación";
        try { backdrop = Image.FromFile(Path.Combine(AppContext.BaseDirectory, "Content", "assets", "fondo_transicion_402.jpg")); }
        catch { /* Fondo crema si falta la decoración. */ }
    }
    protected override void OnTextChanged(EventArgs e) { base.OnTextChanged(e); AccessibleName = "Dieta Fácil. " + Text; Invalidate(); }
    protected override void OnPaint(PaintEventArgs e)
    {
        base.OnPaint(e);
        var g = e.Graphics;
        g.SmoothingMode = SmoothingMode.AntiAlias;
        g.InterpolationMode = InterpolationMode.HighQualityBicubic;
        g.TextRenderingHint = System.Drawing.Text.TextRenderingHint.AntiAliasGridFit;
        float w = ClientSize.Width, h = ClientSize.Height;
        if (w < 20 || h < 20) return;
        if (backdrop != null)
        {
            float scale = Math.Max(w / backdrop.Width, h / backdrop.Height);
            float iw = backdrop.Width * scale, ih = backdrop.Height * scale;
            g.DrawImage(backdrop, (w-iw)/2, (h-ih)/2, iw, ih);
        }
        float cardW = Math.Min(500f * DeviceDpi / 96f, w * (w < 850 ? .86f : .45f));
        float cardH = Math.Min(285f * DeviceDpi / 96f, h * .82f);
        float x = w < 850 ? (w-cardW)/2 : w*.075f, y = (h-cardH)/2;
        var rect = new RectangleF(x,y,cardW,cardH);
        float radius = Math.Min(24f, Math.Min(cardW,cardH)/4);
        using var path = new GraphicsPath();
        float dia=radius*2;
        path.AddArc(rect.X,rect.Y,dia,dia,180,90); path.AddArc(rect.Right-dia,rect.Y,dia,dia,270,90);
        path.AddArc(rect.Right-dia,rect.Bottom-dia,dia,dia,0,90); path.AddArc(rect.X,rect.Bottom-dia,dia,dia,90,90); path.CloseFigure();
        using var paper = new SolidBrush(Color.FromArgb(252,250,242));
        using var green = new SolidBrush(Color.FromArgb(23,75,52));
        using var muted = new SolidBrush(Color.FromArgb(72,99,84));
        using var gold = new SolidBrush(Color.FromArgb(187,151,78));
        using var track = new SolidBrush(Color.FromArgb(231,231,217));
        using var border = new Pen(Color.FromArgb(213,189,133));
        g.FillPath(paper,path); g.DrawPath(border,path);
        float pad=cardW*.085f, left=x+pad, inner=cardW-pad*2;
        using var brandFont=new Font("Segoe UI",Math.Max(9,cardH*.048f),FontStyle.Bold,GraphicsUnit.Pixel);
        using var titleFont=new Font("Georgia",Math.Max(12,Math.Min(cardH*.139f,cardW*.082f)),FontStyle.Bold,GraphicsUnit.Pixel);
        using var subFont=new Font("Segoe UI",Math.Max(10,cardH*.062f),FontStyle.Regular,GraphicsUnit.Pixel);
        g.DrawString("DIETA FÁCIL",brandFont,green,new RectangleF(left,y+cardH*.14f,inner,cardH*.12f));
        g.FillRectangle(gold,left,y+cardH*.28f,inner*.16f,2);
        bool failed=Text.StartsWith("No se pudo",StringComparison.Ordinal);
        g.DrawString(failed ? "No se pudo iniciar" : "Bienvenido a Dieta Fácil",titleFont,green,new RectangleF(left,y+cardH*.33f,inner,cardH*.34f));
        g.DrawString(failed ? "Consulta el mensaje de error." : "Iniciando la aplicación…",subFont,muted,new RectangleF(left,y+cardH*.70f,inner,cardH*.13f));
        if (!failed) { g.FillRectangle(track,left,y+cardH*.87f,inner,4); g.FillRectangle(gold,left,y+cardH*.87f,inner*.36f,4); }
    }
    protected override void Dispose(bool disposing) { if (disposing) backdrop?.Dispose(); base.Dispose(disposing); }
}
