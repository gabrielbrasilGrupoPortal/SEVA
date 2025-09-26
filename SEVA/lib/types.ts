export interface Item {
  id: string
  numero?: string // Optional, can be auto-generated
  descricao: string
  marcaModelo: string
  quantidade: number
  valorUnitario: number
  valorTotal: number
  vigencia: string
  segmento: string
  criadoPor: string // User ID who created the item
  criadoEm: Date
  atualizadoEm: Date
}

export interface Segmento {
  id: string
  nome: string
  ativo: boolean
}

// Mock segments for demonstration
export const mockSegmentos: Segmento[] = [
  { id: "1", nome: "Tecnologia", ativo: true },
  { id: "2", nome: "Móveis e Equipamentos", ativo: true },
  { id: "3", nome: "Serviços Gerais", ativo: true },
  { id: "4", nome: "Material de Escritório", ativo: true },
  { id: "5", nome: "Veículos", ativo: true },
  { id: "6", nome: "Construção", ativo: true },
  { id: "7", nome: "Alimentação", ativo: true },
]

// Mock items for demonstration
export const mockItems: Item[] = [
  {
    id: "1",
    numero: "001",
    descricao: "Notebook Dell Inspiron 15",
    marcaModelo: "Dell/Inspiron 15 3000",
    quantidade: 10,
    valorUnitario: 2500.0,
    valorTotal: 25000.0,
    vigencia: "2024-12-31",
    segmento: "Tecnologia",
    criadoPor: "1",
    criadoEm: new Date("2024-01-15"),
    atualizadoEm: new Date("2024-01-15"),
  },
  {
    id: "2",
    numero: "002",
    descricao: "Mesa de Escritório",
    marcaModelo: "Tok Stok/Executive",
    quantidade: 25,
    valorUnitario: 800.0,
    valorTotal: 20000.0,
    vigencia: "2024-06-30",
    segmento: "Móveis e Equipamentos",
    criadoPor: "1",
    criadoEm: new Date("2024-01-20"),
    atualizadoEm: new Date("2024-01-20"),
  },
]
