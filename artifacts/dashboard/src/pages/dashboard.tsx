import { Layout } from "@/components/layout/layout";
import { 
  useGetDashboardSummary, 
  useGetRevenueTrend, 
  useGetSalesByCategory, 
  useGetRecentActivity, 
  useGetTopProducts 
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowDown, ArrowUp, Activity, DollarSign, Package, ShoppingCart, Users, ArrowRightLeft, CreditCard } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

const formatCurrency = (val: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(val);
const formatNumber = (val: number) => new Intl.NumberFormat("en-US").format(val);

function MetricCard({ title, value, change, icon: Icon, isLoading }: any) {
  return (
    <Card className="border-border bg-card shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-[100px] mb-1" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
        {isLoading ? (
          <Skeleton className="h-4 w-[60px]" />
        ) : (
          <div className="flex items-center text-xs mt-1">
            <span className={cn(
              "flex items-center font-medium",
              change > 0 ? "text-emerald-500" : change < 0 ? "text-rose-500" : "text-muted-foreground"
            )}>
              {change > 0 ? <ArrowUp className="h-3 w-3 mr-1" /> : change < 0 ? <ArrowDown className="h-3 w-3 mr-1" /> : null}
              {Math.abs(change)}%
            </span>
            <span className="text-muted-foreground ml-2">vs last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RevenueChart({ data, isLoading }: any) {
  return (
    <Card className="col-span-1 lg:col-span-3">
      <CardHeader>
        <CardTitle>Revenue Trend</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-[300px] w-full" />
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `$${value / 1000}k`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--popover-foreground))' }}
                  itemStyle={{ color: 'hsl(var(--popover-foreground))' }}
                  formatter={(value: number) => [formatCurrency(value), ""]}
                />
                <Area type="monotone" dataKey="revenue" stroke="hsl(var(--chart-1))" fillOpacity={1} fill="url(#colorRevenue)" name="Revenue" strokeWidth={2} />
                <Area type="monotone" dataKey="profit" stroke="hsl(var(--chart-2))" fillOpacity={1} fill="url(#colorProfit)" name="Profit" strokeWidth={2} />
                <Area type="monotone" dataKey="expenses" stroke="hsl(var(--chart-3))" fillOpacity={0.1} fill="hsl(var(--chart-3))" name="Expenses" strokeWidth={2} strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CategoryChart({ data, isLoading }: any) {
  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle>Sales by Category</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-[300px] w-full" />
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="revenue"
                  nameKey="category"
                  stroke="none"
                >
                  {data?.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))' }}
                />
                <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: trend, isLoading: isLoadingTrend } = useGetRevenueTrend();
  const { data: categories, isLoading: isLoadingCategories } = useGetSalesByCategory();
  const { data: activity, isLoading: isLoadingActivity } = useGetRecentActivity();
  const { data: products, isLoading: isLoadingProducts } = useGetTopProducts();

  return (
    <Layout>
      <div className="flex flex-col space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your business performance.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <MetricCard title="Total Revenue" value={summary ? formatCurrency(summary.totalRevenue) : "$0"} change={summary?.revenueChange} icon={DollarSign} isLoading={isLoadingSummary} />
          <MetricCard title="Total Orders" value={summary ? formatNumber(summary.totalOrders) : "0"} change={summary?.ordersChange} icon={ShoppingCart} isLoading={isLoadingSummary} />
          <MetricCard title="Total Customers" value={summary ? formatNumber(summary.totalCustomers) : "0"} change={summary?.customersChange} icon={Users} isLoading={isLoadingSummary} />
          <MetricCard title="Avg Order Value" value={summary ? formatCurrency(summary.avgOrderValue) : "$0"} change={summary?.avgOrderValueChange} icon={CreditCard} isLoading={isLoadingSummary} />
          <MetricCard title="Conversion Rate" value={summary ? `${summary.conversionRate}%` : "0%"} change={summary?.conversionRateChange} icon={Activity} isLoading={isLoadingSummary} />
        </div>

        <div className="grid gap-4 grid-cols-1 lg:grid-cols-5">
          <RevenueChart data={trend} isLoading={isLoadingTrend} />
          <CategoryChart data={categories} isLoading={isLoadingCategories} />
        </div>

        <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingActivity ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : (
                <div className="space-y-4">
                  {activity?.map((item) => {
                    const icons = {
                      order: ShoppingCart,
                      customer: Users,
                      product: Package,
                      payment: DollarSign,
                      refund: ArrowRightLeft,
                    };
                    const Icon = icons[item.type as keyof typeof icons] || Activity;
                    return (
                      <div key={item.id} className="flex items-center gap-4">
                        <div className={cn(
                          "h-9 w-9 rounded-full flex items-center justify-center border",
                          item.status === 'success' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                          item.status === 'warning' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                          item.status === 'error' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' :
                          'bg-primary/10 text-primary border-primary/20'
                        )}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="text-sm font-medium leading-none">{item.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                          </p>
                        </div>
                        {item.amount && (
                          <div className="text-sm font-medium">
                            {formatCurrency(item.amount)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Products</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingProducts ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : (
                <div className="space-y-4">
                  {products?.map((product) => (
                    <div key={product.id} className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{product.name}</span>
                        <span className="text-xs text-muted-foreground">{product.category}</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-sm font-medium">{formatCurrency(product.revenue)}</span>
                        <span className="text-xs text-muted-foreground">{product.units} units</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
