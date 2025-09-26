"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Save } from "lucide-react"
import { getRoleDisplayName } from "@/lib/auth"
import type { User, UserRole } from "@/lib/auth"

interface UserFormProps {
  user?: User
  onSave: (user: Omit<User, "id">) => void
  onCancel: () => void
}

export function UserForm({ user, onSave, onCancel }: UserFormProps) {
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    role: user?.role || ("AC" as UserRole),
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = "Nome é obrigatório"
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email é obrigatório"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email inválido"
    }
    if (!formData.role) {
      newErrors.role = "Perfil é obrigatório"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    onSave(formData)
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={onCancel}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{user ? "Editar Usuário" : "Cadastrar Novo Usuário"}</h1>
              <p className="text-sm text-muted-foreground">Preencha os dados do usuário</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Informações do Usuário</CardTitle>
            <CardDescription>Todos os campos são obrigatórios</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Digite o nome completo"
                />
                {errors.name && (
                  <Alert variant="destructive">
                    <AlertDescription>{errors.name}</AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="usuario@empresa.com"
                />
                {errors.email && (
                  <Alert variant="destructive">
                    <AlertDescription>{errors.email}</AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Perfil de Usuário *</Label>
                <Select value={formData.role} onValueChange={(value: UserRole) => handleInputChange("role", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o perfil" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AC">AC - {getRoleDisplayName("AC")}</SelectItem>
                    <SelectItem value="AN">AN - {getRoleDisplayName("AN")}</SelectItem>
                    <SelectItem value="ADM">ADM - {getRoleDisplayName("ADM")}</SelectItem>
                  </SelectContent>
                </Select>
                {errors.role && (
                  <Alert variant="destructive">
                    <AlertDescription>{errors.role}</AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="bg-muted/50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Permissões do Perfil:</h4>
                <div className="text-sm space-y-1">
                  {formData.role === "AC" && (
                    <>
                      <p>• Cadastrar e editar itens/produtos</p>
                      <p>• Importar planilhas Excel</p>
                      <p>• Visualizar apenas seus próprios itens</p>
                    </>
                  )}
                  {formData.role === "AN" && (
                    <>
                      <p>• Visualizar todos os itens do sistema</p>
                      <p>• Filtrar itens por segmento</p>
                      <p>• Acessar painel visual e relatórios</p>
                    </>
                  )}
                  {formData.role === "ADM" && (
                    <>
                      <p>• Gerenciar usuários do sistema</p>
                      <p>• Todas as permissões dos demais perfis</p>
                      <p>• Acesso completo ao sistema</p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-6">
                <Button type="button" variant="outline" onClick={onCancel}>
                  Cancelar
                </Button>
                <Button type="submit">
                  <Save className="mr-2 h-4 w-4" />
                  {user ? "Atualizar Usuário" : "Cadastrar Usuário"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
