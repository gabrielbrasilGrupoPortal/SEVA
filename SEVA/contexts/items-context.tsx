"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback } from "react"
import { mockItems } from "@/lib/types"
import type { Item } from "@/lib/types"

interface ItemsContextType {
  items: Item[]
  addItem: (item: Omit<Item, "id" | "criadoEm" | "atualizadoEm">) => void
  updateItem: (id: string, item: Omit<Item, "id" | "criadoEm" | "atualizadoEm">) => void
  deleteItem: (id: string) => void
  getItemsByUser: (userId: string) => Item[]
  getAllItems: () => Item[]
}

const ItemsContext = createContext<ItemsContextType | undefined>(undefined)

export function ItemsProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Item[]>(mockItems)

  const addItem = useCallback((itemData: Omit<Item, "id" | "criadoEm" | "atualizadoEm">) => {
    const newItem: Item = {
      ...itemData,
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      numero: itemData.numero || `AUTO-${Date.now()}`,
      criadoEm: new Date().toISOString(),
      atualizadoEm: new Date().toISOString(),
    }

    console.log("[v0] Adding new item:", newItem)
    setItems((prev) => [...prev, newItem])
  }, [])

  const updateItem = useCallback((id: string, itemData: Omit<Item, "id" | "criadoEm" | "atualizadoEm">) => {
    console.log("[v0] Updating item:", id, itemData)
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...itemData, atualizadoEm: new Date().toISOString() } : item)),
    )
  }, [])

  const deleteItem = useCallback((id: string) => {
    console.log("[v0] Deleting item:", id)
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const getItemsByUser = useCallback(
    (userId: string) => {
      return items.filter((item) => item.criadoPor === userId)
    },
    [items],
  )

  const getAllItems = useCallback(() => {
    return items
  }, [items])

  return (
    <ItemsContext.Provider
      value={{
        items,
        addItem,
        updateItem,
        deleteItem,
        getItemsByUser,
        getAllItems,
      }}
    >
      {children}
    </ItemsContext.Provider>
  )
}

export function useItems() {
  const context = useContext(ItemsContext)
  if (context === undefined) {
    throw new Error("useItems must be used within an ItemsProvider")
  }
  return context
}
