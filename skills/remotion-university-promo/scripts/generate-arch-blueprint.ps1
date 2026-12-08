param(
  [Parameter(Mandatory = $true)]
  [string]$InputDir,
  [string[]]$Files = @(),
  [string]$HexColor = "#0081CC"
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

# Parse target brand hex color into RGB for pixel-exact architectural line-art ink
$cleanHex = $HexColor.TrimStart('#')
$inkR = [Convert]::ToInt32($cleanHex.Substring(0, 2), 16)
$inkG = [Convert]::ToInt32($cleanHex.Substring(2, 2), 16)
$inkB = [Convert]::ToInt32($cleanHex.Substring(4, 2), 16)

$csharp = @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class ArchBlueprint {
  public static void MakeBlueprint(string srcPath, string dstPath, float inkR, float inkG, float inkB) {
    using (var src = new Bitmap(srcPath)) {
      int w = src.Width, h = src.Height;
      var srcData = src.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
      byte[] buf = new byte[w * h * 4];
      Marshal.Copy(srcData.Scan0, buf, 0, buf.Length);
      src.UnlockBits(srcData);

      float[] lum = new float[w * h];
      for (int i = 0; i < w * h; i++) {
        lum[i] = 0.299f * buf[i * 4 + 2] + 0.587f * buf[i * 4 + 1] + 0.114f * buf[i * 4];
      }
      float[] smooth = new float[w * h];
      for (int y = 1; y < h - 1; y++) {
        int row = y * w;
        for (int x = 1; x < w - 1; x++) {
          int idx = row + x;
          smooth[idx] = (
            lum[idx - w - 1] + 2f * lum[idx - w] + lum[idx - w + 1] +
            2f * lum[idx - 1] + 4f * lum[idx] + 2f * lum[idx + 1] +
            lum[idx + w - 1] + 2f * lum[idx + w] + lum[idx + w + 1]
          ) / 16f;
        }
      }

      byte[] outBuf = new byte[w * h * 4];
      for (int y = 0; y < h; y++) {
        int row = y * w;
        bool hGrid = (y % 48 == 0);
        bool hMajor = (y % 192 == 0);
        for (int x = 0; x < w; x++) {
          int idx = row + x;
          float mag = 0f;
          if (x > 1 && x < w - 2 && y > 1 && y < h - 2) {
            float gx = -smooth[idx - w - 1] + smooth[idx - w + 1]
                       - 2f * smooth[idx - 1] + 2f * smooth[idx + 1]
                       - smooth[idx + w - 1] + smooth[idx + w + 1];
            float gy = -smooth[idx - w - 1] - 2f * smooth[idx - w] - smooth[idx - w + 1]
                       + smooth[idx + w - 1] + 2f * smooth[idx + w] + smooth[idx + w + 1];
            mag = (float)Math.Sqrt(gx * gx + gy * gy);
          }

          float ink = Math.Max(0f, Math.Min(1f, (mag - 22f) / 115f));
          ink = (float)Math.Pow(ink, 0.78);
          float shadowWash = Math.Max(0f, Math.Min(1f, (155f - smooth[idx]) / 155f)) * 0.14f;

          float rr = 242f, gg = 249f, bb = 255f;
          bool vGrid = (x % 48 == 0);
          bool vMajor = (x % 192 == 0);
          if (hMajor || vMajor) { rr -= 22f; gg -= 10f; bb -= 2f; }
          else if (hGrid || vGrid) { rr -= 11f; gg -= 5f; bb -= 1f; }

          rr = rr * (1f - shadowWash) + (inkR * 0.35f + 165f) * shadowWash;
          gg = gg * (1f - shadowWash) + (inkG * 0.35f + 175f) * shadowWash;
          bb = bb * (1f - shadowWash) + (inkB * 0.35f + 185f) * shadowWash;

          float deepScale = ink > 0.65f ? 0.78f : 1.0f;
          rr = rr * (1f - ink) + (inkR * deepScale) * ink;
          gg = gg * (1f - ink) + (inkG * deepScale) * ink;
          bb = bb * (1f - ink) + (inkB * deepScale) * ink;

          outBuf[idx * 4 + 0] = (byte)Math.Max(0, Math.Min(255, (int)bb));
          outBuf[idx * 4 + 1] = (byte)Math.Max(0, Math.Min(255, (int)gg));
          outBuf[idx * 4 + 2] = (byte)Math.Max(0, Math.Min(255, (int)rr));
          outBuf[idx * 4 + 3] = 255;
        }
      }

      using (var dst = new Bitmap(w, h, PixelFormat.Format32bppArgb)) {
        var dstData = dst.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
        Marshal.Copy(outBuf, 0, dstData.Scan0, outBuf.Length);
        dst.UnlockBits(dstData);
        var codec = Array.Find(ImageCodecInfo.GetImageEncoders(), c => c.MimeType == "image/jpeg");
        var ep = new EncoderParameters(1);
        ep.Param[0] = new EncoderParameter(Encoder.Quality, 94L);
        dst.Save(dstPath, codec, ep);
      }
    }
  }
}
"@

Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing

if ($Files.Count -eq 0) {
  $Files = (Get-ChildItem -Path $InputDir -Filter "*.jpg" | Where-Object { -not $_.Name.StartsWith("bp_") }).Name
}

foreach ($name in $Files) {
  $src = Join-Path $InputDir $name
  $dst = Join-Path $InputDir ("bp_" + $name)
  [ArchBlueprint]::MakeBlueprint($src, $dst, $inkR, $inkG, $inkB)
  Write-Host "Generated pixel-exact architectural blueprint ($HexColor): $dst"
}
