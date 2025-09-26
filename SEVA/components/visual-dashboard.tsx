"use client"

import { useState, useMemo } from "react"
import { useItems } from "@/contexts/items-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Search, Package, TrendingUp, DollarSign, Calendar } from "lucide-react"
import { SegmentSearch } from "@/components/segment-search"
import type { Item } from "@/lib/types"

interface VisualDashboardProps {
  onBack: () => void
}

export function VisualDashboard({ onBack }: VisualDashboardProps) {
  const { getAllItems } = useItems()
  const [selectedSegment, setSelectedSegment] = useState("")
  const [searchTerm, setSearchTerm] = useState("")

  const allItems = getAllItems()

  // Filter items based on segment and search term
  const filteredItems = useMemo(() => {
    let items = allItems

    if (selectedSegment) {
      items = items.filter((item) => item.segmento === selectedSegment)
    }

    if (searchTerm) {
      items = items.filter(
        (item) =>
          item.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.marcaModelo.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.numero?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    return items
  }, [allItems, selectedSegment, searchTerm])

  // Calculate statistics
  const stats = useMemo(() => {
    const totalItems = filteredItems.length
    const totalValue = filteredItems.reduce((sum, item) => sum + item.valorTotal, 0)
    const totalQuantity = filteredItems.reduce((sum, item) => sum + item.quantidade, 0)
    const segmentCount = new Set(filteredItems.map((item) => item.segmento)).size

    return {
      totalItems,
      totalValue,
      totalQuantity,
      segmentCount,
    }
  }, [filteredItems])

  // Group items by segment for summary
  const itemsBySegment = useMemo(() => {
    const grouped = filteredItems.reduce(
      (acc, item) => {
        if (!acc[item.segmento]) {
          acc[item.segmento] = {
            items: [],
            totalValue: 0,
            totalQuantity: 0,
          }
        }
        acc[item.segmento].items.push(item)
        acc[item.segmento].totalValue += item.valorTotal
        acc[item.segmento].totalQuantity += item.quantidade
        return acc
      },
      {} as Record<string, { items: Item[]; totalValue: number; totalQuantity: number }>,
    )

    return Object.entries(grouped).map(([segment, data]) => ({
      segment,
      ...data,
    }))
  }, [filteredItems])

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Painel Visual</h1>
              <p className="text-sm text-muted-foreground">
                Visualize todos os itens cadastrados no sistema por segmento
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Filtros de Busca</CardTitle>
            <CardDescription>Use o campo de segmento ou busca geral para encontrar itens específicos</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SegmentSearch
                selectedSegment={selectedSegment}
                onSegmentChange={setSelectedSegment}
                placeholder="Selecione um segmento"
              />
              <div className="space-y-2">
                <Label htmlFor="search">Busca Geral</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Buscar por descrição, marca/modelo ou número..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Itens</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredItems.length}</div>
              <p className="text-xs text-muted-foreground">
                {selectedSegment ? `no segmento ${selectedSegment}` : "em todos os segmentos"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {filteredItems
                  .reduce((sum, item) => sum + item.valorTotal, 0)
                  .toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </div>
              <p className="text-xs text-muted-foreground">Soma de todos os valores</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Quantidade Total</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredItems.reduce((sum, item) => sum + item.quantidade, 0)}</div>
              <p className="text-xs text-muted-foreground">Unidades cadastradas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Segmentos</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{new Set(filteredItems.map((item) => item.segmento)).size}</div>
              <p className="text-xs text-muted-foreground">Segmentos com itens</p>
            </CardContent>
          </Card>
        </div>

        {/* Summary by Segment */}
        {!selectedSegment && itemsBySegment.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Resumo por Segmento</CardTitle>
              <CardDescription>Visão geral dos itens agrupados por segmento</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {itemsBySegment.map(({ segment, items, totalValue, totalQuantity }) => (
                  <Card key={segment} className="border-l-4 border-l-primary">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">{segment}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Itens:</span>
                        <span className="font-semibold">{items.length}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Quantidade:</span>
                        <span className="font-semibold">{totalQuantity}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Valor Total:</span>
                        <span className="font-semibold">
                          {totalValue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full mt-3 bg-transparent"
                        onClick={() => setSelectedSegment(segment)}
                      >
                        Ver Detalhes
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Items Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{selectedSegment ? `Itens do Segmento: ${selectedSegment}` : "Todos os Itens"}</CardTitle>
                <CardDescription>
                  {filteredItems.length} {filteredItems.length === 1 ? "item encontrado" : "itens encontrados"}
                </CardDescription>
              </div>
              {selectedSegment && (
                <Button variant="outline" onClick={() => setSelectedSegment("")}>
                  Ver Todos os Segmentos
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {filteredItems.length === 0 ? (
              <div className="text-center py-12">
                <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-2">
                  {searchTerm || selectedSegment
                    ? "Nenhum item encontrado com os filtros aplicados."
                    : "Nenhum item cadastrado no sistema."}
                </p>
                {(searchTerm || selectedSegment) && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchTerm("")
                      setSelectedSegment("")
                    }}
                  >
                    Limpar Filtros
                  </Button>
                )}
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
