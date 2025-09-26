"use client"

import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useItems } from "@/contexts/items-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Plus, Search, Edit, Trash2 } from "lucide-react"
import type { Item } from "@/lib/types"

interface ItemsListProps {
  onBack: () => void
  onNewItem: () => void
  onEditItem: (item: Item) => void
}

export function ItemsList({ onBack, onNewItem, onEditItem }: ItemsListProps) {
  const { user } = useAuth()
  const { getItemsByUser, deleteItem } = useItems()
  const [searchTerm, setSearchTerm] = useState("")

  const items = user ? getItemsByUser(user.id) : []

  const filteredItems = items.filter(
    (item) =>
      item.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.marcaModelo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.segmento.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.numero?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleDeleteItem = (itemId: string) => {
    deleteItem(itemId)
    console.log("[v0] Item deleted:", itemId)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Meus Itens</h1>
                <p className="text-sm text-muted-foreground">Gerencie os itens que você cadastrou</p>
              </div>
            </div>
            <Button onClick={onNewItem}>
              <Plus className="mr-2 h-4 w-4" />
              Novo Item
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Lista de Itens</CardTitle>
                <CardDescription>
                  {filteredItems.length} {filteredItems.length === 1 ? "item encontrado" : "itens encontrados"}
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar itens..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredItems.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">
                  {searchTerm
                    ? "Nenhum item encontrado com os critérios de busca."
                    : "Você ainda não cadastrou nenhum item."}
                </p>
                <Button onClick={onNewItem}>
                  <Plus className="mr-2 h-4 w-4" />
                  Cadastrar Primeiro Item
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nº</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Marca/Modelo</TableHead>
                      <TableHead>Segmento</TableHead>
                      <TableHead>Quantidade</TableHead>
                      <TableHead>Valor Unit.</TableHead>
                      <TableHead>Valor Total</TableHead>
                      <TableHead>Vigência</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-mono">{item.numero || `AUTO-${item.id}`}</TableCell>
                        <TableCell className="max-w-xs">
                          <div className="truncate" title={item.descricao}>
                            {item.descricao}
                          </div>
                        </TableCell>
                        <TableCell>{item.marcaModelo}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{item.segmento}</Badge>
                        </TableCell>
                        <TableCell>{item.quantidade}</TableCell>
                        <TableCell>
                          {item.valorUnitario.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </TableCell>
                        <TableCell className="font-semibold">
                          {item.valorTotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </TableCell>
                        <TableCell>{new Date(item.vigencia).toLocaleDateString("pt-BR")}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="sm" onClick={() => onEditItem(item)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDeleteItem(item.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
