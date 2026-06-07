import { Routes, Route, Navigate } from "react-router-dom";

import PrivateRoute from "./PrivateRoute";
import Login from "../pages/auth/Login";
import DocumentTrash from "../pages/documents/DocumentTrash";
import Profile from "../pages/profile";

import Dashboard from "../pages/dashboard";

import MainLayout from "../layouts/MainLayout";

// DOCUMENTS
import DocumentUpload from "../pages/documents/DocumentUpload";
import DocumentList from "../pages/documents/DocumentList";

// CATEGORIES
import Categories from "../pages/categories";

// DEPARTMENTS
import DepartmentList from "../pages/departments/DepartmentList";

// USERS & PERMISSIONS
import UserList from "../pages/users";
import PermissionList from "../pages/permissions";

// PLAN
import UpgradePlan from "../pages/plans";

// SETTINGS
import Settings from "../pages/settings";

export default function AppRoutes() {
  return (
    <Routes>

      {/* AUTH */}
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/login" />} />

      {/* DASHBOARD */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <MainLayout><Dashboard /></MainLayout>
          </PrivateRoute>
        }
      />

      {/* DOCUMENTS */}
      <Route
        path="/documents"
        element={
          <PrivateRoute>
            <MainLayout><DocumentList /></MainLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/documents/upload"
        element={
          <PrivateRoute>
            <MainLayout><DocumentUpload /></MainLayout>
          </PrivateRoute>
        }
      />

      {/* CATEGORIES */}
      <Route
        path="/categories"
        element={
          <PrivateRoute>
            <MainLayout><Categories /></MainLayout>
          </PrivateRoute>
        }
      />

      {/* DEPARTMENTS */}
      <Route
        path="/departments"
        element={
          <PrivateRoute>
            <MainLayout><DepartmentList /></MainLayout>
          </PrivateRoute>
        }
      />

      {/* USERS */}
      <Route
        path="/users"
        element={
          <PrivateRoute>
            <MainLayout><UserList /></MainLayout>
          </PrivateRoute>
        }
      />

      {/* PERMISSIONS */}
      <Route
        path="/permissions"
        element={
          <PrivateRoute>
            <MainLayout><PermissionList /></MainLayout>
          </PrivateRoute>
        }
      />

      {/* UPGRADE PLAN */}
      <Route
        path="/upgrade"
        element={
          <PrivateRoute>
            <MainLayout><UpgradePlan /></MainLayout>
          </PrivateRoute>
        }
      />

      {/* TRASH */}
      <Route
        path="/documents/trash"
        element={
          <PrivateRoute>
            <MainLayout><DocumentTrash /></MainLayout>
          </PrivateRoute>
        }
      />

      {/* PROFILE */}
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <MainLayout><Profile /></MainLayout>
          </PrivateRoute>
        }
      />

      {/* SETTINGS */}
      <Route
        path="/settings"
        element={
          <PrivateRoute>
            <MainLayout><Settings /></MainLayout>
          </PrivateRoute>
        }
      />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/dashboard" />} />

    </Routes>
  );
}
