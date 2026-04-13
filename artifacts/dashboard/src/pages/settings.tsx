import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function Settings() {
  return (
    <Layout>
      <div className="flex flex-col space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your account settings and preferences.</p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Update your personal information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" defaultValue="Admin User" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" defaultValue="admin@example.com" />
              </div>
              <Button>Save Changes</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preferences</CardTitle>
              <CardDescription>Manage your dashboard settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Appearance</h3>
                <div className="flex items-center gap-4">
                  <div className="rounded-md border-2 border-primary p-1">
                    <div className="h-24 w-32 rounded bg-background shadow-sm border border-border flex flex-col p-2 gap-2">
                      <div className="h-2 w-12 bg-primary rounded-sm" />
                      <div className="h-12 w-full bg-card rounded-sm border border-border" />
                    </div>
                  </div>
                  <div className="rounded-md border-2 border-transparent p-1 opacity-50 cursor-not-allowed">
                    <div className="h-24 w-32 rounded bg-white shadow-sm border border-gray-200 flex flex-col p-2 gap-2">
                      <div className="h-2 w-12 bg-blue-600 rounded-sm" />
                      <div className="h-12 w-full bg-gray-50 rounded-sm border border-gray-100" />
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">The Bloomberg Terminal theme is strictly enforced for maximum focus.</p>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-sm font-medium">Notifications</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Daily Digest</Label>
                      <p className="text-xs text-muted-foreground">Receive a daily summary of key metrics.</p>
                    </div>
                    <Button variant="outline" size="sm">Configure</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Alerts</Label>
                      <p className="text-xs text-muted-foreground">Get notified about significant drops in performance.</p>
                    </div>
                    <Button variant="outline" size="sm">Configure</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
