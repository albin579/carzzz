"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, DollarSign, Loader2, Edit, Trash2 } from "lucide-react"
import { saleService, carService, customerService, staffService } from "@/lib/database"
import type { Sale, Car, Customer, Staff, CreateSaleData } from "@/lib/types"

export function SalesManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingSale, setEditingSale] = useState<Sale | null>(null)
  const [cars, setCars] = useState<Car[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [staff, setStaff] = useState<Staff[]>([])
  const [formData, setFormData] = useState<CreateSaleData>({
    car_id: "",
    customer_id: "",
    staff_id: "",
    sale_price: 0,
    down_payment: 0,
    financing_amount: 0,
    interest_rate: 0,
    loan_term_months: 0,
    sale_date: new Date().toISOString().slice(0, 10),
    status: "pending",
    payment_method: "cash",
    notes: "",
  })

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await saleService.getAllSales()
        setSales(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load sales")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  useEffect(() => {
    const loadRefs = async () => {
      try {
        const [carsData, customersData, staffData] = await Promise.all([
          carService.getAllCars(),
          customerService.getAllCustomers(),
          staffService.getAllStaff(),
        ])
        setCars(carsData)
        setCustomers(customersData)
        setStaff(staffData)
      } catch (err) {
        // Reference data failure shouldn't block main UI; surface as error
        console.error(err)
      }
    }
    loadRefs()
  }, [])

  const normalizedSales = useMemo(() => {
    return sales.map((s) => {
      const carDetails = s.car ? `${s.car.year} ${s.car.make} ${s.car.model}` : "Unknown vehicle"
      const customerName = s.customer ? `${s.customer.first_name} ${s.customer.last_name}` : "Unknown customer"
      const salespersonName = s.staff ? `${s.staff.first_name} ${s.staff.last_name}` : "Unknown staff"
      return {
        id: s.id,
        carDetails,
        customerName,
        salespersonName,
        saleDate: s.sale_date,
        salePrice: s.sale_price,
        status: s.status,
      }
    })
  }, [sales])

  const filteredSales = normalizedSales.filter((sale) => {
    const query = searchTerm.toLowerCase()
    return (
      sale.carDetails.toLowerCase().includes(query) ||
      sale.customerName.toLowerCase().includes(query) ||
      sale.salespersonName.toLowerCase().includes(query)
    )
  })

  const getStatusColor = (status: string) => {
    const normalized = status.toLowerCase()
    switch (normalized) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "cancelled":
      case "refunded":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const totalSales = normalizedSales.reduce((sum, sale) => sum + (sale.salePrice || 0), 0)
  const completedSales = normalizedSales.filter((sale) => sale.status.toLowerCase() === "completed").length

  const openNewSale = () => {
    setEditingSale(null)
    setFormData({
      car_id: "",
      customer_id: "",
      staff_id: "",
      sale_price: 0,
      down_payment: 0,
      financing_amount: 0,
      interest_rate: 0,
      loan_term_months: 0,
      sale_date: new Date().toISOString().slice(0, 10),
      status: "pending",
      payment_method: "cash",
      notes: "",
    })
    setFormOpen(true)
  }

  const openEditSale = (s: Sale) => {
    setEditingSale(s)
    setFormData({
      car_id: s.car_id,
      customer_id: s.customer_id,
      staff_id: s.staff_id,
      sale_price: s.sale_price,
      down_payment: s.down_payment ?? 0,
      financing_amount: s.financing_amount ?? 0,
      interest_rate: s.interest_rate ?? 0,
      loan_term_months: s.loan_term_months ?? 0,
      sale_date: s.sale_date.slice(0, 10),
      status: s.status,
      payment_method: s.payment_method ?? "cash",
      notes: s.notes ?? "",
    })
    setFormOpen(true)
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      if (editingSale) {
        await saleService.updateSale(editingSale.id, formData)
      } else {
        await saleService.createSale(formData)
      }
      const data = await saleService.getAllSales()
      setSales(data)
      setFormOpen(false)
      setEditingSale(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save sale")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this sale?')) return
    try {
      await saleService.deleteSale(id)
      const data = await saleService.getAllSales()
      setSales(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete sale')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Sales Management</h1>
          <p className="text-muted-foreground mt-2">Track and manage all vehicle sales transactions</p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={openNewSale}>
          <Plus className="mr-2 h-4 w-4" />
          New Sale
        </Button>
      </div>

      {/* Error */}
      {error && (
        <Card className="bg-destructive/10 border-destructive/20">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Sales Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Total Sales Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">${totalSales.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">All time sales</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Completed Sales</CardTitle>
            <Badge className="bg-green-100 text-green-800 border-green-200">{completedSales}</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">{completedSales}</div>
            <p className="text-xs text-muted-foreground mt-1">Successfully closed</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Average Sale</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">
              ${normalizedSales.length ? Math.round(totalSales / normalizedSales.length).toLocaleString() : 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Per transaction</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="bg-card border-border">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search by car, customer, or salesperson..."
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
            <p className="text-muted-foreground">Loading sales...</p>
          </CardContent>
        </Card>
      )}

      {/* Sales List */}
      {!loading && (
        <div className="space-y-4">
          {filteredSales.map((saleRow) => (
            <Card key={saleRow.id} className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4">
                      <div>
                        <h3 className="font-semibold text-card-foreground">{saleRow.carDetails}</h3>
                        <p className="text-sm text-muted-foreground">Sale #{saleRow.id}</p>
                      </div>
                      <Badge className={getStatusColor(saleRow.status)}>
                        {saleRow.status.charAt(0).toUpperCase() + saleRow.status.slice(1)}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Customer:</span>
                        <p className="font-medium text-card-foreground">{saleRow.customerName}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Salesperson:</span>
                        <p className="font-medium text-card-foreground">{saleRow.salespersonName}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Sale Date:</span>
                        <p className="font-medium text-card-foreground">{new Date(saleRow.saleDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">${saleRow.salePrice.toLocaleString()}</p>
                    </div>
                    <Button size="sm" variant="outline" className="border-border bg-transparent" onClick={() => {
                      const original = sales.find((s) => s.id === saleRow.id)
                      if (original) openEditSale(original)
                    }}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" className="border-border text-destructive hover:text-destructive bg-transparent" onClick={() => handleDelete(saleRow.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && filteredSales.length === 0 && (
        <Card className="bg-card border-border">
          <CardContent className="text-center py-12">
            <DollarSign className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-card-foreground mb-2">No sales found</h3>
            <p className="text-muted-foreground">
              {searchTerm ? "Try adjusting your search terms." : "Get started by recording your first sale."}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Create/Update Sale Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSale ? "Edit Sale" : "New Sale"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label>Car</Label>
              <Select value={formData.car_id} onValueChange={(v) => setFormData({ ...formData, car_id: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a car" />
                </SelectTrigger>
                <SelectContent>
                  {cars.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{`${c.year} ${c.make} ${c.model} (${c.vin})`}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Customer</Label>
              <Select value={formData.customer_id} onValueChange={(v) => setFormData({ ...formData, customer_id: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{`${c.first_name} ${c.last_name}`}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Salesperson</Label>
              <Select value={formData.staff_id} onValueChange={(v) => setFormData({ ...formData, staff_id: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a salesperson" />
                </SelectTrigger>
                <SelectContent>
                  {staff.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{`${s.first_name} ${s.last_name}`}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Sale Price</Label>
                <Input type="number" value={formData.sale_price} onChange={(e) => setFormData({ ...formData, sale_price: Number(e.target.value) })} />
              </div>
              <div className="grid gap-2">
                <Label>Down Payment</Label>
                <Input type="number" value={formData.down_payment ?? 0} onChange={(e) => setFormData({ ...formData, down_payment: Number(e.target.value) })} />
              </div>
              <div className="grid gap-2">
                <Label>Financing Amount</Label>
                <Input type="number" value={formData.financing_amount ?? 0} onChange={(e) => setFormData({ ...formData, financing_amount: Number(e.target.value) })} />
              </div>
              <div className="grid gap-2">
                <Label>Interest Rate (%)</Label>
                <Input type="number" step="0.01" value={formData.interest_rate ?? 0} onChange={(e) => setFormData({ ...formData, interest_rate: Number(e.target.value) })} />
              </div>
              <div className="grid gap-2">
                <Label>Loan Term (months)</Label>
                <Input type="number" value={formData.loan_term_months ?? 0} onChange={(e) => setFormData({ ...formData, loan_term_months: Number(e.target.value) })} />
              </div>
              <div className="grid gap-2">
                <Label>Sale Date</Label>
                <Input type="date" value={formData.sale_date} onChange={(e) => setFormData({ ...formData, sale_date: e.target.value })} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Status</Label>
                <Select value={formData.status ?? "pending"} onValueChange={(v) => setFormData({ ...formData, status: v as CreateSaleData["status"] })}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Payment Method</Label>
                <Input value={formData.payment_method ?? ""} onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })} placeholder="e.g., cash, card, bank transfer" />
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Notes</Label>
              <Input value={formData.notes ?? ""} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Optional notes" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !formData.car_id || !formData.customer_id || !formData.staff_id || formData.sale_price <= 0}>
              {saving ? "Saving..." : editingSale ? "Update Sale" : "Create Sale"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
