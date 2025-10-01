import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Car, DollarSign, Users, UserCheck } from "lucide-react"
import { useAuthContext } from "@/contexts/auth-context"

export function DashboardOverview() {
  const { user } = useAuthContext()
  
  // Mock data - replace with real data from your database
  const stats = [
    {
      title: "Total Cars",
      value: "156",
      icon: Car,
      description: "Active inventory",
    },
    {
      title: "Total Sales",
      value: "$2.4M",
      icon: DollarSign,
      description: "This month",
    },
    {
      title: "Sales Staff",
      value: "12",
      icon: UserCheck,
      description: "Active employees",
    },
    {
      title: "Customers",
      value: "1,234",
      icon: Users,
      description: "Registered users",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {user?.full_name || 'User'}!
        </h1>
        <p className="text-muted-foreground mt-2">
          Here's your car management system overview
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-card-foreground">New car added: Toyota Camry 2024</span>
                <span className="text-xs text-muted-foreground">2 hours ago</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-card-foreground">Sale completed: Honda Civic</span>
                <span className="text-xs text-muted-foreground">4 hours ago</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-card-foreground">New customer registered</span>
                <span className="text-xs text-muted-foreground">6 hours ago</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-card-foreground">Top Selling Models</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-card-foreground">Toyota Camry</span>
                <span className="text-sm font-medium text-card-foreground">23 sold</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-card-foreground">Honda Civic</span>
                <span className="text-sm font-medium text-card-foreground">18 sold</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-card-foreground">Ford F-150</span>
                <span className="text-sm font-medium text-card-foreground">15 sold</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}