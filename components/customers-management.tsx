"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Plus, Search, Edit, Trash2, Users, Phone, Mail, MapPin, Loader2 } from "lucide-react"
import { customerService } from "@/lib/database"
import type { Customer, CreateCustomerData } from "@/lib/types"

export function CustomersManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [formData, setFormData] = useState<CreateCustomerData>({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip_code: "",
  })

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await customerService.getAllCustomers()
        setCustomers(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load customers")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filteredCustomers = useMemo(() => {
    const q = searchTerm.toLowerCase()
    return customers.filter((c) =>
      `${c.first_name} ${c.last_name}`.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.phone || "").includes(searchTerm)
    )
  }, [customers, searchTerm])

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200"
      case "prospect":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "inactive":
        return "bg-gray-100 text-gray-800 border-gray-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const activeCustomers = customers.filter((c) => (c as any).status === "Active").length
  const totalRevenue = 0
  const averageSpent = 0

  const openNew = () => {
    setEditingCustomer(null)
    setFormData({
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      zip_code: "",
    })
    setFormOpen(true)
  }

  const openEdit = (c: Customer) => {
    setEditingCustomer(c)
    setFormData({
      first_name: c.first_name,
      last_name: c.last_name,
      email: c.email,
      phone: c.phone || "",
      address: c.address || "",
      city: c.city || "",
      state: c.state || "",
      zip_code: c.zip_code || "",
    })
    setFormOpen(true)
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      if (editingCustomer) {
        await customerService.updateCustomer(editingCustomer.id, formData)
      } else {
        await customerService.createCustomer(formData)
      }
      const data = await customerService.getAllCustomers()
      setCustomers(data)
      setFormOpen(false)
      setEditingCustomer(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save customer")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this customer?')) return
    try {
      await customerService.deleteCustomer(id)
      const data = await customerService.getAllCustomers()
      setCustomers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete customer')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Customer Management</h1>
          <p className="text-muted-foreground mt-2">Manage customer relationships and track purchase history</p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" />
          Add Customer
        </Button>
      </div>

      {error && (
        <Card className="bg-destructive/10 border-destructive/20">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Customer Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">{customers.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Registered users</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Active Customers</CardTitle>
            <Badge className="bg-green-100 text-green-800 border-green-200">{activeCustomers}</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">{activeCustomers}</div>
            <p className="text-xs text-muted-foreground mt-1">With purchases</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Total Revenue</CardTitle>
            <Badge className="bg-primary text-primary-foreground">$0K</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">$0</div>
            <p className="text-xs text-muted-foreground mt-1">From all customers</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Average Spent</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">$0</div>
            <p className="text-xs text-muted-foreground mt-1">Per customer</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="bg-card border-border">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-input border-border"
            />
          </div>
        </CardContent>
      </Card>

      {/* Loading */}
      {loading && (
        <Card className="bg-card border-border">
          <CardContent className="text-center py-12">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Loading customers...</p>
          </CardContent>
        </Card>
      )}

      {/* Customers Grid */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCustomers.map((customer) => (
            <Card key={customer.id} className="bg-card border-border hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-card-foreground">{customer.first_name} {customer.last_name}</CardTitle>
                  <Badge className={getStatusColor((customer as any).status || 'active')}>{(customer as any).status || 'Active'}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center text-sm">
                      <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                      <span className="text-card-foreground truncate">{customer.email}</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <Phone className="mr-2 h-4 w-4 text-muted-foreground" />
                      <span className="text-card-foreground">{customer.phone}</span>
                    </div>
                    <div className="flex items-start text-sm">
                      <MapPin className="mr-2 h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <span className="text-card-foreground text-xs leading-relaxed">{[customer.address, customer.city, customer.state, customer.zip_code].filter(Boolean).join(', ')}</span>
                    </div>
                  </div>

                  <div className="flex space-x-2 pt-3 border-t border-border">
                    <Button size="sm" variant="outline" className="flex-1 border-border bg-transparent" onClick={() => openEdit(customer)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-border text-destructive hover:text-destructive bg-transparent"
                      onClick={() => handleDelete(customer.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && filteredCustomers.length === 0 && (
        <Card className="bg-card border-border">
          <CardContent className="text-center py-12">
            <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-card-foreground mb-2">No customers found</h3>
            <p className="text-muted-foreground">
              {searchTerm ? "Try adjusting your search terms." : "Get started by adding your first customer."}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Create/Update Customer Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCustomer ? "Edit Customer" : "Add Customer"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>First Name</Label>
              <Input value={formData.first_name} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} />
            </div>
            <div className="grid gap-2">
              <Label>Last Name</Label>
              <Input value={formData.last_name} onChange={(e) => setFormData({ ...formData, last_name: e.target.value })} />
            </div>
            <div className="grid gap-2">
              <Label>Email</Label>
              <Input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </div>
            <div className="grid gap-2">
              <Label>Phone</Label>
              <Input value={formData.phone || ""} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label>Address</Label>
              <Input value={formData.address || ""} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder="Street address" />
            </div>
            <div className="grid gap-2">
              <Label>City</Label>
              <Input value={formData.city || ""} onChange={(e) => setFormData({ ...formData, city: e.target.value })} />
            </div>
            <div className="grid gap-2">
              <Label>State</Label>
              <Input value={formData.state || ""} onChange={(e) => setFormData({ ...formData, state: e.target.value })} />
            </div>
            <div className="grid gap-2">
              <Label>ZIP Code</Label>
              <Input value={formData.zip_code || ""} onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !formData.first_name || !formData.last_name || !formData.email}>
              {saving ? "Saving..." : editingCustomer ? "Update Customer" : "Create Customer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
