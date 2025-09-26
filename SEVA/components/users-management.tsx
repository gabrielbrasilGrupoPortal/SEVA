"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Plus, Search, Edit, Trash2, Users } from "lucide-react"
import { mockUsers, getRoleDisplayName } from "@/lib/auth"
import type { User } from "@/lib/auth"

interface UsersManagementProps {
  onBack: () => void
  onNewUser: () => void
  onEditUser: (user: User) => void
}

export function UsersManagement({ onBack, onNewUser, onEditUser }: UsersManagementProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [users] = useState<User[]>(mockUsers)

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getRoleDisplayName(user.role).toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleDeleteUser = (userId: string) => {
    // In a real app, this would make an API call
    console.log("Delete user:", userId)
  }

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "ADM":
        return "destructive"
      case "AN":
        return "default"
      case "AC":
        return "secondary"
      default:
        return "outline"
    }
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
                <h1 className="text-2xl font-bold">Gerenciar Usuários</h1>
                <p className="text-sm text-muted-foreground">Cadastre e gerencie usuários do sistema</p>
              </div>
            </div>
            <Button onClick={onNewUser}>
              <Plus className="mr-2 h-4 w-4" />
              Novo Usuário
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Lista de Usuários</CardTitle>
                <CardDescription>
                  {filteredUsers.length} {filteredUsers.length === 1 ? "usuário encontrado" : "usuários encontrados"}
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar usuários..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredUsers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">
                  {searchTerm ? "Nenhum usuário encontrado com os critérios de busca." : "Nenhum usuário cadastrado."}
                </p>
                <Button onClick={onNewUser}>
                  <Plus className="mr-2 h-4 w-4" />
                  Cadastrar Primeiro Usuário
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Perfil</TableHead>
                      <TableHead>Descrição do Perfil</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant={getRoleBadgeVariant(user.role)}>{user.role}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{getRoleDisplayName(user.role)}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="sm" onClick={() => onEditUser(user)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDeleteUser(user.id)}>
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

        {/* Role Information */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Badge variant="secondary">AC</Badge>
                <span>Articulador Comercial</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <p>• Cadastrar e editar itens/produtos</p>
              <p>• Importar planilhas Excel</p>
              <p>• Visualizar apenas seus próprios itens</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Badge variant="default">AN</Badge>
                <span>Articulador de Negócio</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <p>• Visualizar todos os itens do sistema</p>
              <p>• Filtrar itens por segmento</p>
              <p>• Acessar painel visual e relatórios</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Badge variant="destructive">ADM</Badge>
                <span>Administrador</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <p>• Gerenciar usuários do sistema</p>
              <p>• Todas as permissões dos demais perfis</p>
              <p>• Acesso completo ao sistema</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
