import React, { useState, useEffect } from "react";
import {
  Card,
  Row,
  Col,
  Space,
  Typography,
  Progress,
  List,
  Avatar,
  Tag,
  Button,
  Statistic,
  Badge,
  Alert,
  Table,
  Select,
  DatePicker,
} from "antd";
import {
  AlertOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  BankOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  EyeOutlined,
  SyncOutlined,
  DownloadOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  UserOutlined,
  StarOutlined,
  BugOutlined,
  CarOutlined,
  ThunderboltOutlined,
  HeartOutlined,
  BuildOutlined,
} from "@ant-design/icons";
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import {
  StatsSkeleton,
  ChartSkeleton,
  TableSkeleton,
} from "../../components/ui/Skeleton";
import Toast from "../../components/ui/Toast";
import "./CivicDashboard.css";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

// Define types locally since they're not imported
interface DashboardStats {
  totalIssues: number;
  pendingIssues: number;
  resolvedIssues: number;
  criticalIssues: number;
  totalCitizens: number;
  activeDepartments: number;
  averageResolutionTime: number;
  citizenSatisfactionRating: number;
  issuesByCategory: Array<{
    category: string;
    count: number;
    color: string;
  }>;
  issuesByStatus: Array<{
    status: string;
    count: number;
    color: string;
  }>;
  recentIssues: any[];
  departmentPerformance: Array<{
    departmentId: string;
    name: string;
    totalIssues: number;
    resolvedIssues: number;
    avgResolutionTime: number;
    rating: number;
  }>;
}

// Mock data for civic issues dashboard
const dashboardStats: DashboardStats = {
  totalIssues: 2847,
  pendingIssues: 342,
  resolvedIssues: 2234,
  criticalIssues: 23,
  totalCitizens: 15673,
  activeDepartments: 12,
  averageResolutionTime: 72, // hours
  citizenSatisfactionRating: 4.2,
  issuesByCategory: [
    {
      category: "road_and_transport",
      count: 687,
      color: "#FF6B35",
    },
    { category: "water_supply", count: 523, color: "#2563eb" },
    { category: "electricity", count: 412, color: "#f59e0b" },
    { category: "sanitation", count: 345, color: "#16a34a" },
    {
      category: "street_lighting",
      count: 278,
      color: "#8b5cf6",
    },
    {
      category: "public_health",
      count: 234,
      color: "#ef4444",
    },
    { category: "drainage", count: 198, color: "#06b6d4" },
    { category: "environment", count: 170, color: "#84cc16" },
  ],
  issuesByStatus: [
    { status: "submitted", count: 156, color: "#94a3b8" },
    { status: "acknowledged", count: 89, color: "#3b82f6" },
    { status: "in_progress", count: 97, color: "#f59e0b" },
    { status: "resolved", count: 2234, color: "#22c55e" },
    { status: "closed", count: 248, color: "#64748b" },
    { status: "rejected", count: 23, color: "#ef4444" },
  ],
  recentIssues: [],
  departmentPerformance: [
    {
      departmentId: "1",
      name: "Public Works Department",
      totalIssues: 687,
      resolvedIssues: 623,
      avgResolutionTime: 68,
      rating: 4.5,
    },
    {
      departmentId: "2",
      name: "Water Supply Department",
      totalIssues: 523,
      resolvedIssues: 487,
      avgResolutionTime: 45,
      rating: 4.8,
    },
    {
      departmentId: "3",
      name: "Electricity Board",
      totalIssues: 412,
      resolvedIssues: 389,
      avgResolutionTime: 52,
      rating: 4.3,
    },
    {
      departmentId: "4",
      name: "Sanitation Department",
      totalIssues: 345,
      resolvedIssues: 312,
      avgResolutionTime: 38,
      rating: 4.6,
    },
  ],
};

const trendData = [
  { name: "Jan", submitted: 245, resolved: 198, pending: 47 },
  { name: "Feb", submitted: 312, resolved: 267, pending: 45 },
  { name: "Mar", submitted: 289, resolved: 241, pending: 48 },
  { name: "Apr", submitted: 367, resolved: 334, pending: 33 },
  { name: "May", submitted: 298, resolved: 278, pending: 20 },
  { name: "Jun", submitted: 334, resolved: 298, pending: 36 },
];

const recentIssues = [
  {
    id: "CIV2024001",
    title: "Pothole on Main Street near City Hall",
    category: "road_and_transport",
    priority: "high",
    status: "acknowledged",
    citizen: "राम प्रकाश शर्मा",
    location: "Main Street, Ward 12, Mumbai",
    submissionDate: "2024-01-15T10:30:00Z",
    department: "Public Works Department",
  },
  {
    id: "CIV2024002",
    title: "Water leakage in residential area",
    category: "water_supply",
    priority: "critical",
    status: "in_progress",
    citizen: "सुनीता देवी",
    location: "Sector 15, New Delhi",
    submissionDate: "2024-01-15T09:15:00Z",
    department: "Water Supply Department",
  },
  {
    id: "CIV2024003",
    title: "Street lights not working",
    category: "street_lighting",
    priority: "medium",
    status: "submitted",
    citizen: "अमित कुमार",
    location: "MG Road, Pune",
    submissionDate: "2024-01-15T08:45:00Z",
    department: "Electricity Board",
  },
];

const categoryIcons = {
  road_and_transport: <CarOutlined />,
  water_supply: <ThunderboltOutlined />,
  electricity: <ThunderboltOutlined />,
  sanitation: <BuildOutlined />,
  public_health: <HeartOutlined />,
  environment: <BuildOutlined />,
  street_lighting: <ThunderboltOutlined />,
  drainage: <BuildOutlined />,
  other: <BugOutlined />,
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "critical":
      return "#ef4444";
    case "high":
      return "#f59e0b";
    case "medium":
      return "#3b82f6";
    case "low":
      return "#22c55e";
    default:
      return "#94a3b8";
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "resolved":
      return "success";
    case "in_progress":
      return "processing";
    case "acknowledged":
      return "default";
    case "submitted":
      return "warning";
    case "closed":
      return "default";
    case "rejected":
      return "error";
    default:
      return "default";
  }
};

const CivicDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("7d");
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleExport = () => {
    Toast.success("Export started", "Civic issues data is being exported...");
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Toast.success("Data refreshed", "Dashboard data has been updated");
    }, 1000);
  };

  const quickActions = [
    {
      title: "View All Issues",
      description: "Browse and manage civic issues",
      icon: <AlertOutlined />,
      onClick: () => (window.location.href = "/issues"),
    },
    {
      title: "Citizens",
      description: "Manage citizen accounts",
      icon: <TeamOutlined />,
      onClick: () => (window.location.href = "/citizens"),
    },
    {
      title: "Departments",
      description: "Monitor department performance",
      icon: <BankOutlined />,
      onClick: () => (window.location.href = "/departments"),
    },
    {
      title: "Geographic View",
      description: "View issues on map",
      icon: <EnvironmentOutlined />,
      onClick: () => (window.location.href = "/map"),
    },
  ];

  if (loading) {
    return (
      <div style={{ padding: "24px" }}>
        <StatsSkeleton count={4} />
        <div style={{ marginTop: "24px" }}>
          <Row gutter={[24, 24]}>
            <Col span={16}>
              <ChartSkeleton height={300} />
            </Col>
            <Col span={8}>
              <ChartSkeleton height={300} />
            </Col>
          </Row>
        </div>
        <div style={{ marginTop: "24px" }}>
          <TableSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div
      className="civic-dashboard animate-fade-in"
      style={{ padding: 24 }}
    >
      {/* Header */}
      <div style={{ marginBottom: 32 }} className="animate-slide-up">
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
              style={{ margin: 0, marginBottom: 8 }}
            >
              समाधान Dashboard
            </Title>
            <Text type="secondary" style={{ fontSize: 16 }}>
              नागरिक शिकायत प्रबंधन सिस्टम • Civic Issue Management System
            </Text>
          </div>
          <Space>
            <RangePicker />
            <Select
              value={selectedCategory}
              onChange={setSelectedCategory}
              style={{ width: 150 }}
              placeholder="Filter by category"
            >
              <Select.Option value="all">All Categories</Select.Option>
              {dashboardStats.issuesByCategory.map((item) => (
                <Select.Option key={item.category} value={item.category}>
                  {item.category
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (l) => l.toUpperCase())}
                </Select.Option>
              ))}
            </Select>
            <Button icon={<SyncOutlined />} type="text" onClick={handleRefresh}>
              Refresh
            </Button>
            <Button
              icon={<DownloadOutlined />}
              type="primary"
              onClick={handleExport}
            >
              Export
            </Button>
          </Space>
        </div>
      </div>

      {/* Critical Issues Alert */}
      {dashboardStats.criticalIssues > 0 && (
        <Alert
          message={`${dashboardStats.criticalIssues} Critical Issues Require Immediate Attention`}
          description="These issues have been marked as critical priority and need urgent resolution."
          type="error"
          showIcon
          action={
            <Button
              size="small"
              danger
              onClick={() => (window.location.href = "/issues?priority=critical")}
            >
              View Critical Issues
            </Button>
          }
          style={{ marginBottom: 24 }}
          className="animate-fade-in"
        />
      )}

      {/* Stats Cards */}
      <Row gutter={[24, 24]} style={{ marginBottom: 32 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stats-card animate-scale-in">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                className="stats-icon"
                style={{
                  background: "#e6f7ff",
                  color: "#1890ff",
                  padding: '12px',
                  borderRadius: '8px'
                }}
              >
                <AlertOutlined style={{ fontSize: '20px' }} />
              </div>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '4px' }}>
                  {dashboardStats.totalIssues.toLocaleString()}
                </div>
                <div style={{ color: '#666', fontSize: '14px' }}>कुल शिकायतें • Total Issues</div>
                <div style={{ color: '#52c41a', fontSize: '12px', marginTop: '4px' }}>
                  <ArrowUpOutlined /> 12% from last month
                </div>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card className="stats-card animate-scale-in" style={{ animationDelay: "0.1s" }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                className="stats-icon"
                style={{
                  background: "#fef3c7",
                  color: "#f59e0b",
                  padding: '12px',
                  borderRadius: '8px'
                }}
              >
                <ClockCircleOutlined style={{ fontSize: '20px' }} />
              </div>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '4px' }}>
                  {dashboardStats.pendingIssues.toLocaleString()}
                </div>
                <div style={{ color: '#666', fontSize: '14px' }}>लंबित शिकायतें • Pending Issues</div>
                <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                  <ArrowDownOutlined /> 8% from last month
                </div>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card className="stats-card animate-scale-in" style={{ animationDelay: "0.2s" }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                className="stats-icon"
                style={{
                  background: "#dcfce7",
                  color: "#22c55e",
                  padding: '12px',
                  borderRadius: '8px'
                }}
              >
                <CheckCircleOutlined style={{ fontSize: '20px' }} />
              </div>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '4px' }}>
                  {dashboardStats.resolvedIssues.toLocaleString()}
                </div>
                <div style={{ color: '#666', fontSize: '14px' }}>हल की गई • Resolved Issues</div>
                <div style={{ color: '#22c55e', fontSize: '12px', marginTop: '4px' }}>
                  <ArrowUpOutlined /> 15% from last month
                </div>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card className="stats-card animate-scale-in" style={{ animationDelay: "0.3s" }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                className="stats-icon"
                style={{
                  background: "#dbeafe",
                  color: "#3b82f6",
                  padding: '12px',
                  borderRadius: '8px'
                }}
              >
                <TeamOutlined style={{ fontSize: '20px' }} />
              </div>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '4px' }}>
                  {dashboardStats.totalCitizens.toLocaleString()}
                </div>
                <div style={{ color: '#666', fontSize: '14px' }}>नागरिक • Citizens</div>
                <div style={{ color: '#22c55e', fontSize: '12px', marginTop: '4px' }}>
                  <ArrowUpOutlined /> 5% from last month
                </div>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Secondary Stats Row */}
      <Row gutter={[24, 24]} style={{ marginBottom: 32 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="औसत समाधान समय • Avg Resolution Time"
              value={dashboardStats.averageResolutionTime}
              suffix="hours"
              valueStyle={{ color: "#f59e0b" }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="नागरिक संतुष्टि • Citizen Satisfaction"
              value={dashboardStats.citizenSatisfactionRating}
              suffix="/ 5"
              precision={1}
              valueStyle={{ color: "#22c55e" }}
              prefix={<StarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="सक्रिय विभाग • Active Departments"
              value={dashboardStats.activeDepartments}
              valueStyle={{ color: "#3b82f6" }}
              prefix={<BankOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Charts Row */}
      <Row gutter={[24, 24]} style={{ marginBottom: "32px" }}>
        <Col xs={24} lg={16}>
          <Card
            title="शिकायत प्रवृत्ति • Issue Trends"
            className="dashboard-card animate-slide-up"
            extra={
              <Space>
                {["7d", "30d", "90d"].map((period) => (
                  <Button
                    key={period}
                    type={timeRange === period ? "primary" : "default"}
                    size="small"
                    onClick={() => setTimeRange(period)}
                  >
                    {period}
                  </Button>
                ))}
              </Space>
            }
          >
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorSubmitted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1890ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#1890ff" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#52c41a" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#52c41a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="submitted"
                  stroke="#1890ff"
                  fillOpacity={1}
                  fill="url(#colorSubmitted)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  stroke="#52c41a"
                  fillOpacity={1}
                  fill="url(#colorResolved)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title="श्रेणी के अनुसार • Issues by Category"
            className="dashboard-card animate-slide-up"
            style={{ animationDelay: "0.1s" }}
          >
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={dashboardStats.issuesByCategory.slice(0, 6)}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="count"
                >
                  {dashboardStats.issuesByCategory
                    .slice(0, 6)
                    .map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ marginTop: 16 }}>
              {dashboardStats.issuesByCategory.slice(0, 4).map((item) => (
                <div
                  key={item.category}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <Space>
                    <div
                      style={{
                        width: "12px",
                        height: "12px",
                        backgroundColor: item.color,
                        borderRadius: "50%",
                      }}
                    />
                    <Text style={{ fontSize: "12px" }}>
                      {item.category
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (l) => l.toUpperCase())}
                    </Text>
                  </Space>
                  <Text strong>{item.count}</Text>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Recent Issues and Quick Actions */}
      <Row gutter={[24, 24]} style={{ marginBottom: 32 }}>
        <Col xs={24} lg={16}>
          <Card
            title="हाल की शिकायतें • Recent Issues"
            className="dashboard-card animate-slide-up"
            extra={
              <Button
                type="link"
                size="small"
                onClick={() => (window.location.href = "/issues")}
              >
                View All
              </Button>
            }
          >
            <List
              itemLayout="horizontal"
              dataSource={recentIssues}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Button
                      key="view"
                      type="text"
                      size="small"
                      icon={<EyeOutlined />}
                      onClick={() => (window.location.href = `/issues/${item.id}`)}
                    >
                      View
                    </Button>,
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        style={{
                          backgroundColor: getPriorityColor(item.priority),
                          border: `2px solid ${getPriorityColor(item.priority)}30`,
                        }}
                        icon={
                          categoryIcons[
                            item.category as keyof typeof categoryIcons
                          ]
                        }
                      />
                    }
                    title={
                      <Space>
                        <Text strong>{item.title}</Text>
                        <Tag color={getStatusColor(item.status)}>
                          {item.status.replace("_", " ").toUpperCase()}
                        </Tag>
                        <Badge
                          color={getPriorityColor(item.priority)}
                          text={item.priority.toUpperCase()}
                        />
                      </Space>
                    }
                    description={
                      <Space direction="vertical" size={0}>
                        <Text type="secondary">
                          <UserOutlined /> {item.citizen}
                        </Text>
                        <Text type="secondary">
                          <EnvironmentOutlined /> {item.location}
                        </Text>
                        <Text type="secondary">
                          <BankOutlined /> {item.department}
                        </Text>
                        <Text
                          type="secondary"
                          style={{ fontSize: "12px" }}
                        >
                          <CalendarOutlined />{" "}
                          {new Date(item.submissionDate).toLocaleDateString(
                            "hi-IN"
                          )}
                        </Text>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title="त्वरित क्रियाएं • Quick Actions"
            className="dashboard-card animate-slide-up"
            style={{ animationDelay: "0.1s" }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {quickActions.map((action, index) => (
                <div
                  key={index}
                  onClick={action.onClick}
                  style={{
                    padding: 16,
                    border: "1px solid #d9d9d9",
                    borderRadius: 6,
                    cursor: "pointer",
                    transition: "all 0.2s",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#1890ff";
                    e.currentTarget.style.backgroundColor = "#f0f9ff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#d9d9d9";
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: 6,
                      backgroundColor: "#f0f9ff",
                      color: "#1890ff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {action.icon}
                  </div>
                  <div>
                    <Text strong style={{ display: "block" }}>
                      {action.title}
                    </Text>
                    <Text
                      type="secondary"
                      style={{ fontSize: 12 }}
                    >
                      {action.description}
                    </Text>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Department Performance */}
      <Card
        title="विभाग प्रदर्शन • Department Performance"
        className="dashboard-card animate-slide-up"
        style={{ animationDelay: "0.2s" }}
      >
        <Table
          dataSource={dashboardStats.departmentPerformance}
          pagination={false}
          columns={[
            {
              title: "Department",
              dataIndex: "name",
              key: "name",
              render: (text: string) => <Text strong>{text}</Text>,
            },
            {
              title: "Total Issues",
              dataIndex: "totalIssues",
              key: "totalIssues",
              align: "center" as const,
            },
            {
              title: "Resolved",
              dataIndex: "resolvedIssues",
              key: "resolvedIssues",
              align: "center" as const,
            },
            {
              title: "Resolution Rate",
              key: "resolutionRate",
              align: "center" as const,
              render: (_: any, record: any) => {
                const rate = (record.resolvedIssues / record.totalIssues) * 100;
                return (
                  <div>
                    <Progress
                      type="circle"
                      size={50}
                      percent={rate}
                      format={(percent) => `${percent?.toFixed(0)}%`}
                    />
                  </div>
                );
              },
            },
            {
              title: "Avg Resolution Time",
              dataIndex: "avgResolutionTime",
              key: "avgResolutionTime",
              align: "center" as const,
              render: (time: number) => `${time}h`,
            },
            {
              title: "Rating",
              dataIndex: "rating",
              key: "rating",
              align: "center" as const,
              render: (rating: number) => (
                <Space>
                  <StarOutlined style={{ color: "#faad14" }} />
                  <Text strong>{rating}</Text>
                </Space>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default CivicDashboard;
