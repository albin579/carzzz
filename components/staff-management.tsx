"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Plus, Search, Edit, Trash2, UserCheck, Phone, Mail, Loader2 } from "lucide-react"
import { staffService } from "@/lib/database"
import type { Staff, CreateStaffData } from "@/lib/types"

export function StaffManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [staff, setStaff] = useState<Staff[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<Staff | null>(null)
  const [formData, setFormData] = useState<CreateStaffData>({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    position: "",
    department: "",
    hire_date: new Date().toISOString().slice(0, 10),
    salary: 0,
    commission_rate: 0,
    is_active: true,
    address: "",
    emergency_contact_name: "",
    emergency_contact_phone: "",
  })

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await staffService.getAllStaff()
        setStaff(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load staff")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filteredStaff = useMemo(() => {
    const q = searchTerm.toLowerCase()
    return staff.filter(
      (p) =>
        `${p.first_name} ${p.last_name}`.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        (p.position || "").toLowerCase().includes(q),
    )
  }, [staff, searchTerm])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-800 border-green-200"
      case "On Leave":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "Inactive":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const activeStaff = staff.filter((p) => p.is_active).length
  const totalRevenue = 0

  const openNew = () => {
    setEditing(null)
    setFormData({
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      position: "",
      department: "",
      hire_date: new Date().toISOString().slice(0, 10),
      salary: 0,
      commission_rate: 0,
      is_active: true,
      address: "",
      emergency_contact_name: "",
      emergency_contact_phone: "",
    })
    setFormOpen(true)
  }

  const openEdit = (p: Staff) => {
    setEditing(p)
    setFormData({
      first_name: p.first_name,
      last_name: p.last_name,
      email: p.email,
      phone: p.phone || "",
      position: p.position,
      department: p.department || "",
      hire_date: p.hire_date.slice(0, 10),
      salary: p.salary || 0,
      commission_rate: p.commission_rate || 0,
      is_active: p.is_active,
      address: p.address || "",
      emergency_contact_name: p.emergency_contact_name || "",
      emergency_contact_phone: p.emergency_contact_phone || "",
    })
    setFormOpen(true)
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      if (editing) {
        await staffService.updateStaff(editing.id, formData)
      } else {
        await staffService.createStaff(formData)
      }
      const data = await staffService.getAllStaff()
      setStaff(data)
      setFormOpen(false)
      setEditing(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save staff member")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this staff member?')) return
    try {
      await staffService.deleteStaff(id)
      const data = await staffService.getAllStaff()
      setStaff(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete staff member')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Staff Management</h1>
          <p className="text-muted-foreground mt-2">Manage your sales team and track performance</p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" />
          Add Staff Member
        </Button>
      </div>

      {error && (
        <Card className="bg-destructive/10 border-destructive/20">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Staff Stats */}
      <div className="grid grid-cols-1 md-grid-cols-3 md:grid-cols-3 gap-6">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Active Staff</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">{activeStaff}</div>
            <p className="text-xs text-muted-foreground mt-1">Currently working</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Total Revenue Generated</CardTitle>
            <Badge className="bg-primary text-primary-foreground">$0M</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">$0</div>
            <p className="text-xs text-muted-foreground mt-1">All time sales</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground">Average Performance</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-card-foreground">{staff.length ? Math.round(0 / staff.length) : 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Sales per person</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="bg-card border-border">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search by name, email, or position..."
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
            <p className="text-muted-foreground">Loading staff...</p>
          </CardContent>
        </Card>
      )}

      {/* Staff Grid */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStaff.map((person) => (
            <Card key={person.id} className="bg-card border-border hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-card-foreground">{person.first_name} {person.last_name}</CardTitle>
                  <Badge className={getStatusColor(person.is_active ? "Active" : "Inactive")}>{person.is_active ? "Active" : "Inactive"}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{person.position}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center text-sm">
                      <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                      <span className="text-card-foreground">{person.email}</span>
                    </div>
                    <div className="flex items-center text-sm">
                      <Phone className="mr-2 h-4 w-4 text-muted-foreground" />
                      <span className="text-card-foreground">{person.phone}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-muted-foreground text-sm">Hire Date:</span>
                    <p className="font-medium text-card-foreground">{new Date(person.hire_date).toLocaleDateString()}</p>
                  </div>

                  <div className="flex space-x-2 pt-3 border-t border-border">
                    <Button size="sm" variant="outline" className="flex-1 border-border bg-transparent" onClick={() => openEdit(person)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-border text-destructive hover:text-destructive bg-transparent"
                      onClick={() => handleDelete(person.id)}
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

      {!loading && filteredStaff.length === 0 && (
        <Card className="bg-card border-border">
          <CardContent className="text-center py-12">
            <UserCheck className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-card-foreground mb-2">No staff found</h3>
            <p className="text-muted-foreground">
              {searchTerm ? "Try adjusting your search terms." : "Get started by adding your first staff member."}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Create/Update Staff Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Staff Member" : "Add Staff Member"}</DialogTitle>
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
            <div className="grid gap-2">
              <Label>Position</Label>
              <Input value={formData.position} onChange={(e) => setFormData({ ...formData, position: e.target.value })} />
            </div>
            <div className="grid gap-2">
              <Label>Department</Label>
              <Input value={formData.department || ""} onChange={(e) => setFormData({ ...formData, department: e.target.value })} />
            </div>
            <div className="grid gap-2">
              <Label>Hire Date</Label>
              <Input type="date" value={formData.hire_date} onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })} />
            </div>
            <div className="grid gap-2">
              <Label>Salary</Label>
              <Input type="number" value={formData.salary || 0} onChange={(e) => setFormData({ ...formData, salary: Number(e.target.value) })} />
            </div>
            <div className="grid gap-2">
              <Label>Commission Rate</Label>
              <Input type="number" step="0.01" value={formData.commission_rate || 0} onChange={(e) => setFormData({ ...formData, commission_rate: Number(e.target.value) })} />
            </div>
            <div className="grid gap-2">
              <Label>Status</Label>
              <Input value={formData.is_active ? "Active" : "Inactive"} onChange={(e) => setFormData({ ...formData, is_active: e.target.value.toLowerCase() === 'active' })} />
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label>Address</Label>
              <Input value={formData.address || ""} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder="Street address" />
            </div>
            <div className="grid gap-2">
              <Label>Emergency Contact Name</Label>
              <Input value={formData.emergency_contact_name || ""} onChange={(e) => setFormData({ ...formData, emergency_contact_name: e.target.value })} />
            </div>
            <div className="grid gap-2">
              <Label>Emergency Contact Phone</Label>
              <Input value={formData.emergency_contact_phone || ""} onChange={(e) => setFormData({ ...formData, emergency_contact_phone: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !formData.first_name || !formData.last_name || !formData.email || !formData.position}>
              {saving ? "Saving..." : editing ? "Update Staff" : "Create Staff"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
