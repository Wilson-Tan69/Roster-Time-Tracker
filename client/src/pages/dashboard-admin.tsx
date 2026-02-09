import { useShifts } from "@/hooks/use-roster";
import { useSites, useUsers } from "@/hooks/use-admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Users, Clock, AlertTriangle, Briefcase } from "lucide-react";

export default function AdminDashboard() {
  const { list: users } = useUsers();
  const { list: sites } = useSites();
  // In a real app, we'd fetch stats endpoint. For now, we mock stats or derive them.
  
  const stats = [
    { title: "Active Staff", value: users.data?.length || 0, icon: Users, color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Sites Active", value: sites.data?.length || 0, icon: Briefcase, color: "text-purple-500", bg: "bg-purple-50" },
    { title: "Clocked In", value: "12", icon: Clock, color: "text-green-500", bg: "bg-green-50" },
    { title: "Late Arrivals", value: "3", icon: AlertTriangle, color: "text-orange-500", bg: "bg-orange-50" },
  ];

  const chartData = [
    { name: 'Mon', hours: 40 },
    { name: 'Tue', hours: 35 },
    { name: 'Wed', hours: 42 },
    { name: 'Thu', hours: 38 },
    { name: 'Fri', hours: 45 },
    { name: 'Sat', hours: 20 },
    { name: 'Sun', hours: 15 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white">Dashboard</h2>
        <p className="text-slate-500">Overview of roster and attendance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                <h3 className="text-3xl font-bold mt-2 text-slate-900">{stat.value}</h3>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Weekly Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12 }} 
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="hours" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Today's Coverage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {[1, 2, 3].map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">
                    JD
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900">John Doe</p>
                    <p className="text-xs text-slate-500">Main Street Pharmacy</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-mono bg-green-100 text-green-700 px-2 py-1 rounded">09:00 - 17:00</p>
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t border-slate-100">
                <p className="text-sm text-center text-slate-500">View full roster for details</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
