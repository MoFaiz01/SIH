import React, { useState, useEffect } from "react";
import {
  Space,
  Button,
  Tag,
  Avatar,
  Modal,
  Form,
  Input,
  Select,
  Typography,
  Row,
  Col,
} from "antd";
import {
  UserOutlined,
  PlusOutlined,
  DeleteOutlined,
  LockOutlined,
  UnlockOutlined,
  MailOutlined,
  PhoneOutlined,
  CalendarOutlined,
  TeamOutlined,
  CrownOutlined,
  ExclamationCircleOutlined,
  FilterOutlined,
  ReloadOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import DataTable from "../../components/ui/DataTable";
import Toast from "../../components/ui/Toast";
import { TableSkeleton } from "../../components/ui/Skeleton";
import "./UserManagement.css";

const { Title, Text } = Typography;
// const { TabPane } = Tabs; // Commented out as it's deprecated
const { confirm } = Modal;

interface User {
  key: string;
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "editor" | "viewer" | "moderator";
  status: "active" | "inactive" | "suspended";
  lastLogin: string;
  createdAt: string;
  avatar?: string;
  department: string;
  permissions: string[];
}

const mockUsers: User[] = [
  {
    key: "1",
    id: "USR001",
    name: "John Smith",
    email: "john.smith@company.com",
    phone: "+1 (555) 123-4567",
    role: "admin",
    status: "active",
    lastLogin: "2024-01-15 10:30",
    createdAt: "2023-06-15",
    department: "IT",
    permissions: ["read", "write", "delete", "manage_users"],
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face&auto=format",
  },
  {
    key: "2",
    id: "USR002",
    name: "Sarah Johnson",
    email: "sarah.johnson@company.com",
    phone: "+1 (555) 987-6543",
    role: "editor",
    status: "active",
    lastLogin: "2024-01-15 09:45",
    createdAt: "2023-08-22",
    department: "Marketing",
    permissions: ["read", "write"],
    avatar:
      "https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=32&h=32&fit=crop&crop=face&auto=format",
  },
  {
    key: "3",
    id: "USR003",
    name: "Mike Wilson",
    email: "mike.wilson@company.com",
    phone: "+1 (555) 456-7890",
    role: "viewer",
    status: "inactive",
    lastLogin: "2024-01-10 15:20",
    createdAt: "2023-11-05",
    department: "Sales",
    permissions: ["read"],
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face&auto=format",
  },
  {
    key: "4",
    id: "USR004",
    name: "Lisa Chen",
    email: "lisa.chen@company.com",
    phone: "+1 (555) 789-0123",
    role: "moderator",
    status: "suspended",
    lastLogin: "2024-01-12 14:15",
    createdAt: "2023-09-18",
    department: "Support",
    permissions: ["read", "write", "moderate"],
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face&auto=format",
  },
  {
    key: "5",
    id: "USR005",
    name: "David Brown",
    email: "david.brown@company.com",
    phone: "+1 (555) 234-5678",
    role: "editor",
    status: "active",
    lastLogin: "2024-01-14 16:30",
    createdAt: "2023-07-03",
    department: "HR",
    permissions: ["read", "write"],
  },
];

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  // const [selectedUsers, setSelectedUsers] = useState<string[]>([]); // Commented out unused state
  const [userModalVisible, setUserModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    // Simulate API call
    const timer = setTimeout(() => {
      setUsers(mockUsers);
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const getRoleColor = (role: string) => {
    const colors = {
      admin: "red",
      editor: "blue",
      moderator: "orange",
      viewer: "green",
    };
    return colors[role as keyof typeof colors] || "default";
  };

  const getStatusColor = (status: string) => {
    const colors = {
      active: "success",
      inactive: "default",
      suspended: "error",
    };
    return colors[status as keyof typeof colors] || "default";
  };

  const columns = [
    {
      title: "User",
      dataIndex: "name",
      key: "name",
      render: (text: string, record: User) => (
        <Space>
          <Avatar
            src={record.avatar}
            style={{ backgroundColor: "#1890ff" }}
          >
            {text.charAt(0)}
          </Avatar>
          <div>
            <Text strong>{text}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: "14px" }}>
              {record.id}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: "Contact",
      dataIndex: "email",
      key: "contact",
      render: (email: string, record: User) => (
        <div>
          <div style={{ marginBottom: "4px" }}>
            <MailOutlined
              style={{
                marginRight: "4px",
                color: "#8c8c8c",
              }}
            />
            <Text>{email}</Text>
          </div>
          <div>
            <PhoneOutlined
              style={{
                marginRight: "4px",
                color: "#8c8c8c",
              }}
            />
            <Text type="secondary">{record.phone}</Text>
          </div>
        </div>
      ),
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (role: string) => (
        <Tag
          color={getRoleColor(role)}
          icon={role === "admin" ? <CrownOutlined /> : <UserOutlined />}
        >
          {role.charAt(0).toUpperCase() + role.slice(1)}
        </Tag>
      ),
    },
    {
      title: "Department",
      dataIndex: "department",
      key: "department",
      render: (department: string) => <Tag>{department}</Tag>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {status === "active" && <UnlockOutlined />}
          {status === "inactive" && <LockOutlined />}
          {status === "suspended" && <ExclamationCircleOutlined />}{" "}
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Tag>
      ),
    },
    {
      title: "Last Login",
      dataIndex: "lastLogin",
      key: "lastLogin",
      render: (date: string) => (
        <Space>
          <CalendarOutlined style={{ color: "#8c8c8c" }} />
          <Text type="secondary">{date}</Text>
        </Space>
      ),
    },
  ];

  const handleCreateUser = () => {
    setEditingUser(null);
    form.resetFields();
    setUserModalVisible(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    form.setFieldsValue(user);
    setUserModalVisible(true);
  };

  const handleDeleteUser = (user: User) => {
    confirm({
      title: "Delete User",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete ${user.name}? This action cannot be undone.`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk() {
        setUsers(users.filter((u) => u.key !== user.key));
        Toast.success(
          "User deleted",
          `${user.name} has been deleted successfully`,
        );
      },
    });
  };

  const handleSuspendUser = (user: User) => {
    const newStatus = user.status === "suspended" ? "active" : "suspended";
    setUsers(
      users.map((u) =>
        u.key === user.key
          ? { ...u, status: newStatus as "active" | "inactive" | "suspended" }
          : u,
      ),
    );
    Toast.success(
      newStatus === "suspended" ? "User suspended" : "User activated",
      `${user.name} has been ${newStatus === "suspended" ? "suspended" : "activated"}`,
    );
  };

  const handleSubmitUser = async (values: any) => {
    try {
      if (editingUser) {
        // Update existing user
        setUsers(
          users.map((u) =>
            u.key === editingUser.key ? { ...editingUser, ...values } : u,
          ),
        );
        Toast.success(
          "User updated",
          "User information has been updated successfully",
        );
      } else {
        // Create new user
        const newUser: User = {
          key: `USR${Date.now()}`,
          id: `USR${(users.length + 1).toString().padStart(3, "0")}`,
          createdAt: new Date().toISOString().split("T")[0],
          lastLogin: "Never",
          permissions:
            values.role === "admin"
              ? ["read", "write", "delete", "manage_users"]
              : ["read"],
          ...values,
        };
        setUsers([...users, newUser]);
        Toast.success("User created", "New user has been created successfully");
      }
      setUserModalVisible(false);
      form.resetFields();
    } catch (error) {
      Toast.error("Error", "Failed to save user information");
    }
  };

  const handleBulkDelete = (selectedUsers: User[]) => {
    confirm({
      title: "Delete Multiple Users",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete ${selectedUsers.length} users? This action cannot be undone.`,
      okText: "Yes, Delete All",
      okType: "danger",
      cancelText: "Cancel",
      onOk() {
        const selectedKeys = selectedUsers.map((u) => u.key);
        setUsers(users.filter((u) => !selectedKeys.includes(u.key)));
        Toast.success(
          "Users deleted",
          `${selectedUsers.length} users have been deleted`,
        );
      },
    });
  };

  const handleBulkSuspend = (selectedUsers: User[]) => {
    const selectedKeys = selectedUsers.map((u) => u.key);
    setUsers(
      users.map((u) =>
        selectedKeys.includes(u.key)
          ? { ...u, status: "suspended" as const }
          : u,
      ),
    );
    Toast.success(
      "Users suspended",
      `${selectedUsers.length} users have been suspended`,
    );
  };

  const handleExport = () => {
    Toast.success("Export started", "User data is being exported to CSV...");
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setUsers([...mockUsers]);
      setLoading(false);
      Toast.success("Data refreshed", "User list has been updated");
    }, 1000);
  };

  const statsData = {
    totalUsers: users.length,
    activeUsers: users.filter((u) => u.status === "active").length,
    admins: users.filter((u) => u.role === "admin").length,
    suspendedUsers: users.filter((u) => u.status === "suspended").length,
  };

  if (loading) {
    return (
      <div style={{ padding: "24px" }}>
        <TableSkeleton />
      </div>
    );
  }

  return (
    <div
      className="user-management animate-fade-in"
      style={{ padding: "24px" }}
    >
      {/* Header */}
      <div className="animate-slide-up" style={{ marginBottom: "32px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <div>
            <Title
              level={1}
              style={{ margin: 0, marginBottom: "8px" }}
            >
              User Management
            </Title>
            <Text type="secondary" style={{ fontSize: "16px" }}>
              Manage users, roles, and permissions across your organization
            </Text>
          </div>
          <Space>
            <Button icon={<FilterOutlined />} type="text">
              Filter
            </Button>
            <Button
              icon={<ReloadOutlined />}
              type="text"
              onClick={handleRefresh}
            >
              Refresh
            </Button>
            <Button
              icon={<DownloadOutlined />}
              type="default"
              onClick={handleExport}
            >
              Export
            </Button>
            <Button
              icon={<PlusOutlined />}
              type="primary"
              onClick={handleCreateUser}
              className="animate-scale-in"
            >
              Add User
            </Button>
          </Space>
        </div>
      </div>

      {/* Stats Cards */}
      <Row gutter={[24, 16]} style={{ marginBottom: "32px" }}>
        <Col xs={24} sm={12} lg={6}>
          <div className="stats-card animate-scale-in">
            <div className="stats-icon">
              <TeamOutlined />
            </div>
            <div className="stats-value">{statsData.totalUsers}</div>
            <div className="stats-label">Total Users</div>
          </div>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <div
            className="stats-card animate-scale-in"
            style={{ animationDelay: "0.1s" }}
          >
            <div
              className="stats-icon"
              style={{
                background: "#f6ffed",
                color: "#52c41a",
              }}
            >
              <UnlockOutlined />
            </div>
            <div className="stats-value">{statsData.activeUsers}</div>
            <div className="stats-label">Active Users</div>
          </div>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <div
            className="stats-card animate-scale-in"
            style={{ animationDelay: "0.2s" }}
          >
            <div
              className="stats-icon"
              style={{
                background: "#fffbe6",
                color: "#faad14",
              }}
            >
              <CrownOutlined />
            </div>
            <div className="stats-value">{statsData.admins}</div>
            <div className="stats-label">Administrators</div>
          </div>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <div
            className="stats-card animate-scale-in"
            style={{ animationDelay: "0.3s" }}
          >
            <div
              className="stats-icon"
              style={{
                background: "#fff2f0",
                color: "#ff4d4f",
              }}
            >
              <LockOutlined />
            </div>
            <div className="stats-value">{statsData.suspendedUsers}</div>
            <div className="stats-label">Suspended</div>
          </div>
        </Col>
      </Row>

      {/* Users Table */}
      <DataTable
        title="All Users"
        subtitle={`${users.length} users in total`}
        data={users}
        columns={columns}
        searchable
        exportable
        selectable
        actions={{
          edit: handleEditUser,
          delete: handleDeleteUser,
          custom: [
            {
              label: "Suspend/Activate",
              icon: <LockOutlined />,
              onClick: handleSuspendUser,
            },
          ],
        }}
        bulkActions={[
          {
            label: "Delete Selected",
            icon: <DeleteOutlined />,
            onClick: handleBulkDelete,
            danger: true,
          },
          {
            label: "Suspend Selected",
            icon: <LockOutlined />,
            onClick: handleBulkSuspend,
          },
        ]}
        onRefresh={handleRefresh}
        onExport={handleExport}
        className="animate-slide-up"
        style={{ animationDelay: "0.1s" }}
      />

      {/* User Modal */}
      <Modal
        title={editingUser ? "Edit User" : "Create New User"}
        open={userModalVisible}
        onCancel={() => setUserModalVisible(false)}
        footer={null}
        width={600}
        className="modern-modal"
      >
        <Form
          form={form}
          onFinish={handleSubmitUser}
          layout="vertical"
          className="modern-form"
          style={{ marginTop: "var(--spacing-6)" }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Full Name"
                name="name"
                rules={[{ required: true, message: "Please enter full name" }]}
              >
                <Input placeholder="Enter full name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: "Please enter email" },
                  { type: "email", message: "Please enter valid email" },
                ]}
              >
                <Input placeholder="Enter email address" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Phone"
                name="phone"
                rules={[
                  { required: true, message: "Please enter phone number" },
                ]}
              >
                <Input placeholder="Enter phone number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Department"
                name="department"
                rules={[
                  { required: true, message: "Please select department" },
                ]}
              >
                <Select placeholder="Select department">
                  <Select.Option value="IT">IT</Select.Option>
                  <Select.Option value="Marketing">Marketing</Select.Option>
                  <Select.Option value="Sales">Sales</Select.Option>
                  <Select.Option value="Support">Support</Select.Option>
                  <Select.Option value="HR">HR</Select.Option>
                  <Select.Option value="Finance">Finance</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Role"
                name="role"
                rules={[{ required: true, message: "Please select role" }]}
              >
                <Select placeholder="Select role">
                  <Select.Option value="admin">Administrator</Select.Option>
                  <Select.Option value="editor">Editor</Select.Option>
                  <Select.Option value="moderator">Moderator</Select.Option>
                  <Select.Option value="viewer">Viewer</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Status"
                name="status"
                rules={[{ required: true, message: "Please select status" }]}
              >
                <Select placeholder="Select status">
                  <Select.Option value="active">Active</Select.Option>
                  <Select.Option value="inactive">Inactive</Select.Option>
                  <Select.Option value="suspended">Suspended</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ marginTop: "var(--spacing-6)", marginBottom: 0 }}>
            <Space style={{ width: "100%", justifyContent: "flex-end" }}>
              <Button onClick={() => setUserModalVisible(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit">
                {editingUser ? "Update User" : "Create User"}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManagement;
