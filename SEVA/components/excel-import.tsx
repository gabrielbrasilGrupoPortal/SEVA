"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useItems } from "@/contexts/items-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, Upload, Download, FileSpreadsheet, CheckCircle, XCircle, AlertTriangle } from "lucide-react"
import { mockSegmentos } from "@/lib/types"
import type { Item } from "@/lib/types"

interface ExcelImportProps {
  onBack: () => void
}

interface ImportResult {
  success: boolean
  data?: Omit<Item, "id" | "criadoEm" | "atualizadoEm">[]
  errors?: string[]
  warnings?: string[]
}

export function ExcelImport({ onBack }: ExcelImportProps) {
  const { user } = useAuth()
  const { addItem } = useItems()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [previewData, setPreviewData] = useState<Omit<Item, "id" | "criadoEm" | "atualizadoEm">[]>([])

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !user) return

    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      setImportResult({
        success: false,
        errors: ["Formato de arquivo inválido. Use apenas arquivos Excel (.xlsx ou .xls)"],
      })
      return
    }

    setIsProcessing(true)
    setProgress(0)

    try {
      // Simulate file processing with progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      // Simulate processing delay
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Mock data processing - in real app, this would use a library like xlsx
      const mockImportedData: Omit<Item, "id" | "criadoEm" | "atualizadoEm">[] = [
        {
          numero: "003",
          descricao: "Monitor LG 24 polegadas",
          marcaModelo: "LG/24MK430H",
          quantidade: 15,
          valorUnitario: 650.0,
          valorTotal: 9750.0,
          vigencia: "2024-08-31",
          segmento: "Tecnologia",
          criadoPor: user.id,
        },
        {
          numero: "004",
          descricao: "Cadeira Ergonômica",
          marcaModelo: "Herman Miller/Aeron",
          quantidade: 20,
          valorUnitario: 1200.0,
          valorTotal: 24000.0,
          vigencia: "2024-09-30",
          segmento: "Móveis e Equipamentos",
          criadoPor: user.id,
        },
        {
          numero: "", // Empty number - will be auto-generated
          descricao: "Impressora Multifuncional",
          marcaModelo: "HP/LaserJet Pro",
          quantidade: 5,
          valorUnitario: 800.0,
          valorTotal: 4000.0,
          vigencia: "2024-07-31",
          segmento: "Tecnologia",
          criadoPor: user.id,
        },
      ]

      // Validate imported data
      const errors: string[] = []
      const warnings: string[] = []
      const validData: Omit<Item, "id" | "criadoEm" | "atualizadoEm">[] = []

      mockImportedData.forEach((item, index) => {
        const rowNumber = index + 2 // Excel row number (assuming header in row 1)

        // Required field validation
        if (!item.descricao?.trim()) {
          errors.push(`Linha ${rowNumber}: Descrição é obrigatória`)
        }
        if (!item.marcaModelo?.trim()) {
          errors.push(`Linha ${rowNumber}: Marca/Modelo é obrigatório`)
        }
        if (!item.quantidade || item.quantidade <= 0) {
          errors.push(`Linha ${rowNumber}: Quantidade deve ser maior que zero`)
        }
        if (!item.valorUnitario || item.valorUnitario <= 0) {
          errors.push(`Linha ${rowNumber}: Valor unitário deve ser maior que zero`)
        }
        if (!item.vigencia) {
          errors.push(`Linha ${rowNumber}: Vigência é obrigatória`)
        }
        if (!item.segmento) {
          errors.push(`Linha ${rowNumber}: Segmento é obrigatório`)
        }

        // Segment validation
        if (item.segmento && !mockSegmentos.find((s) => s.nome === item.segmento && s.ativo)) {
          errors.push(`Linha ${rowNumber}: Segmento "${item.segmento}" não existe ou está inativo`)
        }

        // Warnings
        if (!item.numero?.trim()) {
          warnings.push(`Linha ${rowNumber}: Número do item será gerado automaticamente`)
        }

        // Calculate total value
        if (item.quantidade && item.valorUnitario) {
          const calculatedTotal = item.quantidade * item.valorUnitario
          if (item.valorTotal && Math.abs(item.valorTotal - calculatedTotal) > 0.01) {
            warnings.push(
              `Linha ${rowNumber}: Valor total será recalculado (${calculatedTotal.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })})`,
            )
          }
          item.valorTotal = calculatedTotal
        }

        if (errors.length === 0 || !errors.some((e) => e.includes(`Linha ${rowNumber}`))) {
          validData.push(item)
        }
      })

      setProgress(100)
      setPreviewData(validData)
      setImportResult({
        success: errors.length === 0,
        data: validData,
        errors,
        warnings,
      })
    } catch (error) {
      setImportResult({
        success: false,
        errors: ["Erro ao processar arquivo. Verifique se o formato está correto."],
      })
    } finally {
      setIsProcessing(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleConfirmImport = async () => {
    if (!importResult?.data || !user) return

    setIsProcessing(true)
    try {
      console.log("[v0] Starting bulk import of", importResult.data.length, "items")

      // Add each item to the context
      importResult.data.forEach((itemData) => {
        addItem(itemData)
      })

      console.log("[v0] Bulk import completed successfully")

      setImportResult({
        success: true,
        data: importResult.data,
        warnings: [`${importResult.data.length} itens importados com sucesso!`],
      })
    } catch (error) {
      console.log("[v0] Error during bulk import:", error)
      setImportResult({
        success: false,
        errors: ["Erro ao salvar itens no sistema."],
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDownloadTemplate = () => {
    // In a real app, this would generate and download an Excel template
    console.log("Download Excel template")
  }

  const handleReset = () => {
    setImportResult(null)
    setPreviewData([])
    setProgress(0)
  }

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
              <h1 className="text-2xl font-bold">Importar Excel</h1>
              <p className="text-sm text-muted-foreground">Importação em massa de itens via planilha Excel</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileSpreadsheet className="h-5 w-5" />
              <span>Como Importar</span>
            </CardTitle>
            <CardDescription>Siga as instruções abaixo para importar seus itens via Excel</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-2">1. Baixe o modelo</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Use nosso modelo Excel com as colunas corretas e exemplos
                </p>
                <Button variant="outline" onClick={() => console.log("Download Excel template")}>
                  <Download className="mr-2 h-4 w-4" />
                  Baixar Modelo Excel
                </Button>
              </div>
              <div>
                <h4 className="font-semibold mb-2">2. Preencha os dados</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Complete a planilha com os dados dos seus itens seguindo o formato
                </p>
                <div className="text-xs space-y-1">
                  <p>• Descrição (obrigatório)</p>
                  <p>• Marca/Modelo (obrigatório)</p>
                  <p>• Quantidade (obrigatório)</p>
                  <p>• Valor Unitário (obrigatório)</p>
                  <p>• Vigência (obrigatório)</p>
                  <p>• Segmento (obrigatório)</p>
                  <p>• Número do Item (opcional)</p>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-semibold mb-2">Segmentos Disponíveis:</h4>
              <div className="flex flex-wrap gap-2">
                {mockSegmentos
                  .filter((s) => s.ativo)
                  .map((segmento) => (
                    <Badge key={segmento.id} variant="secondary">
                      {segmento.nome}
                    </Badge>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* File Upload */}
        <Card>
          <CardHeader>
            <CardTitle>3. Enviar Arquivo</CardTitle>
            <CardDescription>Selecione o arquivo Excel (.xlsx ou .xls) para importar</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-center w-full">
                <label
                  htmlFor="excel-file"
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-muted-foreground/25 rounded-lg cursor-pointer bg-muted/10 hover:bg-muted/20 transition-colors"
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                    <p className="mb-2 text-sm text-muted-foreground">
                      <span className="font-semibold">Clique para enviar</span> ou arraste o arquivo aqui
                    </p>
                    <p className="text-xs text-muted-foreground">Apenas arquivos Excel (.xlsx, .xls)</p>
                  </div>
                  <input
                    id="excel-file"
                    type="file"
                    className="hidden"
                    accept=".xlsx,.xls"
                    onChange={handleFileSelect}
                    ref={fileInputRef}
                    disabled={isProcessing}
                  />
                </label>
              </div>

              {isProcessing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Processando arquivo...</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="w-full" />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Import Results */}
        {importResult && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                {importResult.success ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
                <span>Resultado da Importação</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Errors */}
              {importResult.errors && importResult.errors.length > 0 && (
                <Alert variant="destructive">
                  <XCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-semibold mb-2">Erros encontrados:</div>
                    <ul className="list-disc list-inside space-y-1">
                      {importResult.errors.map((error, index) => (
                        <li key={index} className="text-sm">
                          {error}
                        </li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {/* Warnings */}
              {importResult.warnings && importResult.warnings.length > 0 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-semibold mb-2">Avisos:</div>
                    <ul className="list-disc list-inside space-y-1">
                      {importResult.warnings.map((warning, index) => (
                        <li key={index} className="text-sm">
                          {warning}
                        </li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {/* Preview Data */}
              {previewData.length > 0 && (
                <div className="space-y-4">
                  <h4 className="font-semibold">Prévia dos Dados ({previewData.length} itens):</h4>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nº</TableHead>
                          <TableHead>Descrição</TableHead>
                          <TableHead>Marca/Modelo</TableHead>
                          <TableHead>Segmento</TableHead>
                          <TableHead>Qtd</TableHead>
                          <TableHead>Valor Unit.</TableHead>
                          <TableHead>Valor Total</TableHead>
                          <TableHead>Vigência</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {previewData.slice(0, 10).map((item, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-mono">
                              {item.numero || `AUTO-${String(index + 1).padStart(3, "0")}`}
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{item.descricao}</TableCell>
                            <TableCell>{item.marcaModelo}</TableCell>
                            <TableCell>
                              <Badge variant="secondary">{item.segmento}</Badge>
                            </TableCell>
                            <TableCell>{item.quantidade}</TableCell>
                            <TableCell>
                              {item.valorUnitario?.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                            </TableCell>
                            <TableCell className="font-semibold">
                              {item.valorTotal?.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                            </TableCell>
                            <TableCell>{item.vigencia}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  {previewData.length > 10 && (
                    <p className="text-sm text-muted-foreground">... e mais {previewData.length - 10} itens</p>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setImportResult(null)
                    setPreviewData([])
                    setProgress(0)
                  }}
                >
                  Nova Importação
                </Button>
                {importResult.success &&
                  previewData.length > 0 &&
                  !importResult.warnings?.some((w) => w.includes("importados com sucesso")) && (
                    <Button onClick={handleConfirmImport} disabled={isProcessing}>
                      {isProcessing ? "Salvando..." : `Confirmar Importação (${previewData.length} itens)`}
                    </Button>
                  )}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
