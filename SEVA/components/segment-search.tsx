"use client"

import { useState } from "react"
import { Label } from "@/components/ui/label"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { mockSegmentos } from "@/lib/types"

interface SegmentSearchProps {
  selectedSegment: string
  onSegmentChange: (segment: string) => void
  placeholder?: string
}

export function SegmentSearch({
  selectedSegment,
  onSegmentChange,
  placeholder = "Buscar segmento...",
}: SegmentSearchProps) {
  const [open, setOpen] = useState(false)
  const [searchValue, setSearchValue] = useState("")

  const activeSegments = mockSegmentos.filter((s) => s.ativo)

  const filteredSegments = activeSegments.filter((segment) =>
    segment.nome.toLowerCase().includes(searchValue.toLowerCase()),
  )

  return (
    <div className="space-y-2">
      <Label>Segmento</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between bg-transparent"
          >
            {selectedSegment || placeholder}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0">
          <Command>
            <CommandInput placeholder="Digite para buscar..." value={searchValue} onValueChange={setSearchValue} />
            <CommandList>
              <CommandEmpty>Nenhum segmento encontrado.</CommandEmpty>
              <CommandGroup>
                <CommandItem
                  value=""
                  onSelect={() => {
                    onSegmentChange("")
                    setOpen(false)
                  }}
                >
                  <Check className={cn("mr-2 h-4 w-4", selectedSegment === "" ? "opacity-100" : "opacity-0")} />
                  Todos os segmentos
                </CommandItem>
                {filteredSegments.map((segment) => (
                  <CommandItem
                    key={segment.id}
                    value={segment.nome}
                    onSelect={(currentValue) => {
                      onSegmentChange(currentValue === selectedSegment ? "" : currentValue)
                      setOpen(false)
                    }}
                  >
                    <Check
                      className={cn("mr-2 h-4 w-4", selectedSegment === segment.nome ? "opacity-100" : "opacity-0")}
                    />
                    {segment.nome}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
