"use client"

import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Users, Package, DollarSign, TrendingUp, Download } from "lucide-react"
import { mockItems } from "@/lib/types"
import { mockUsers, getRoleDisplayName } from "@/lib/auth"

interface AdminReportsProps {
  onBack: () => void
}

export function AdminReports({ onBack }: AdminReportsProps) {
  const stats = useMemo(() => {
    const totalUsers = mockUsers.length
    const totalItems = mockItems.length
    const totalValue = mockItems.reduce((sum, item) => sum + item.valorTotal, 0)
    const totalQuantity = mockItems.reduce((sum, item) => sum + item.quantidade, 0)

    const usersByRole = mockUsers.reduce(
      (acc, user) => {
        acc[user.role] = (acc[user.role] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const itemsBySegment = mockItems.reduce(
      (acc, item) => {
        if (!acc[item.segmento]) {
          acc[item.segmento] = {
            count: 0,
            totalValue: 0,
            totalQuantity: 0,
          }
        }
        acc[item.segmento].count += 1
        acc[item.segmento].totalValue += item.valorTotal
        acc[item.segmento].totalQuantity += item.quantidade
        return acc
      },
      {} as Record<string, { count: number; totalValue: number; totalQuantity: number }>,
    )

    const itemsByUser = mockItems.reduce(
      (acc, item) => {
        const user = mockUsers.find((u) => u.id === item.criadoPor)
        if (user) {
          if (!acc[user.name]) {
            acc[user.name] = {
              count: 0,
              totalValue: 0,
              role: user.role,
            }
          }
          acc[user.name].count += 1
          acc[user.name].totalValue += item.valorTotal
        }
        return acc
      },
      {} as Record<string, { count: number; totalValue: number; role: string }>,
    )

    return {
      totalUsers,
      totalItems,
      totalValue,
      totalQuantity,
      usersByRole,
      itemsBySegment,
      itemsByUser,
    }
  }, [])

  const handleExportReport = () => {
    // In a real app, this would generate and download a report
    console.log("Export report")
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
                <h1 className="text-2xl font-bold">Relatórios e Estatísticas</h1>
                <p className="text-sm text-muted-foreground">Visão geral completa do sistema</p>
              </div>
            </div>
            <Button onClick={handleExportReport}>
              <Download className="mr-2 h-4 w-4" />
              Exportar Relatório
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* General Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">Usuários cadastrados</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Itens</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalItems}</div>
              <p className="text-xs text-muted-foreground">Itens cadastrados</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalValue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </div>
              <p className="text-xs text-muted-foreground">Valor total dos itens</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Quantidade Total</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalQuantity}</div>
              <p className="text-xs text-muted-foreground">Unidades cadastradas</p>
            </CardContent>
          </Card>
        </div>

        {/* Users by Role */}
        <Card>
          <CardHeader>
            <CardTitle>Usuários por Perfil</CardTitle>
            <CardDescription>Distribuição de usuários por tipo de perfil</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(stats.usersByRole).map(([role, count]) => (
                <div key={role} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Badge variant={role === "ADM" ? "destructive" : role === "AN" ? "default" : "secondary"}>
                      {role}
                    </Badge>
                    <p className="text-sm text-muted-foreground mt-1">{getRoleDisplayName(role as any)}</p>
                  </div>
                  <div className="text-2xl font-bold">{count}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Items by Segment */}
        <Card>
          <CardHeader>
            <CardTitle>Itens por Segmento</CardTitle>
            <CardDescription>Distribuição de itens e valores por segmento</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Segmento</TableHead>
                  <TableHead>Quantidade de Itens</TableHead>
                  <TableHead>Unidades</TableHead>
                  <TableHead>Valor Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(stats.itemsBySegment).map(([segment, data]) => (
                  <TableRow key={segment}>
                    <TableCell>
                      <Badge variant="secondary">{segment}</Badge>
                    </TableCell>
                    <TableCell>{data.count}</TableCell>
                    <TableCell>{data.totalQuantity}</TableCell>
                    <TableCell className="font-semibold">
                      {data.totalValue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Items by User */}
        <Card>
          <CardHeader>
            <CardTitle>Produtividade por Usuário</CardTitle>
            <CardDescription>Itens cadastrados por cada usuário</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Perfil</TableHead>
                  <TableHead>Itens Cadastrados</TableHead>
                  <TableHead>Valor Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(stats.itemsByUser).map(([userName, data]) => (
                  <TableRow key={userName}>
                    <TableCell className="font-medium">{userName}</TableCell>
                    <TableCell>
                      <Badge
                        variant={data.role === "ADM" ? "destructive" : data.role === "AN" ? "default" : "secondary"}
                      >
                        {data.role}
                      </Badge>
                    </TableCell>
                    <TableCell>{data.count}</TableCell>
                    <TableCell className="font-semibold">
                      {data.totalValue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
