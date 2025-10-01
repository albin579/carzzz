"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Edit, Trash2, Loader2 } from "lucide-react"
import { Car } from "lucide-react"
import { carService } from "@/lib/database"
import { Car as CarType } from "@/lib/types"
import { CarForm } from "@/components/car-form"

export function CarsManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [cars, setCars] = useState<CarType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingCar, setEditingCar] = useState<CarType | null>(null)

  // Load cars on component mount
  useEffect(() => {
    loadCars()
  }, [])

  const loadCars = async () => {
    try {
      setLoading(true)
      setError(null)
      const carsData = await carService.getAllCars()
      setCars(carsData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load cars')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      loadCars()
      return
    }
    
    try {
      setLoading(true)
      const searchResults = await carService.searchCars(query)
      setCars(searchResults)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteCar = async (id: string) => {
    if (!confirm('Are you sure you want to delete this car?')) return
    
    try {
      await carService.deleteCar(id)
      setCars(cars.filter(car => car.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete car')
    }
  }

  const handleEditCar = (car: CarType) => {
    setEditingCar(car)
    setShowForm(true)
  }

  const handleAddCar = () => {
    setEditingCar(null)
    setShowForm(true)
  }

  const handleFormSuccess = () => {
    loadCars() // Reload cars after successful save
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditingCar(null)
  }

  const filteredCars = cars.filter(
    (car) =>
      car.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
      car.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      car.vin.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-800 border-green-200"
      case "sold":
        return "bg-red-100 text-red-800 border-red-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "maintenance":
        return "bg-blue-100 text-blue-800 border-blue-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Car Inventory</h1>
          <p className="text-muted-foreground mt-2">Manage your car inventory and track vehicle details</p>
        </div>
        <Button 
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          onClick={handleAddCar}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add New Car
        </Button>
      </div>

      {/* Search and Filters */}
      <Card className="bg-card border-border">
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search by make, model, or VIN..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  handleSearch(e.target.value)
                }}
                className="pl-10 bg-input border-border"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Message */}
      {error && (
        <Card className="bg-destructive/10 border-destructive/20">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {loading && (
        <Card className="bg-card border-border">
          <CardContent className="text-center py-12">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Loading cars...</p>
          </CardContent>
        </Card>
      )}

      {/* Cars Grid */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCars.map((car) => (
            <Card key={car.id} className="bg-card border-border hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-card-foreground">
                    {car.year} {car.make} {car.model}
                  </CardTitle>
                  <Badge className={getStatusColor(car.status)}>
                    {car.status.charAt(0).toUpperCase() + car.status.slice(1)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Color:</span>
                      <p className="font-medium text-card-foreground">{car.color}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Mileage:</span>
                      <p className="font-medium text-card-foreground">{car.mileage.toLocaleString()} mi</p>
                    </div>
                  </div>

                  <div>
                    <span className="text-muted-foreground text-sm">VIN:</span>
                    <p className="font-mono text-xs text-card-foreground">{car.vin}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <span className="text-2xl font-bold text-primary">${car.price.toLocaleString()}</span>
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="border-border bg-transparent"
                        onClick={() => handleEditCar(car)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-border text-destructive hover:text-destructive bg-transparent"
                        onClick={() => handleDeleteCar(car.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && filteredCars.length === 0 && (
        <Card className="bg-card border-border">
          <CardContent className="text-center py-12">
            <Car className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-card-foreground mb-2">No cars found</h3>
            <p className="text-muted-foreground">
              {searchTerm ? "Try adjusting your search terms." : "Get started by adding your first car."}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Car Form Modal */}
      {showForm && (
        <CarForm
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
          initialData={editingCar || undefined}
          isEdit={!!editingCar}
        />
      )}
    </div>
  )
}
