"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Save } from "lucide-react"
import { mockSegmentos } from "@/lib/types"
import type { Item } from "@/lib/types"

interface ItemFormProps {
  item?: Item
  onSave: (item: Omit<Item, "id" | "criadoEm" | "atualizadoEm">) => void
  onCancel: () => void
}

export function ItemForm({ item, onSave, onCancel }: ItemFormProps) {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    numero: item?.numero || "",
    descricao: item?.descricao || "",
    marcaModelo: item?.marcaModelo || "",
    quantidade: item?.quantidade || 1,
    valorUnitario: item?.valorUnitario || 0,
    vigencia: item?.vigencia || "",
    segmento: item?.segmento || "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (formData.quantidade < 0) {
      newErrors.quantidade = "Quantidade não pode ser negativa"
    }
    if (formData.valorUnitario < 0) {
      newErrors.valorUnitario = "Valor unitário não pode ser negativo"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm() || !user) return

    const valorTotal = formData.quantidade * formData.valorUnitario

    onSave({
      ...formData,
      valorTotal,
      criadoPor: user.id,
    })
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  const valorTotal = formData.quantidade * formData.valorUnitario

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
              <h1 className="text-2xl font-bold">{item ? "Editar Item" : "Cadastrar Novo Item"}</h1>
              <p className="text-sm text-muted-foreground">Preencha os campos obrigatórios para cadastrar o item</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle>Informações do Item</CardTitle>
            <CardDescription>Preencha os campos desejados. Todos os campos são opcionais.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="numero">Número do Item (Opcional)</Label>
                  <Input
                    id="numero"
                    value={formData.numero}
                    onChange={(e) => handleInputChange("numero", e.target.value)}
                    placeholder="Deixe vazio para gerar automaticamente"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="segmento">Segmento</Label>
                  <Select value={formData.segmento} onValueChange={(value) => handleInputChange("segmento", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o segmento" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockSegmentos
                        .filter((s) => s.ativo)
                        .map((segmento) => (
                          <SelectItem key={segmento.id} value={segmento.nome}>
                            {segmento.nome}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="descricao">Descrição</Label>
                <Textarea
                  id="descricao"
                  value={formData.descricao}
                  onChange={(e) => handleInputChange("descricao", e.target.value)}
                  placeholder="Descreva o item detalhadamente"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="marcaModelo">Marca/Modelo</Label>
                <Input
                  id="marcaModelo"
                  value={formData.marcaModelo}
                  onChange={(e) => handleInputChange("marcaModelo", e.target.value)}
                  placeholder="Ex: Dell/Inspiron 15 3000"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="quantidade">Quantidade</Label>
                  <Input
                    id="quantidade"
                    type="number"
                    min="0"
                    value={formData.quantidade}
                    onChange={(e) => handleInputChange("quantidade", Number.parseInt(e.target.value) || 0)}
                  />
                  {errors.quantidade && (
                    <Alert variant="destructive">
                      <AlertDescription>{errors.quantidade}</AlertDescription>
                    </Alert>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="valorUnitario">Valor Unitário (R$)</Label>
                  <Input
                    id="valorUnitario"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.valorUnitario}
                    onChange={(e) => handleInputChange("valorUnitario", Number.parseFloat(e.target.value) || 0)}
                  />
                  {errors.valorUnitario && (
                    <Alert variant="destructive">
                      <AlertDescription>{errors.valorUnitario}</AlertDescription>
                    </Alert>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Valor Total (R$)</Label>
                  <div className="p-3 bg-muted rounded-md text-lg font-semibold">
                    {valorTotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="vigencia">Vigência</Label>
                <Input
                  id="vigencia"
                  type="date"
                  value={formData.vigencia}
                  onChange={(e) => handleInputChange("vigencia", e.target.value)}
                />
              </div>

              <div className="flex justify-end space-x-4 pt-6">
                <Button type="button" variant="outline" onClick={onCancel}>
                  Cancelar
                </Button>
                <Button type="submit">
                  <Save className="mr-2 h-4 w-4" />
                  {item ? "Atualizar Item" : "Cadastrar Item"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
