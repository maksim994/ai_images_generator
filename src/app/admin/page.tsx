"use client";

import { useState, useCallback, useEffect } from "react";

interface UserWithSpent {
  id: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: string;
  spentCredits: number;
}

export default function AdminPage() {
  const [users, setUsers] = useState<UserWithSpent[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formName, setFormName] = useState("");
  const [formRole, setFormRole] = useState<"user" | "admin">("user");
  const [formError, setFormError] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (res.ok && data.users) {
        setUsers(data.users);
      }
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setCreating(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formEmail.trim(),
          password: formPassword,
          name: formName.trim() || undefined,
          role: formRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Ошибка создания");
        return;
      }
      setFormEmail("");
      setFormPassword("");
      setFormName("");
      setFormRole("user");
      fetchUsers();
    } catch {
      setFormError("Ошибка создания");
    } finally {
      setCreating(false);
    }
  }

  async function handleImpersonate(userId: string) {
    try {
      const res = await fetch("/api/admin/impersonate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
        credentials: "include",
      });
      if (res.ok) {
        window.location.href = "/";
      }
    } catch {
      alert("Ошибка входа под пользователем");
    }
  }

  if (loading) {
    return (
      <div className="text-gray-500 animate-pulse">Загрузка пользователей...</div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Создать пользователя</h2>
        </div>
        <form onSubmit={handleCreateUser} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Пароль</label>
              <input
                type="password"
                value={formPassword}
                onChange={(e) => setFormPassword(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Имя</label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Роль</label>
              <select
                value={formRole}
                onChange={(e) => setFormRole(e.target.value as "user" | "admin")}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm"
              >
                <option value="user">Пользователь</option>
                <option value="admin">Админ</option>
              </select>
            </div>
          </div>
          {formError && (
            <p className="text-sm text-red-600">{formError}</p>
          )}
          <button
            type="submit"
            disabled={creating}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {creating ? "Создание..." : "Создать"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Пользователи</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Имя</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Роль</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Потрачено кредитов</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Создан</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-6 py-4 text-sm text-gray-900">{u.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{u.name || "—"}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      u.role === "admin" ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-700"
                    }`}>
                      {u.role === "admin" ? "admin" : "user"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {u.spentCredits.toLocaleString("ru-RU")}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(u.createdAt).toLocaleDateString("ru-RU")}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleImpersonate(u.id)}
                      className="text-sm font-medium text-blue-600 hover:text-blue-500"
                    >
                      Войти как
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {users.length === 0 && (
          <div className="p-8 text-center text-gray-500 text-sm">
            Нет пользователей
          </div>
        )}
      </section>
    </div>
  );
}
