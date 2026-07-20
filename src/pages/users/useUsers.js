import { useState } from "react";
import { toast } from "sonner";

// الدمي داتا
const initialUsers = [
  {
    id: 1,
    name: "أحمد العمري",
    email: "ahmed@mail.com",
    role: "مدير",
    status: "نشط",
  },
  {
    id: 2,
    name: "سارة الغامدي",
    email: "sara@mail.com",
    role: "محلل",
    status: "نشط",
  },
  {
    id: 3,
    name: "محمد القحطاني",
    email: "mohammed@mail.com",
    role: "مستخدم",
    status: "موقوف",
  },
  {
    id: 4,
    name: "نورة الشمري",
    email: "noura@mail.com",
    role: "محلل",
    status: "نشط",
  },
  {
    id: 5,
    name: "خالد الدوسري",
    email: "khalid@mail.com",
    role: "مستخدم",
    status: "نشط",
  },
];

//  الـ Hook
//  هذا  hook يستدعي في  صفحة المستخدمين بس
// src/hooks/ لو جان نستدعي ب أكثر من صفحة نحوله لـ
export function useUsers() {
  const [users, setUsers] = useState(initialUsers);
  const [deleteTarget, setDeleteTarget] = useState(null); // المستخدم اللي نريد نحذفه
  const [showAddModal, setShowAddModal] = useState(false);

  // ── إضافة ─────────────────────────────────────
  const addUser = (data) => {
    const newUser = { id: Date.now(), ...data, status: "نشط" };
    setUsers((prev) => [newUser, ...prev]);
    setShowAddModal(false);
    toast.success("تم إضافة المستخدم بنجاح");
  };

  // ── حذف
  const confirmDelete = (user) => setDeleteTarget(user);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteUser = () => {
    setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success("تم حذف المستخدم");
  };

  return {
    users,

    // Add
    showAddModal,
    setShowAddModal,
    addUser,

    // Delete
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteUser,
  };
}
