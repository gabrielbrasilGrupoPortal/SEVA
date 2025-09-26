export type UserRole = "AC" | "AN" | "ADM"

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}

// Mock users for demonstration
export const mockUsers: User[] = [
  {
    id: "1",
    name: "João Silva",
    email: "joao@empresa.com",
    role: "AC",
  },
  {
    id: "2",
    name: "Maria Santos",
    email: "maria@empresa.com",
    role: "AN",
  },
  {
    id: "3",
    name: "Admin Sistema",
    email: "admin@empresa.com",
    role: "ADM",
  },
]

export const getRoleDisplayName = (role: UserRole): string => {
  switch (role) {
    case "AC":
      return "Articulador Comercial"
    case "AN":
      return "Articulador de Negócio"
    case "ADM":
      return "Administrador"
    default:
      return role
  }
}
