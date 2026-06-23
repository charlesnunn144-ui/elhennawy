"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AdminGuard } from "@/components/layout/AdminGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { LoadingPage } from "@/components/ui/Loading";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";

interface UserRecord {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: string;
  status: string;
  grade: string;
  courseType: string;
  createdAt: string;
  _count: { subscriptions: number; payments: number; loginHistory: number };
}

export default function AdminUsersPage() {
  const locale = useLocale();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const fetchUsers = () => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((data) => setUsers(data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleToggleStatus = async (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      const res = await fetch(`/api/admin/users/${userId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        toast.success(newStatus === "SUSPENDED" ? "تم إيقاف الحساب" : "تم تفعيل الحساب");
        fetchUsers();
      }
    } catch {
      toast.error("حدث خطأ");
    }
  };

  if (loading) return <LoadingPage />;

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.phone.includes(search)
  );

  return (
    <AdminGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
              <h1 className="text-3xl font-bold gradient-text">{t(locale, "admin.users")}</h1>
            </motion.div>

            <Input
              placeholder={`${t(locale, "common.search")}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="mb-4"
            />

            <div className="grid grid-cols-1 gap-2">
              {filteredUsers.map((user) => (
                <Card key={user.id}>
                  <CardContent className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold">
                        {user.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold truncate">{user.name}</p>
                        <p className="text-xs text-muted">{user.phone} {user.email && `| ${user.email}`}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={user.status === "ACTIVE" ? "success" : "error"}>{user.status}</Badge>
                      <Badge variant="info">{user.role}</Badge>
                      <Button size="sm" variant="ghost" onClick={() => { setSelectedUser(user); setShowDetails(true); }}>
                        {t(locale, "admin.userDetails")}
                      </Button>
                      <Button size="sm" variant={user.status === "ACTIVE" ? "danger" : "primary"} onClick={() => handleToggleStatus(user.id, user.status)}>
                        {user.status === "ACTIVE" ? t(locale, "admin.suspendUser") : t(locale, "admin.activateUser")}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </main>
        <Footer />

        <Modal isOpen={showDetails} onClose={() => setShowDetails(false)} size="lg">
          {selectedUser && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-2xl font-bold">
                  {selectedUser.name.charAt(0)}
                </div>
                <h3 className="text-xl font-bold mt-2">{selectedUser.name}</h3>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 rounded-xl glass">
                  <p className="text-muted">الهاتف</p>
                  <p className="font-medium">{selectedUser.phone}</p>
                </div>
                <div className="p-3 rounded-xl glass">
                  <p className="text-muted">البريد</p>
                  <p className="font-medium">{selectedUser.email || "-"}</p>
                </div>
                <div className="p-3 rounded-xl glass">
                  <p className="text-muted">الصف</p>
                  <p className="font-medium">{selectedUser.grade}</p>
                </div>
                <div className="p-3 rounded-xl glass">
                  <p className="text-muted">النوع</p>
                  <p className="font-medium">{selectedUser.courseType}</p>
                </div>
                <div className="p-3 rounded-xl glass">
                  <p className="text-muted">اشتراكات</p>
                  <p className="font-medium">{selectedUser._count.subscriptions}</p>
                </div>
                <div className="p-3 rounded-xl glass">
                  <p className="text-muted">مدفوعات</p>
                  <p className="font-medium">{selectedUser._count.payments}</p>
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </AdminGuard>
  );
}
