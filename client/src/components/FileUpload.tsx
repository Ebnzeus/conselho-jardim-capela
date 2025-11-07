import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, X, Loader2, Link as LinkIcon, FileText } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface FileUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  acceptPdf?: boolean;
}

export default function FileUpload({ value, onChange, label = "Arquivo", acceptPdf = false }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [useUrl, setUseUrl] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = trpc.media.uploadImage.useMutation({
    onSuccess: (data) => {
      onChange(data.url);
      toast.success("Arquivo enviado com sucesso!");
      setUploading(false);
    },
    onError: (error: any) => {
      toast.error("Erro ao enviar arquivo", { description: error.message });
      setUploading(false);
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de arquivo
    const allowedTypes = acceptPdf 
      ? ["image/", "application/pdf"]
      : ["image/"];
    
    const isAllowed = allowedTypes.some(type => file.type.startsWith(type) || file.type === type);
    
    if (!isAllowed) {
      toast.error(acceptPdf 
        ? "Por favor, selecione apenas imagens ou arquivos PDF"
        : "Por favor, selecione apenas arquivos de imagem"
      );
      return;
    }

    // Validar tamanho (máximo 10MB para PDFs, 5MB para imagens)
    const maxSize = file.type === "application/pdf" ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error(file.type === "application/pdf"
        ? "O PDF deve ter no máximo 10MB"
        : "A imagem deve ter no máximo 5MB"
      );
      return;
    }

    setUploading(true);

    // Converter para base64
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      uploadMutation.mutate({
        filename: file.name,
        data: base64,
        contentType: file.type,
      });
    };
    reader.onerror = () => {
      toast.error("Erro ao ler o arquivo");
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = () => {
    onChange("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const isPdf = value && (value.endsWith('.pdf') || value.includes('application/pdf'));
  const isImage = value && !isPdf;

  const acceptAttribute = acceptPdf ? "image/*,application/pdf" : "image/*";

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      
      <div className="flex gap-2 mb-2">
        <Button
          type="button"
          variant={!useUrl ? "default" : "outline"}
          size="sm"
          onClick={() => setUseUrl(false)}
        >
          <Upload className="h-4 w-4 mr-2" />
          Upload
        </Button>
        <Button
          type="button"
          variant={useUrl ? "default" : "outline"}
          size="sm"
          onClick={() => setUseUrl(true)}
        >
          <LinkIcon className="h-4 w-4 mr-2" />
          URL
        </Button>
      </div>

      {useUrl ? (
        <Input
          type="url"
          placeholder={acceptPdf ? "Cole a URL do arquivo" : "Cole a URL da imagem"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptAttribute}
            onChange={handleFileChange}
            className="hidden"
            disabled={uploading}
          />
          
          {value ? (
            <div className="relative">
              {isImage ? (
                <img
                  src={value}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-md border"
                />
              ) : (
                <div className="w-full h-32 flex items-center justify-center border rounded-md bg-muted">
                  <div className="text-center">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">PDF anexado</p>
                    <a 
                      href={value} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline"
                    >
                      Visualizar documento
                    </a>
                  </div>
                </div>
              )}
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2"
                onClick={handleRemove}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              className="w-full h-32 border-dashed"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <Loader2 className="h-6 w-6 mr-2 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Upload className="h-6 w-6 mr-2" />
                  {acceptPdf 
                    ? "Clique para selecionar uma imagem ou PDF"
                    : "Clique para selecionar uma imagem"
                  }
                </>
              )}
            </Button>
          )}
        </>
      )}
      
      <p className="text-xs text-muted-foreground">
        {useUrl
          ? "Cole o link de um arquivo hospedado online"
          : acceptPdf
            ? "Formatos aceitos: JPG, PNG, GIF, PDF. Tamanho máximo: 10MB (PDF) / 5MB (imagens)"
            : "Formatos aceitos: JPG, PNG, GIF. Tamanho máximo: 5MB"}
      </p>
    </div>
  );
}
