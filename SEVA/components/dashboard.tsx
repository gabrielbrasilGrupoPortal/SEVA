"use client"

import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useItems } from "@/contexts/items-context"
import { getRoleDisplayName } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LogOut, Package, BarChart3, Users, Plus, FileSpreadsheet } from "lucide-react"
import { ItemForm } from "@/components/item-form"
import { ItemsList } from "@/components/items-list"
import { VisualDashboard } from "@/components/visual-dashboard"
import { UserForm } from "@/components/user-form"
import { UsersManagement } from "@/components/users-management"
import { AdminReports } from "@/components/admin-reports"
import { ExcelImport } from "@/components/excel-import"
import type { Item } from "@/lib/types"
import type { User } from "@/lib/auth"

type View =
  | "dashboard"
  | "items"
  | "new-item"
  | "edit-item"
  | "visual-dashboard"
  | "users"
  | "new-user"
  | "edit-user"
  | "reports"
  | "excel-import"

export function Dashboard() {
  const { user, logout } = useAuth()
  const { items, addItem, updateItem } = useItems()
  const [currentView, setCurrentView] = useState<View>("dashboard")
  const [editingItem, setEditingItem] = useState<Item | undefined>()
  const [editingUser, setEditingUser] = useState<User | undefined>()

  if (!user) return null

  const totalItems = items.length
  const totalQuantity = items.reduce((sum, item) => sum + item.quantidade, 0)
  const totalValue = items.reduce((sum, item) => sum + item.valorTotal, 0)
  const userItems = items.filter((item) => item.criadoPor === user.id)
  const userTotalQuantity = userItems.reduce((sum, item) => sum + item.quantidade, 0)
  const userTotalValue = userItems.reduce((sum, item) => sum + item.valorTotal, 0)

  const handleSaveItem = (itemData: Omit<Item, "id" | "criadoEm" | "atualizadoEm">) => {
    if (editingItem) {
      updateItem(editingItem.id, itemData)
      console.log("[v0] Item updated:", itemData)
    } else {
      addItem(itemData)
      console.log("[v0] New item added:", itemData)
    }
    setCurrentView("items")
    setEditingItem(undefined)
  }

  const handleEditItem = (item: Item) => {
    setEditingItem(item)
    setCurrentView("edit-item")
  }

  const handleSaveUser = (userData: Omit<User, "id">) => {
    // In a real app, this would make an API call
    console.log("Save user:", userData)
    setCurrentView("users")
    setEditingUser(undefined)
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
    setCurrentView("edit-user")
  }

  const getMenuItems = () => {
    switch (user.role) {
      case "AC":
        return [
          {
            icon: Plus,
            title: "Cadastrar Item",
            description: "Adicionar novo item/produto",
            onClick: () => setCurrentView("new-item"),
          },
          {
            icon: Package,
            title: "Meus Itens",
            description: "Visualizar e editar itens cadastrados",
            onClick: () => setCurrentView("items"),
          },
          {
            icon: FileSpreadsheet,
            title: "Importar Excel",
            description: "Importação em massa via planilha",
            onClick: () => setCurrentView("excel-import"),
          },
        ]
      case "AN":
        return [
          {
            icon: BarChart3,
            title: "Painel Visual",
            description: "Visualizar todos os itens por segmento",
            onClick: () => setCurrentView("visual-dashboard"),
          },
          {
            icon: Package,
            title: "Buscar Itens",
            description: "Pesquisar itens por segmento",
            onClick: () => setCurrentView("visual-dashboard"),
          },
        ]
      case "ADM":
        return [
          {
            icon: Users,
            title: "Gerenciar Usuários",
            description: "Cadastrar e editar usuários",
            onClick: () => setCurrentView("users"),
          },
          {
            icon: Package,
            title: "Todos os Itens",
            description: "Visualizar todos os itens do sistema",
            onClick: () => setCurrentView("visual-dashboard"),
          },
          {
            icon: BarChart3,
            title: "Relatórios",
            description: "Relatórios e estatísticas",
            onClick: () => setCurrentView("reports"),
          },
          {
            icon: FileSpreadsheet,
            title: "Importar Excel",
            description: "Importação em massa via planilha",
            onClick: () => setCurrentView("excel-import"),
          },
        ]
      default:
        return []
    }
  }

  // Render different views based on current state
  if (currentView === "new-item") {
    return <ItemForm onSave={handleSaveItem} onCancel={() => setCurrentView("dashboard")} />
  }

  if (currentView === "edit-item" && editingItem) {
    return (
      <ItemForm
        item={editingItem}
        onSave={handleSaveItem}
        onCancel={() => {
          setCurrentView("items")
          setEditingItem(undefined)
        }}
      />
    )
  }

  if (currentView === "items") {
    return (
      <ItemsList
        onBack={() => setCurrentView("dashboard")}
        onNewItem={() => setCurrentView("new-item")}
        onEditItem={handleEditItem}
      />
    )
  }

  if (currentView === "visual-dashboard") {
    return <VisualDashboard onBack={() => setCurrentView("dashboard")} />
  }

  if (currentView === "new-user") {
    return <UserForm onSave={handleSaveUser} onCancel={() => setCurrentView("users")} />
  }

  if (currentView === "edit-user" && editingUser) {
    return (
      <UserForm
        user={editingUser}
        onSave={handleSaveUser}
        onCancel={() => {
          setCurrentView("users")
          setEditingUser(undefined)
        }}
      />
    )
  }

  if (currentView === "users") {
    return (
      <UsersManagement
        onBack={() => setCurrentView("dashboard")}
        onNewUser={() => setCurrentView("new-user")}
        onEditUser={handleEditUser}
      />
    )
  }

  if (currentView === "reports") {
    return <AdminReports onBack={() => setCurrentView("dashboard")} />
  }

  if (currentView === "excel-import") {
    return <ExcelImport onBack={() => setCurrentView("dashboard")} />
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Sistema ARP</h1>
            <p className="text-sm text-muted-foreground">
              Bem-vindo, {user.name} - {getRoleDisplayName(user.role)}
            </p>
          </div>
          <Button variant="outline" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            Sair
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-center mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full">
            {user.role === "AC" && (
              <>
                <Card className="text-center">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-primary">{userItems.length}</CardTitle>
                    <CardDescription>Meus Itens Cadastrados</CardDescription>
                  </CardHeader>
                </Card>
                <Card className="text-center">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-green-600">{userTotalQuantity}</CardTitle>
                    <CardDescription>Quantidade Total</CardDescription>
                  </CardHeader>
                </Card>
                <Card className="text-center">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-blue-600">
                      {userTotalValue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </CardTitle>
                    <CardDescription>Valor Total dos Itens</CardDescription>
                  </CardHeader>
                </Card>
              </>
            )}

            {(user.role === "AN" || user.role === "ADM") && (
              <>
                <Card className="text-center">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-primary">{totalItems}</CardTitle>
                    <CardDescription>Total de Itens</CardDescription>
                  </CardHeader>
                </Card>
                <Card className="text-center">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-green-600">{totalQuantity}</CardTitle>
                    <CardDescription>Quantidade Total</CardDescription>
                  </CardHeader>
                </Card>
                <Card className="text-center">
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-blue-600">
                      {totalValue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </CardTitle>
                    <CardDescription>Valor Total Geral</CardDescription>
                  </CardHeader>
                </Card>
              </>
            )}
          </div>
        </div>

        <div className="flex justify-center">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl w-full">
            {getMenuItems().map((item, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={item.onClick}>
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <item.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{item.title}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm">{item.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
