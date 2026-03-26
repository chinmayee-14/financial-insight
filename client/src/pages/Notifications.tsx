import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft, Bell, Settings, Trash2, CheckCircle2, AlertCircle, Zap } from "lucide-react";
import { useState } from "react";

export default function Notifications() {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: "deal",
      title: "Deal Won: Enterprise Package - TechNova India",
      message: "Raj Kumar closed the deal with TechNova India for $125,000",
      time: "5 minutes ago",
      read: false,
      icon: "🎉"
    },
    {
      id: 2,
      type: "meeting",
      title: "Upcoming Meeting",
      message: "You have a meeting with Priya Sharma in 30 minutes",
      time: "25 minutes ago",
      read: false,
      icon: "📅"
    },
    {
      id: 3,
      type: "task",
      title: "Task Reminder",
      message: "Follow up with Global Solutions Ltd regarding their proposal",
      time: "1 hour ago",
      read: true,
      icon: "✓"
    },
    {
      id: 4,
      type: "system",
      title: "Email Sequence Completed",
      message: "Your outreach sequence to 50 prospects has completed",
      time: "3 hours ago",
      read: true,
      icon: "📧"
    },
    {
      id: 5,
      type: "alert",
      title: "At-Risk Deal Alert",
      message: "The StartupHub India deal hasn't progressed in 14 days",
      time: "Yesterday",
      read: true,
      icon: "⚠️"
    },
    {
      id: 6,
      type: "report",
      title: "Weekly Report Ready",
      message: "Your weekly sales report from Analysis module is ready",
      time: "2 days ago",
      read: true,
      icon: "📊"
    },
    {
      id: 7,
      type: "integration",
      title: "Integration Connected",
      message: "Gmail sync has been successfully established",
      time: "3 days ago",
      read: true,
      icon: "🔗"
    }
  ]);

  const [filter, setFilter] = useState<"all" | "unread" | "alerts">("all");

  const markAsRead = (id: number) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const deleteNotification = (id: number) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const alerts = [
    { title: "Stalled Deals", count: 3, color: "text-orange-500", icon: AlertCircle },
    { title: "Overdue Tasks", count: 7, color: "text-red-500", icon: Zap },
    { title: "Upcoming Meetings", count: 12, color: "text-blue-500", icon: Bell },
    { title: "New Leads", count: 24, color: "text-green-500", icon: CheckCircle2 }
  ];

  const filteredNotifications = filter === "all" 
    ? notifications 
    : filter === "unread" 
    ? notifications.filter(n => !n.read)
    : notifications.filter(n => n.type === "alert");

  return (
    <div className="min-h-screen flex flex-col bg-background">
            <main className="flex-grow w-full px-4 md:px-6 lg:px-10 py-12">
        <div className="mb-8">
          <Link href="/">
            <a className="flex items-center gap-2 text-primary hover:text-primary/80 mb-6 font-semibold transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </a>
          </Link>
          <h1 className="text-4xl font-heading font-bold mb-2">Notifications & Alerts Center</h1>
          <p className="text-lg text-muted-foreground">Stay updated with real-time alerts from Sales Management, Analysis, Reporting, and Integrations</p>
        </div>

        {/* Alert Summary */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {alerts.map((alert, i) => (
            <Card key={i} className="hover:shadow-md transition-shadow cursor-pointer" data-testid={`card-alert-${i}`}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className={`text-3xl font-bold ${alert.color}`}>{alert.count}</p>
                    <p className="text-muted-foreground text-sm mt-2">{alert.title}</p>
                  </div>
                  <alert.icon className={`h-6 w-6 ${alert.color}/30`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Notification Controls */}
        <div className="flex gap-3 mb-8 flex-wrap">
          <Button 
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
            data-testid="button-filter-all"
          >
            All Notifications
          </Button>
          <Button 
            variant={filter === "unread" ? "default" : "outline"}
            onClick={() => setFilter("unread")}
            data-testid="button-filter-unread"
          >
            Unread ({notifications.filter(n => !n.read).length})
          </Button>
          <Button 
            variant={filter === "alerts" ? "default" : "outline"}
            onClick={() => setFilter("alerts")}
            data-testid="button-filter-alerts"
          >
            Alerts Only
          </Button>
          <Button 
            className="bg-primary hover:bg-primary/90 text-white ml-auto gap-2"
            onClick={markAllRead}
            data-testid="button-mark-all-read"
          >
            <CheckCircle2 className="h-4 w-4" />
            Mark All as Read
          </Button>
        </div>

        {/* Notifications List */}
        <div className="space-y-3 mb-12">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notif) => (
              <Card key={notif.id} className={`cursor-pointer transition-all hover:shadow-md ${notif.read ? 'opacity-75' : 'border-l-4 border-l-primary bg-primary/5'}`} data-testid={`notification-${notif.id}`}>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4 justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="text-2xl">{notif.icon}</div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{notif.title}</h3>
                        <p className="text-muted-foreground text-sm mt-1">{notif.message}</p>
                        <p className="text-xs text-muted-foreground mt-2">{notif.time}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!notif.read && (
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={() => markAsRead(notif.id)}
                          className="text-primary hover:bg-primary/10"
                          data-testid={`button-mark-read-${notif.id}`}
                        >
                          Mark Read
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => deleteNotification(notif.id)}
                        data-testid={`button-delete-notification-${notif.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="pt-12 pb-12 text-center">
                <Bell className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground">No notifications to display</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Alert Preferences */}
        <Card className="bg-secondary/5 border border-secondary/20">
          <CardContent className="pt-6">
            <h3 className="font-bold text-lg mb-4">Alert Preferences</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4" />
                <span>Email notifications for new deals</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4" />
                <span>SMS alerts for stalled deals</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4" />
                <span>Daily digest email</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4" />
                <span>Push notifications on mobile</span>
              </label>
            </div>
            <Button className="mt-6 bg-secondary hover:bg-secondary/90 text-white" data-testid="button-save-preferences">
              Save Preferences
            </Button>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
