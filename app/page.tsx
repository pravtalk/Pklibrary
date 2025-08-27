"use client"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import {
  Search,
  Grid3X3,
  List,
  Heart,
  Download,
  BookOpen,
  FolderPlus,
  Shield,
  Menu,
  X,
  Settings,
  User,
  Trash2,
  Edit,
  Key,
  Plus,
} from "lucide-react"

interface Book {
  id: string
  title: string
  author: string
  description: string
  cover_url: string
  file_url: string
  file_type: "pdf" | "drive" | "link"
  pages: number
  category_id: string
  created_at: string
  categories: { name: string }
}

interface Category {
  id: string
  name: string
}

export default function DigitalLibrary() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [favorites, setFavorites] = useState<string[]>([])
  const [isAdminMode, setIsAdminMode] = useState(false)
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isAdminKeyDialogOpen, setIsAdminKeyDialogOpen] = useState(false)
  const [adminKey, setAdminKey] = useState("")
  const [books, setBooks] = useState<Book[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState("")

  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    category_id: "",
    description: "",
    pages: "",
    uploadType: "pdf" as "pdf" | "drive" | "link",
    fileUrl: "",
    pdfFile: null as File | null,
    thumbnailFile: null as File | null,
  })
  const [newCategory, setNewCategory] = useState("")

  const supabase = createClient()

  const loadData = async () => {
    try {
      const [booksResponse, categoriesResponse] = await Promise.all([
        supabase
          .from("books")
          .select(`
          *,
          categories (name)
        `)
          .order("created_at", { ascending: false }),
        supabase.from("categories").select("*").order("name"),
      ])

      if (booksResponse.data) setBooks(booksResponse.data)
      if (categoriesResponse.data) setCategories(categoriesResponse.data)
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleAdminKeySubmit = () => {
    if (adminKey === "7318212416") {
      setIsAdminMode(true)
      setIsAdminKeyDialogOpen(false)
      setAdminKey("")
      setIsSidebarOpen(false)
    } else {
      alert("Invalid admin key")
      setAdminKey("")
    }
  }

  const handleAddBook = async () => {
    try {
      if (!newBook.title.trim()) {
        alert("Please enter a book title")
        return
      }
      if (!newBook.author.trim()) {
        alert("Please enter an author name")
        return
      }
      if (!newBook.category_id) {
        alert("Please select a category")
        return
      }
      if ((newBook.uploadType === "drive" || newBook.uploadType === "link") && !newBook.fileUrl.trim()) {
        alert("Please enter a valid URL")
        return
      }
      if (newBook.uploadType === "pdf" && !newBook.pdfFile) {
        alert("Please select a PDF file")
        return
      }
      if (newBook.uploadType === "pdf" && newBook.pdfFile && newBook.pdfFile.size > 200 * 1024 * 1024) {
        const proceed = confirm(
          "This file is larger than 200MB and may cause performance issues. Consider using the 'External Link' option instead. Continue anyway?",
        )
        if (!proceed) return
      }
      if (!newBook.thumbnailFile) {
        alert("Please select a thumbnail image")
        return
      }

      setIsUploading(true)
      setUploadProgress("Processing files...")

      let fileUrl = newBook.fileUrl
      let coverUrl = ""

      if (newBook.uploadType === "pdf" && newBook.pdfFile) {
        if (newBook.pdfFile.size > 50 * 1024 * 1024) {
          setUploadProgress("Processing large PDF file... This may take a while...")
        } else {
          setUploadProgress("Processing PDF file...")
        }
        const reader = new FileReader()
        fileUrl = await new Promise((resolve) => {
          reader.onload = () => resolve(reader.result as string)
          reader.readAsDataURL(newBook.pdfFile!)
        })
        console.log("[v0] PDF processed as base64")
      } else if (newBook.uploadType === "link" || newBook.uploadType === "drive") {
        fileUrl = newBook.fileUrl
        console.log("[v0] Using external URL:", fileUrl)
      }

      if (newBook.thumbnailFile) {
        setUploadProgress("Processing thumbnail...")
        const reader = new FileReader()
        coverUrl = await new Promise((resolve) => {
          reader.onload = () => resolve(reader.result as string)
          reader.readAsDataURL(newBook.thumbnailFile!)
        })
        console.log("[v0] Thumbnail processed as base64")
      }

      setUploadProgress("Saving to database...")

      const { data, error } = await supabase
        .from("books")
        .insert({
          title: newBook.title,
          author: newBook.author,
          category_id: newBook.category_id,
          description: newBook.description,
          pages: Number.parseInt(newBook.pages) || 0,
          file_url: fileUrl,
          cover_url: coverUrl,
          file_type: newBook.uploadType,
        })
        .select()

      if (error) throw error

      console.log("[v0] Book added successfully:", data)
      alert("Book added successfully!")

      setIsUploadDialogOpen(false)
      setNewBook({
        title: "",
        author: "",
        category_id: "",
        description: "",
        pages: "",
        uploadType: "pdf",
        fileUrl: "",
        pdfFile: null,
        thumbnailFile: null,
      })

      loadData()
    } catch (error) {
      console.error("[v0] Error adding book:", error)
      alert(`Error adding book: ${error.message}`)
    } finally {
      setIsUploading(false)
      setUploadProgress("")
    }
  }

  const handleAddCategory = async () => {
    try {
      if (!newCategory.trim()) {
        alert("Please enter a category name")
        return
      }

      console.log("[v0] Adding category:", newCategory)

      const { data, error } = await supabase.from("categories").insert({ name: newCategory.trim() }).select()

      if (error) throw error

      console.log("[v0] Category added successfully:", data)
      alert("Category added successfully!")

      setIsCategoryDialogOpen(false)
      setNewCategory("")
      loadData()
    } catch (error) {
      console.error("[v0] Error adding category:", error)
      alert(`Error adding category: ${error.message}`)
    }
  }

  const handleDeleteBook = async (bookId: string) => {
    try {
      const { error } = await supabase.from("books").delete().eq("id", bookId)

      if (error) throw error
      loadData()
    } catch (error) {
      console.error("Error deleting book:", error)
    }
  }

  const handleReadBook = (book: Book) => {
    if (book.file_url && book.file_url !== "/placeholder.pdf") {
      if (book.file_type === "link" || book.file_type === "drive" || book.file_url.startsWith("http")) {
        window.open(book.file_url, "_blank")
      } else if (book.file_url.startsWith("data:")) {
        window.open(book.file_url, "_blank")
      } else {
        window.open(book.file_url, "_blank")
      }
    } else {
      alert("File not available for reading")
    }
  }

  const toggleFavorite = (bookId: string) => {
    setFavorites((prev) => (prev.includes(bookId) ? prev.filter((id) => id !== bookId) : [...prev, bookId]))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="glass-card p-8 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-lg font-medium">Loading your library...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* Mobile Header */}
      <div className="lg:hidden glass-card m-4 p-4 rounded-2xl border border-white/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-purple-600" />
            <h1 className="text-lg font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Digital Library
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsAdminKeyDialogOpen(true)} className="glass">
              <Key className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="glass">
              {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div
          className={`fixed inset-y-0 left-0 z-50 w-80 glass-card m-4 rounded-2xl border border-white/20 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="p-6 h-full flex flex-col">
            <div className="hidden lg:block mb-8">
              <div className="flex items-center gap-3 mb-2">
                <BookOpen className="w-8 h-8 text-purple-600" />
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Digital Library
                </h1>
              </div>
            </div>

            <nav className="space-y-2">
              <Button
                variant="ghost"
                className={`w-full justify-start gap-3 hover:bg-white/20 ${!isAdminMode ? "glass bg-white/10" : ""}`}
                onClick={() => {
                  setIsAdminMode(false)
                  setIsSidebarOpen(false)
                }}
              >
                <BookOpen className="w-4 h-4" />
                Browse Books
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3 hover:bg-white/20">
                <Heart className="w-4 h-4" />
                Favorites
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3 hover:bg-white/20">
                <Download className="w-4 h-4" />
                Downloads
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3 hover:bg-white/20">
                <User className="w-4 h-4" />
                Profile
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start gap-3 hover:bg-white/20 ${isAdminMode ? "glass bg-white/10" : ""}`}
                onClick={() => setIsAdminKeyDialogOpen(true)}
              >
                <Key className="w-4 h-4" />
                Admin Panel
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-3 hover:bg-white/20">
                <Settings className="w-4 h-4" />
                Settings
              </Button>
            </nav>
          </div>
        </div>

        {/* Overlay for mobile */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <div className="flex-1 p-4 lg:p-8">
          {!isAdminMode ? (
            <>
              {/* Search and Filters */}
              <div className="glass-card p-4 lg:p-6 rounded-2xl mb-6 lg:mb-8">
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search books, authors..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 glass border-white/20"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="glass border-white/20 rounded-lg px-3 py-2 bg-white/10 backdrop-blur-md"
                    >
                      <option value="all">All Categories</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-2">
                      <Button
                        variant={viewMode === "grid" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setViewMode("grid")}
                        className="glass"
                      >
                        <Grid3X3 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant={viewMode === "list" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setViewMode("list")}
                        className="glass"
                      >
                        <List className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Books Grid/List */}
              {books.length > 0 ? (
                <div
                  className={
                    viewMode === "grid"
                      ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6"
                      : "space-y-4"
                  }
                >
                  {books.map((book) => (
                    <div
                      key={book.id}
                      className={`glass-card rounded-2xl overflow-hidden hover:scale-105 transition-all duration-300 ${viewMode === "list" ? "flex gap-4 p-4" : "p-4"}`}
                    >
                      <div className={viewMode === "list" ? "w-24 h-32 flex-shrink-0" : "aspect-[3/4] mb-4"}>
                        <img
                          src={book.cover_url || "/placeholder.svg"}
                          alt={book.title}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>
                      <div className={viewMode === "list" ? "flex-1" : ""}>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold text-sm lg:text-base line-clamp-2 mb-1">{book.title}</h3>
                            <p className="text-muted-foreground text-xs lg:text-sm mb-2">{book.author}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleFavorite(book.id)}
                            className="ml-2 p-1 h-auto"
                          >
                            <Heart
                              className={`w-4 h-4 ${favorites.includes(book.id) ? "fill-red-500 text-red-500" : ""}`}
                            />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary" className="text-xs">
                            {book.categories?.name}
                          </Badge>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              className="glass text-xs px-2 py-1 h-auto bg-transparent"
                              onClick={() => handleReadBook(book)}
                            >
                              <Download className="w-3 h-3 mr-1" />
                              Read
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No books found</h3>
                  <p className="text-muted-foreground">Try adjusting your search or filters</p>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Admin Panel */}
              <div className="glass-card p-4 lg:p-6 rounded-2xl mb-6 lg:mb-8">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4 lg:mb-6 gap-4">
                  <div>
                    <h2 className="text-2xl lg:text-3xl font-bold mb-2 flex items-center gap-3">
                      <Shield className="w-6 lg:w-8 h-6 lg:h-8 text-purple-500" />
                      Admin Dashboard
                    </h2>
                    <p className="text-muted-foreground text-sm lg:text-base">Manage your digital library collection</p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <Button
                      onClick={() => setIsUploadDialogOpen(true)}
                      className="glass bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Book
                    </Button>
                    <Button
                      onClick={() => setIsCategoryDialogOpen(true)}
                      variant="outline"
                      className="glass bg-transparent"
                    >
                      <FolderPlus className="w-4 h-4 mr-2" />
                      Add Category
                    </Button>
                  </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
                  <div className="glass-card p-4 lg:p-6 rounded-xl">
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-8 h-8 text-blue-500" />
                      <div>
                        <p className="text-2xl lg:text-3xl font-bold">{books.length}</p>
                        <p className="text-muted-foreground text-sm">Total Books</p>
                      </div>
                    </div>
                  </div>
                  <div className="glass-card p-4 lg:p-6 rounded-xl">
                    <div className="flex items-center gap-3">
                      <FolderPlus className="w-8 h-8 text-green-500" />
                      <div>
                        <p className="text-2xl lg:text-3xl font-bold">{categories.length}</p>
                        <p className="text-muted-foreground text-sm">Categories</p>
                      </div>
                    </div>
                  </div>
                  <div className="glass-card p-4 lg:p-6 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Download className="w-8 h-8 text-purple-500" />
                      <div>
                        <p className="text-2xl lg:text-3xl font-bold">
                          {books.reduce((sum, book) => sum + book.pages, 0)}
                        </p>
                        <p className="text-muted-foreground text-sm">Total Pages</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Books Management */}
              <div className="glass-card p-4 lg:p-6 rounded-2xl">
                <h3 className="text-xl font-bold mb-4">Manage Books</h3>
                <div className="space-y-4">
                  {books.map((book) => (
                    <div
                      key={book.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 glass rounded-xl"
                    >
                      <img
                        src={book.cover_url || "/placeholder.svg"}
                        alt={book.title}
                        className="w-16 h-20 object-cover rounded-lg flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold truncate">{book.title}</h4>
                        <p className="text-muted-foreground text-sm">{book.author}</p>
                        <Badge variant="secondary" className="text-xs mt-1">
                          {book.categories?.name}
                        </Badge>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <Button variant="outline" size="sm" className="glass bg-transparent">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteBook(book.id)}
                          className="glass text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Admin Key Dialog */}
      {isAdminKeyDialogOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-card p-6 rounded-2xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Admin Access</h3>
            <p className="text-muted-foreground mb-4">Enter the admin key to access the admin panel</p>
            <Input
              type="password"
              placeholder="Enter admin key"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              className="glass border-white/20 mb-4"
              onKeyPress={(e) => e.key === "Enter" && handleAdminKeySubmit()}
            />
            <div className="flex gap-3">
              <Button
                onClick={handleAdminKeySubmit}
                className="flex-1 glass bg-gradient-to-r from-purple-500 to-blue-500"
              >
                Access Admin Panel
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsAdminKeyDialogOpen(false)
                  setAdminKey("")
                }}
                className="glass bg-transparent"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Book Dialog */}
      {isUploadDialogOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-card p-6 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Add New Book</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Upload Type</label>
                <div className="flex flex-col sm:flex-row gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="pdf"
                      checked={newBook.uploadType === "pdf"}
                      onChange={(e) =>
                        setNewBook({ ...newBook, uploadType: e.target.value as "pdf" | "drive" | "link" })
                      }
                    />
                    PDF File (Small files)
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="drive"
                      checked={newBook.uploadType === "drive"}
                      onChange={(e) =>
                        setNewBook({ ...newBook, uploadType: e.target.value as "pdf" | "drive" | "link" })
                      }
                    />
                    Google Drive Link
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="link"
                      checked={newBook.uploadType === "link"}
                      onChange={(e) =>
                        setNewBook({ ...newBook, uploadType: e.target.value as "pdf" | "drive" | "link" })
                      }
                    />
                    External Link (Large files)
                  </label>
                </div>
              </div>

              {newBook.uploadType === "pdf" ? (
                <div>
                  <label className="block text-sm font-medium mb-2">PDF File (Required)</label>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setNewBook({ ...newBook, pdfFile: e.target.files?.[0] || null })}
                    className="glass border-white/20 rounded-lg p-2 w-full bg-white/10 backdrop-blur-md"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Upload your PDF file. For files larger than 200MB, consider using "External Link" option for better
                    performance.
                  </p>
                </div>
              ) : newBook.uploadType === "drive" ? (
                <div>
                  <label className="block text-sm font-medium mb-2">Google Drive Link (Required)</label>
                  <Input
                    placeholder="https://drive.google.com/file/d/..."
                    value={newBook.fileUrl}
                    onChange={(e) => setNewBook({ ...newBook, fileUrl: e.target.value })}
                    className="glass border-white/20"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Make sure the link is publicly accessible.</p>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium mb-2">External Link (Required)</label>
                  <Input
                    placeholder="https://example.com/largebook.pdf"
                    value={newBook.fileUrl}
                    onChange={(e) => setNewBook({ ...newBook, fileUrl: e.target.value })}
                    className="glass border-white/20"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Perfect for large files (200MB+). Provide a direct link to your PDF file hosted elsewhere.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-2">Book Cover/Thumbnail (Required)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setNewBook({ ...newBook, thumbnailFile: e.target.files?.[0] || null })}
                  className="glass border-white/20 rounded-lg p-2 w-full bg-white/10 backdrop-blur-md"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  This will be used as the book cover. Supports large image files.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <Input
                  placeholder="Book title"
                  value={newBook.title}
                  onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                  className="glass border-white/20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Author</label>
                <Input
                  placeholder="Author name"
                  value={newBook.author}
                  onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                  className="glass border-white/20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <select
                  value={newBook.category_id}
                  onChange={(e) => setNewBook({ ...newBook, category_id: e.target.value })}
                  className="glass border-white/20 rounded-lg px-3 py-2 w-full bg-white/10 backdrop-blur-md"
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  placeholder="Book description"
                  value={newBook.description}
                  onChange={(e) => setNewBook({ ...newBook, description: e.target.value })}
                  className="glass border-white/20 rounded-lg px-3 py-2 w-full bg-white/10 backdrop-blur-md min-h-[100px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Pages</label>
                <Input
                  type="number"
                  placeholder="Number of pages"
                  value={newBook.pages}
                  onChange={(e) => setNewBook({ ...newBook, pages: e.target.value })}
                  className="glass border-white/20"
                />
              </div>

              {isUploading && (
                <div className="glass-card p-4 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm font-medium">{uploadProgress}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <Button
                onClick={handleAddBook}
                disabled={isUploading}
                className="flex-1 glass bg-gradient-to-r from-purple-500 to-blue-500"
              >
                {isUploading ? "Adding..." : "Add Book"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsUploadDialogOpen(false)}
                disabled={isUploading}
                className="glass bg-transparent"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Category Dialog */}
      {isCategoryDialogOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-card p-6 rounded-2xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Add New Category</h3>
            <Input
              placeholder="Category name"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="glass border-white/20 mb-4"
              onKeyPress={(e) => e.key === "Enter" && handleAddCategory()}
            />
            <div className="flex gap-3">
              <Button onClick={handleAddCategory} className="flex-1 glass bg-gradient-to-r from-purple-500 to-blue-500">
                Add Category
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsCategoryDialogOpen(false)
                  setNewCategory("")
                }}
                className="glass bg-transparent"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
