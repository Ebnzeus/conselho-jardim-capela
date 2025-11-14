import { Request, Response } from "express";

/**
 * Proxy endpoint para servir imagens do storage através do domínio do site
 * Evita avisos de "site perigoso" do Chrome ao acessar URLs externas
 */
export async function imageProxyHandler(req: Request, res: Response) {
  try {
    const { url } = req.query;

    if (!url || typeof url !== "string") {
      return res.status(400).json({ error: "URL parameter is required" });
    }

    // Validar que a URL é do storage do Manus (forge.manus.ai ou files.manuscdn.com)
    const isManusStorage = url.includes("forge.manus.ai") || url.includes("files.manuscdn.com");
    if (!isManusStorage) {
      return res.status(403).json({ error: "Invalid URL domain" });
    }

    // Fazer fetch da imagem
    const response = await fetch(url);

    if (!response.ok) {
      return res.status(response.status).json({ error: "Failed to fetch image" });
    }

    // Obter tipo de conteúdo
    const contentType = response.headers.get("content-type") || "image/jpeg";

    // Configurar headers de cache
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");

    // Enviar imagem
    const buffer = await response.arrayBuffer();
    res.send(Buffer.from(buffer));
  } catch (error) {
    console.error("[Image Proxy] Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
