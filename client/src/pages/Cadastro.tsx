import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Shield, CheckCircle } from "lucide-react";

export default function Cadastro() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    cpf: "",
    consentLgpd: false,
  });

  const [showSuccess, setShowSuccess] = useState(false);

  const createResident = trpc.residents.create.useMutation({
    onSuccess: () => {
      setShowSuccess(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        address: "",
        cpf: "",
        consentLgpd: false,
      });
      toast.success("Cadastro realizado com sucesso!");
    },
    onError: (error: any) => {
      toast.error("Erro ao realizar cadastro", {
        description: error.message,
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.consentLgpd) {
      toast.error("É necessário aceitar os termos da LGPD");
      return;
    }

    createResident.mutate(formData);
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen py-12">
        <div className="container">
          <div className="max-w-2xl mx-auto">
            <Card className="text-center">
              <CardHeader>
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-10 w-10 text-green-600" />
                  </div>
                </div>
                <CardTitle className="text-2xl">Cadastro Realizado com Sucesso!</CardTitle>
                <CardDescription>
                  Obrigado por se cadastrar. Você receberá nossas atualizações em breve.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => setShowSuccess(false)}>
                  Fazer Novo Cadastro
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl font-bold text-foreground mb-4">Cadastro de Moradores</h1>
          <p className="text-lg text-muted-foreground mb-8">
            Cadastre-se para receber informações e participar das ações do Conselho
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Dados Pessoais</CardTitle>
                  <CardDescription>
                    Preencha seus dados para se cadastrar
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nome Completo *</Label>
                      <Input
                        id="name"
                        placeholder="Seu nome completo"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">E-mail *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="seu@email.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Telefone</Label>
                        <Input
                          id="phone"
                          placeholder="(11) 00000-0000"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cpf">CPF</Label>
                        <Input
                          id="cpf"
                          placeholder="000.000.000-00"
                          value={formData.cpf}
                          onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Endereço</Label>
                      <Textarea
                        id="address"
                        placeholder="Rua, número, complemento"
                        rows={3}
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      />
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          id="consent"
                          checked={formData.consentLgpd}
                          onCheckedChange={(checked) =>
                            setFormData({ ...formData, consentLgpd: checked as boolean })
                          }
                        />
                        <div className="space-y-1">
                          <Label
                            htmlFor="consent"
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            Aceito os termos da LGPD *
                          </Label>
                          <p className="text-sm text-muted-foreground">
                            Concordo com a coleta e tratamento dos meus dados pessoais conforme a 
                            Lei Geral de Proteção de Dados (LGPD). Leia mais ao lado.
                          </p>
                        </div>
                      </div>
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={createResident.isPending}
                    >
                      {createResident.isPending ? "Cadastrando..." : "Realizar Cadastro"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* LGPD Info */}
            <div>
              <Card className="sticky top-20">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-2">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg">Proteção de Dados</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    Seus dados pessoais são protegidos pela Lei Geral de Proteção de Dados (LGPD).
                  </p>
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">Coletamos:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs">
                      <li>Nome e dados de contato</li>
                      <li>Endereço residencial</li>
                      <li>CPF (opcional)</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <p className="font-medium text-foreground">Finalidade:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs">
                      <li>Comunicação de ações do Conselho</li>
                      <li>Organização de eventos</li>
                      <li>Participação em decisões comunitárias</li>
                    </ul>
                  </div>
                  <p className="text-xs">
                    Você pode solicitar a exclusão dos seus dados a qualquer momento entrando em 
                    contato conosco.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
