'use client'

import { useRouter } from 'next/navigation'
import { BooksTable, type Book } from '@/components/library/BooksTable'
import { LoansTable, type Loan } from '@/components/library/LoansTable'
import { CategoriesTable, type Category } from '@/components/library/CategoriesTable'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

interface LibraryTabsProps {
  books: Book[]
  loans: Loan[]
  categories: Category[]
}

export function LibraryTabs({ books, loans, categories }: LibraryTabsProps) {
  const router = useRouter()
  const handleRefresh = () => router.refresh()

  return (
    <Tabs defaultValue="books" className="space-y-4">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="books">Books ({books.length})</TabsTrigger>
        <TabsTrigger value="loans">Loans ({loans.length})</TabsTrigger>
        <TabsTrigger value="categories">Categories ({categories.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="books">
        <BooksTable books={books} onEdit={() => {}} onDelete={handleRefresh} />
      </TabsContent>

      <TabsContent value="loans">
        <LoansTable loans={loans} onEdit={() => {}} onDelete={handleRefresh} />
      </TabsContent>

      <TabsContent value="categories">
        <CategoriesTable categories={categories} onEdit={() => {}} onDelete={handleRefresh} />
      </TabsContent>
    </Tabs>
  )
}