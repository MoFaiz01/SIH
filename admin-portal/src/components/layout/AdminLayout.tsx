import React, { useState, useEffect } from "react";
import {
  Layout,
  Menu,
  Button,
  Dropdown,
  Avatar,
  Typography,
  Space,
  Badge,
  MenuProps,
  Divider,
  Tooltip,
  Input,
  Breadcrumb,
  Drawer,
  List,
  Empty,
} from "antd";
import {
  DashboardOutlined,
  FileTextOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  BarChartOutlined,
  TeamOutlined,
  BankOutlined,
  EnvironmentOutlined,
  SunOutlined,
  MoonOutlined,
  SearchOutlined,
  HomeOutlined,
  FolderOutlined,
  PieChartOutlined,
  UsergroupAddOutlined,
  DatabaseOutlined,
  SafetyOutlined,
  ExperimentOutlined,
  GlobalOutlined,
  IssuesCloseOutlined,
  AuditOutlined,
  ContactsOutlined,
  ShopOutlined,
  AlertOutlined,
  CarOutlined,
  BugOutlined,
  ToolOutlined,
  HeartOutlined,
  BuildOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import authService, { tokenManager } from "../../services/auth";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const AdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(window.innerWidth < 768 ? true : false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);
  const [notificationDrawer, setNotificationDrawer] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredMenuItem, setHoveredMenuItem] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = tokenManager.getUser();

  // Mock notifications data
  const notifications = [
    {
      id: 1,
      title: "New user registration",
      message: "5 new users registered today",
      type: "info",
      time: "2 minutes ago",
      unread: true,
    },
    {
      id: 2,
      title: "System update completed",
      message: "All systems are running normally",
      type: "success",
      time: "1 hour ago",
      unread: true,
    },
    {
      id: 3,
      title: "Backup completed",
      message: "Daily backup completed successfully",
      type: "success",
      time: "3 hours ago",
      unread: false,
    },
  ];

  // Handle window resize and theme persistence
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile !== isMobile) {
        setCollapsed(mobile);
      }
    };

    // Load saved theme preference
    const savedTheme = localStorage.getItem("adminTheme");
    if (savedTheme === "dark") {
      setIsDarkMode(true);
      document.body.classList.add("dark-theme");
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isMobile]);

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem("adminTheme", newTheme ? "dark" : "light");

    if (newTheme) {
      document.body.classList.add("dark-theme");
    } else {
      document.body.classList.remove("dark-theme");
    }
  };

  const handleLogout = () => {
    authService.logout();
  };

  const userMenuItems: MenuProps["items"] = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Profile",
      onClick: () => navigate("/profile"),
    },
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: "Settings",
      onClick: () => navigate("/settings"),
    },
    {
      type: "divider",
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      onClick: handleLogout,
    },
  ];

  const menuItems: MenuProps["items"] = [
    {
      key: "/dashboard",
      icon: <DashboardOutlined />,
      label: "Dashboard",
      onClick: () => navigate("/dashboard"),
    },
    {
      key: "issues",
      icon: <IssuesCloseOutlined />,
      label: "Issue Management",
      children: [
        {
          key: "/issues",
          icon: <AlertOutlined />,
          label: "All Issues",
          onClick: () => navigate("/issues"),
        },
        {
          key: "/issues/pending",
          icon: <BugOutlined />,
          label: "Pending Issues",
          onClick: () => navigate("/issues/pending"),
        },
        {
          key: "/issues/categories",
          icon: <FolderOutlined />,
          label: "Categories",
          onClick: () => navigate("/issues/categories"),
        },
      ],
    },
    {
      key: "citizens",
      icon: <ContactsOutlined />,
      label: "Citizen Management",
      children: [
        {
          key: "/citizens",
          icon: <TeamOutlined />,
          label: "All Citizens",
          onClick: () => navigate("/citizens"),
        },
        {
          key: "/citizens/verification",
          icon: <SafetyOutlined />,
          label: "Verification Requests",
          onClick: () => navigate("/citizens/verification"),
        },
      ],
    },
    {
      key: "departments",
      icon: <BankOutlined />,
      label: "Department Management",
      children: [
        {
          key: "/departments",
          icon: <ShopOutlined />,
          label: "All Departments",
          onClick: () => navigate("/departments"),
        },
        {
          key: "/departments/officers",
          icon: <UserOutlined />,
          label: "Officers",
          onClick: () => navigate("/departments/officers"),
        },
        {
          key: "/departments/performance",
          icon: <BarChartOutlined />,
          label: "Performance",
          onClick: () => navigate("/departments/performance"),
        },
      ],
    },
    {
      key: "services",
      icon: <ToolOutlined />,
      label: "Public Services",
      children: [
        {
          key: "/services/road-transport",
          icon: <CarOutlined />,
          label: "Roads & Transport",
          onClick: () => navigate("/services/road-transport"),
        },
        {
          key: "/services/utilities",
          icon: <ThunderboltOutlined />,
          label: "Water & Electricity",
          onClick: () => navigate("/services/utilities"),
        },
        {
          key: "/services/health",
          icon: <HeartOutlined />,
          label: "Public Health",
          onClick: () => navigate("/services/health"),
        },
        {
          key: "/services/infrastructure",
          icon: <BuildOutlined />,
          label: "Infrastructure",
          onClick: () => navigate("/services/infrastructure"),
        },
      ],
    },
    {
      key: "/map",
      icon: <EnvironmentOutlined />,
      label: "Geographic View",
      onClick: () => navigate("/map"),
    },
    {
      key: "analytics",
      icon: <PieChartOutlined />,
      label: "Analytics & Reports",
      children: [
        {
          key: "/analytics",
          icon: <BarChartOutlined />,
          label: "Analytics Dashboard",
          onClick: () => navigate("/analytics"),
        },
        {
          key: "/reports",
          icon: <FileTextOutlined />,
          label: "Issue Reports",
          onClick: () => navigate("/reports"),
        },
        {
          key: "/reports/performance",
          icon: <AuditOutlined />,
          label: "Performance Reports",
          onClick: () => navigate("/reports/performance"),
        },
      ],
    },
    {
      key: "system",
      icon: <DatabaseOutlined />,
      label: "System Administration",
      children: [
        {
          key: "/users",
          icon: <UsergroupAddOutlined />,
          label: "Admin Users",
          onClick: () => navigate("/users"),
        },
        {
          key: "/system/logs",
          icon: <ExperimentOutlined />,
          label: "Activity Logs",
          onClick: () => navigate("/system/logs"),
        },
        {
          key: "/settings",
          icon: <SettingOutlined />,
          label: "System Settings",
          onClick: () => navigate("/settings"),
        },
      ],
    },
  ];

  // Breadcrumb generation
  const getBreadcrumbItems = () => {
    const pathSnippets = location.pathname.split("/").filter((i) => i);
    const breadcrumbItems = [
      {
        title: (
          <Space>
            <HomeOutlined />
            <span
              onClick={() => navigate("/dashboard")}
              style={{ cursor: "pointer" }}
            >
              Home
            </span>
          </Space>
        ),
      },
    ];

    pathSnippets.forEach((snippet, index) => {
      const url = `/${pathSnippets.slice(0, index + 1).join("/")}`;
      const isLast = index === pathSnippets.length - 1;

      breadcrumbItems.push({
        title: isLast ? (
          <span style={{ color: "var(--color-text-secondary)" }}>
            {snippet.charAt(0).toUpperCase() + snippet.slice(1)}
          </span>
        ) : (
          <span
            onClick={() => navigate(url)}
            style={{ cursor: "pointer", color: "var(--color-primary)" }}
          >
            {snippet.charAt(0).toUpperCase() + snippet.slice(1)}
          </span>
        ),
      });
    });

    return breadcrumbItems;
  };

  // Quick search functionality
  const quickSearchItems = [
    { title: "Dashboard", path: "/dashboard", icon: <DashboardOutlined /> },
    { title: "All Issues", path: "/issues", icon: <AlertOutlined /> },
    { title: "Citizens", path: "/citizens", icon: <TeamOutlined /> },
    { title: "Departments", path: "/departments", icon: <BankOutlined /> },
    { title: "Geographic View", path: "/map", icon: <EnvironmentOutlined /> },
    { title: "Reports", path: "/reports", icon: <FileTextOutlined /> },
    { title: "Analytics", path: "/analytics", icon: <BarChartOutlined /> },
    { title: "Settings", path: "/settings", icon: <SettingOutlined /> },
  ].filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const getSelectedKeys = () => {
    const pathname = location.pathname;
    if (pathname.startsWith("/issues")) return ["/issues"];
    if (pathname.startsWith("/citizens")) return ["/citizens"];
    if (pathname.startsWith("/departments")) return ["/departments"];
    if (pathname.startsWith("/services"))
      return pathname.includes("/") ? [pathname] : ["/services"];
    if (pathname.startsWith("/reports")) return ["/reports"];
    if (pathname.startsWith("/analytics")) return ["/analytics"];
    if (pathname.startsWith("/users")) return ["/users"];
    if (pathname.startsWith("/map")) return ["/map"];
    if (pathname.startsWith("/settings")) return ["/settings"];
    return ["/dashboard"];
  };

  return (
    <React.Fragment>
      <Layout className="animate-fade-in" style={{ minHeight: "100vh" }}>
        {/* Mobile Overlay */}
        {isMobile && !collapsed && (
          <div
            className="mobile-overlay animate-fade-in"
            onClick={() => setCollapsed(true)}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0, 0, 0, 0.5)",
              zIndex: 999,
            }}
          />
        )}

        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          breakpoint="lg"
          collapsedWidth={isMobile ? 0 : 80}
          className="animate-slide-up"
          style={{
            background: isDarkMode
              ? "var(--color-charcoal-dark)"
              : "var(--color-white)",
            boxShadow: isDarkMode ? "var(--shadow-lg)" : "var(--shadow-md)",
            position: isMobile ? "fixed" : "relative",
            left: 0,
            zIndex: isMobile ? 1000 : "auto",
            height: "100vh",
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            borderRight: `1px solid var(--color-gray-200)`,
          }}
          onBreakpoint={(broken) => {
            if (broken !== isMobile) {
              setCollapsed(broken);
            }
          }}
        >
          <div
            style={{
              height: "64px",
              display: "flex",
              alignItems: "center",
              justifyContent: collapsed ? "center" : "flex-start",
              padding: collapsed ? "0" : "0 var(--spacing-6)",
              borderBottom: `1px solid ${isDarkMode ? "var(--color-dark-border)" : "var(--color-gray-200)"}`,
              background: isDarkMode
                ? "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)"
                : "linear-gradient(135deg, #FF6B35 0%, #F7931E 50%, #138808 100%)",
              position: "relative",
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "48px",
                height: "48px",
                borderRadius: "var(--border-radius-full)",
                background: "rgba(255,255,255,0.25)",
                backdropFilter: "blur(12px)",
                marginRight: collapsed ? 0 : "var(--spacing-4)",
                border: "2px solid rgba(255,255,255,0.4)",
                boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
              }}
            >
              <GlobalOutlined
                style={{ color: "#fff", fontSize: "24px", fontWeight: "bold" }}
              />
            </div>
            {!collapsed && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  lineHeight: 1.2,
                }}
              >
                <Text
                  strong
                  style={{
                    fontSize: "22px",
                    color: "#fff",
                    fontWeight: "800",
                    textShadow: "0 1px 4px rgba(0,0,0,0.35)",
                    marginBottom: "4px",
                  }}
                >
                  समाधान Portal
                </Text>
                <Text
                  style={{
                    fontSize: "13px",
                    color: "rgba(255,255,255,0.95)",
                    fontWeight: "600",
                    letterSpacing: "0.6px",
                  }}
                >
                  नागरिक शिकायत प्रबंधन • Civic Issue Management
                </Text>
              </div>
            )}
          </div>

          <div
            style={{
              padding: "var(--spacing-4) var(--spacing-2)",
              borderBottom: `1px solid ${isDarkMode ? "var(--color-dark-border)" : "var(--color-gray-100)"}`,
            }}
          >
            {!collapsed && (
              <Text
                type="secondary"
                style={{
                  fontSize: "10px",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  paddingLeft: "var(--spacing-4)",
                  color: isDarkMode
                    ? "var(--color-dark-text-muted)"
                    : "var(--color-text-muted)",
                  fontWeight: "var(--font-weight-semibold)",
                }}
              >
                NAVIGATION
              </Text>
            )}
          </div>

          <Menu
            theme={isDarkMode ? "dark" : "light"}
            mode="inline"
            selectedKeys={getSelectedKeys()}
            items={menuItems}
            style={{
              borderRight: 0,
              background: "transparent",
              paddingTop: "8px",
            }}
            onMouseEnter={(e) => {
              const target = e.target as HTMLElement;
              const menuItem = target.closest('.ant-menu-item');
              if (menuItem) {
                const key = menuItem.getAttribute('data-menu-id');
                setHoveredMenuItem(key);
              }
            }}
            onMouseLeave={() => setHoveredMenuItem(null)}
          />

          {/* Bottom section for theme toggle */}
          <div
            style={{
              position: "absolute",
              bottom: "16px",
              left: "0",
              right: "0",
              padding: "0 16px",
            }}
          >
            {!collapsed && <Divider style={{ margin: "16px 0" }} />}
            <Tooltip
              title={
                isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"
              }
              placement="right"
            >
              <Button
                type="text"
                icon={isDarkMode ? <SunOutlined /> : <MoonOutlined />}
                onClick={toggleTheme}
                className="animate-scale-in"
                style={{
                  width: collapsed ? "48px" : "100%",
                  height: "40px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: collapsed ? "center" : "flex-start",
                  color: isDarkMode ? "#fff" : "#666",
                  animationDelay: "0.4s",
                }}
              >
                {!collapsed && (isDarkMode ? "Light Mode" : "Dark Mode")}
              </Button>
            </Tooltip>
          </div>
        </Sider>

        <Layout>
          <Header
            className="main-header animate-slide-down"
            style={{
              padding: "0 var(--spacing-6)",
              background: isDarkMode
                ? "var(--color-dark-bg-secondary)"
                : "var(--color-white)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              // Let CSS control header shadow depth via body.scrolled
              borderBottom: `1px solid ${isDarkMode ? "var(--color-dark-border)" : "var(--color-gray-200)"}`,
              height: "64px",
              marginLeft: !isMobile ? (collapsed ? 80 : 200) : 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                className="animate-scale-in"
                style={{
                  fontSize: "16px",
                  width: 40,
                  height: 40,
                  marginRight: "var(--spacing-4)",
                  color: isDarkMode
                    ? "var(--color-dark-text-primary)"
                    : "var(--color-text-primary)",
                  filter: "drop-shadow(0 0 1px rgba(0,0,0,0.2))",
                }}
              />

              {/* Breadcrumbs */}
              {!isMobile && (
                <Breadcrumb
                  items={getBreadcrumbItems()}
                  style={{
                    fontSize: "14px",
                    color: isDarkMode
                      ? "var(--color-dark-text-secondary)"
                      : "var(--color-text-secondary)",
                  }}
                />
              )}
            </div>

            <Space size="middle" style={{ alignItems: "center" }}>
              {/* Search */}
              <Tooltip title="Search (Ctrl+K)">
                <Button
                  type="text"
                  icon={<SearchOutlined />}
                  onClick={() => setSearchVisible(true)}
                  className="animate-scale-in"
                  style={{
                    color: isDarkMode
                      ? "var(--color-dark-text-primary)"
                      : "var(--color-text-primary)",
                    borderRadius: "var(--border-radius-md)",
                    width: 40,
                    height: 40,
                    animationDelay: "0.1s",
                  }}
                />
              </Tooltip>

              {/* Notifications */}
              <Tooltip title="Notifications">
                <Badge
                  count={notifications.filter((n) => n.unread).length}
                  size="small"
                  offset={[-2, 2]}
                >
                  <Button
                    type="text"
                    icon={<BellOutlined />}
                    onClick={() => setNotificationDrawer(true)}
                    className="animate-scale-in"
                    style={{
                      color: isDarkMode
                        ? "var(--color-dark-text-primary)"
                        : "var(--color-text-primary)",
                      borderRadius: "var(--border-radius-md)",
                      width: 40,
                      height: 40,
                      animationDelay: "0.2s",
                    }}
                  />
                </Badge>
              </Tooltip>

              <Dropdown
                menu={{ items: userMenuItems }}
                placement="bottomRight"
                arrow
                trigger={["click"]}
              >
                <div
                  className="animate-scale-in"
                  style={{
                    cursor: "pointer",
                    padding: "8px 12px",
                    borderRadius: "12px",
                    background: isDarkMode ? "#333" : "#f5f5f5",
                    transition: "all 0.3s ease",
                    border: `1px solid ${isDarkMode ? "#444" : "#e0e0e0"}`,
                    animationDelay: "0.3s",
                  }}
                >
                  <Space align="center">
                <Avatar
                  size={40}
                  icon={<UserOutlined />}
                  style={{
                    background:
                      "linear-gradient(135deg, var(--color-peacock-blue), var(--color-saffron))",
                    border: "2px solid #fff",
                    objectFit: "cover",
                  }}
                />
                    {!isMobile && (
                      <Space direction="vertical" size={0}>
                    <Text
                      strong
                      style={{
                        fontSize: "15px",
                        color: isDarkMode ? "#fff" : "#222",
                        lineHeight: 1.1,
                      }}
                    >
                      {currentUser?.full_name || "Admin User"}
                    </Text>
                    <Text type="secondary" style={{ fontSize: "13px", lineHeight: 1 }}>
                      {currentUser?.email}
                    </Text>
                      </Space>
                    )}
                  </Space>
                </div>
              </Dropdown>
            </Space>
          </Header>

          <Content
            className="main-content animate-fade-in"
            style={{
              margin: isMobile ? "var(--spacing-4)" : "var(--spacing-6)",
              padding: isMobile ? "var(--spacing-4)" : "var(--spacing-6)",
              minHeight: "calc(100vh - 128px)",
              background: isDarkMode
                ? "var(--color-dark-bg)"
                : "var(--color-background)",
              borderRadius: "var(--border-radius-lg)",
              transition: "all var(--transition-base)",
              position: "relative",
              overflow: "auto",
              marginLeft: !isMobile && !collapsed ? 200 : isMobile ? "var(--spacing-4)" : "var(--spacing-6)",
              animationDelay: "0.2s",
            }}
          >
            <Outlet />
          </Content>
        </Layout>

        {/* Search Drawer */}
        <Drawer
          title="Quick Search"
          placement="top"
          height={400}
          open={searchVisible}
          onClose={() => setSearchVisible(false)}
          className="animate-slide-down"
          styles={{
            body: { padding: 0 },
          }}
        >
          <div style={{ padding: "var(--spacing-4)" }}>
            <Input
              size="large"
              placeholder="Search pages, users, reports..."
              prefix={<SearchOutlined />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ marginBottom: "var(--spacing-4)" }}
              autoFocus
            />

            {quickSearchItems.length > 0 ? (
              <List
                dataSource={quickSearchItems}
                renderItem={(item) => (
                  <List.Item
                    style={{
                      cursor: "pointer",
                      padding: "var(--spacing-3) var(--spacing-4)",
                      borderRadius: "var(--border-radius-md)",
                      transition: "background-color var(--transition-fast)",
                    }}
                    onClick={() => {
                      navigate(item.path);
                      setSearchVisible(false);
                      setSearchQuery("");
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor =
                        "var(--color-gray-50)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    <Space>
                      {item.icon}
                      <span>{item.title}</span>
                    </Space>
                  </List.Item>
                )}
              />
            ) : searchQuery ? (
              <Empty description="No results found" />
            ) : (
              <div style={{ textAlign: "center", padding: "var(--spacing-8)" }}>
                <Text type="secondary">Start typing to search...</Text>
              </div>
            )}
          </div>
        </Drawer>

        {/* Notification Drawer */}
        <Drawer
          title={
            <Space>
              <BellOutlined />
              <span>Notifications</span>
              <Badge count={notifications.filter((n) => n.unread).length} />
            </Space>
          }
          placement="right"
          width={400}
          open={notificationDrawer}
          onClose={() => setNotificationDrawer(false)}
          className="animate-slide-left"
          extra={
            <Button type="link" size="small">
              Mark all as read
            </Button>
          }
        >
          <List
            dataSource={notifications}
            renderItem={(notification) => (
              <List.Item
                style={{
                  padding: "var(--spacing-4)",
                  backgroundColor: notification.unread
                    ? "var(--color-primary-50)"
                    : "transparent",
                  borderRadius: "var(--border-radius-md)",
                  marginBottom: "var(--spacing-2)",
                }}
              >
                <List.Item.Meta
                  title={
                    <Space>
                      <span
                        style={{ fontWeight: notification.unread ? 600 : 400 }}
                      >
                        {notification.title}
                      </span>
                      {notification.unread && (
                        <div
                          style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            backgroundColor: "var(--color-primary)",
                          }}
                        />
                      )}
                    </Space>
                  }
                  description={
                    <Space direction="vertical" size={1}>
                      <span>{notification.message}</span>
                      <Text type="secondary" style={{ fontSize: "12px" }}>
                        {notification.time}
                      </Text>
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        </Drawer>
      </Layout>
    </React.Fragment>
  );
};

export default AdminLayout;
