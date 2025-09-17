import React, { useState, useEffect } from 'react';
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
  Timeline,
  Badge,
  Tooltip,
  Tabs,
  Alert,
  Table,
  Select,
  DatePicker,
} from 'antd';
import {
  AlertOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  TeamOutlined,
  BankOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  EyeOutlined,
  FilterOutlined,
  SyncOutlined,
  DownloadOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  UserOutlined,
  StarOutlined,
  BugOutlined,
  CarOutlined,
  ThunderboltOutlined,
  HeartOutlined,
  BuildOutlined,
} from '@ant-design/icons';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { StatsSkeleton, ChartSkeleton, TableSkeleton } from '../../components/ui/Skeleton';
import DataTable from '../../components/ui/DataTable';
import Toast from '../../components/ui/Toast';
import { CivicIssue, DashboardStats, IssueCategory } from '../../types/civic';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;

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
    { category: 'road_and_transport' as IssueCategory, count: 687, color: '#FF6B35' },
    { category: 'water_supply' as IssueCategory, count: 523, color: '#2563eb' },
    { category: 'electricity' as IssueCategory, count: 412, color: '#f59e0b' },
    { category: 'sanitation' as IssueCategory, count: 345, color: '#16a34a' },
    { category: 'street_lighting' as IssueCategory, count: 278, color: '#8b5cf6' },
    { category: 'public_health' as IssueCategory, count: 234, color: '#ef4444' },
    { category: 'drainage' as IssueCategory, count: 198, color: '#06b6d4' },
    { category: 'environment' as IssueCategory, count: 170, color: '#84cc16' },
  ],
  issuesByStatus: [
    { status: 'submitted', count: 156, color: '#94a3b8' },
    { status: 'acknowledged', count: 89, color: '#3b82f6' },
    { status: 'in_progress', count: 97, color: '#f59e0b' },
    { status: 'resolved', count: 2234, color: '#22c55e' },
    { status: 'closed', count: 248, color: '#64748b' },
    { status: 'rejected', count: 23, color: '#ef4444' },
  ],
  recentIssues: [],
  departmentPerformance: [
    { departmentId: '1', name: 'Public Works Department', totalIssues: 687, resolvedIssues: 623, avgResolutionTime: 68, rating: 4.5 },
    { departmentId: '2', name: 'Water Supply Department', totalIssues: 523, resolvedIssues: 487, avgResolutionTime: 45, rating: 4.8 },
    { departmentId: '3', name: 'Electricity Board', totalIssues: 412, resolvedIssues: 389, avgResolutionTime: 52, rating: 4.3 },
    { departmentId: '4', name: 'Sanitation Department', totalIssues: 345, resolvedIssues: 312, avgResolutionTime: 38, rating: 4.6 },
  ],
};

const trendData = [
  { name: 'Jan', submitted: 245, resolved: 198, pending: 47 },
  { name: 'Feb', submitted: 312, resolved: 267, pending: 45 },
  { name: 'Mar', submitted: 289, resolved: 241, pending: 48 },
  { name: 'Apr', submitted: 367, resolved: 334, pending: 33 },
  { name: 'May', submitted: 298, resolved: 278, pending: 20 },
  { name: 'Jun', submitted: 334, resolved: 298, pending: 36 },
];

const recentIssues = [
  {
    id: 'CIV2024001',
    title: 'Pothole on Main Street near City Hall',
    category: 'road_and_transport',
    priority: 'high',
    status: 'acknowledged',
    citizen: 'राम प्रकाश शर्मा',
    location: 'Main Street, Ward 12, Mumbai',
    submissionDate: '2024-01-15T10:30:00Z',
    department: 'Public Works Department',
  },
  {
    id: 'CIV2024002',
    title: 'Water leakage in residential area',
    category: 'water_supply',
    priority: 'critical',
    status: 'in_progress',
    citizen: 'सुनीता देवी',
    location: 'Sector 15, New Delhi',
    submissionDate: '2024-01-15T09:15:00Z',
    department: 'Water Supply Department',
  },
  {
    id: 'CIV2024003',
    title: 'Street lights not working',
    category: 'street_lighting',
    priority: 'medium',
    status: 'submitted',
    citizen: 'अमित कुमार',
    location: 'MG Road, Pune',
    submissionDate: '2024-01-15T08:45:00Z',
    department: 'Electricity Board',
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
    case 'critical': return '#ef4444';
    case 'high': return '#f59e0b';
    case 'medium': return '#3b82f6';
    case 'low': return '#22c55e';
    default: return '#94a3b8';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'resolved': return 'success';
    case 'in_progress': return 'processing';
    case 'acknowledged': return 'default';
    case 'submitted': return 'warning';
    case 'closed': return 'default';
    case 'rejected': return 'error';
    default: return 'default';
  }
};

const CivicDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleExport = () => {
    Toast.success('Export started', 'Civic issues data is being exported...');
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Toast.success('Data refreshed', 'Dashboard data has been updated');
    }, 1000);
  };

  const quickActions = [
    {
      title: 'View All Issues',
      description: 'Browse and manage civic issues',
      icon: <AlertOutlined />,
      onClick: () => window.location.href = '/issues',
    },
    {
      title: 'Citizens',
      description: 'Manage citizen accounts',
      icon: <TeamOutlined />,
      onClick: () => window.location.href = '/citizens',
    },
    {
      title: 'Departments',
      description: 'Monitor department performance',
      icon: <BankOutlined />,
      onClick: () => window.location.href = '/departments',
    },
    {
      title: 'Geographic View',
      description: 'View issues on map',
      icon: <EnvironmentOutlined />,
      onClick: () => window.location.href = '/map',
    },
  ];

  if (loading) {
    return (
      <div style={{ padding: 'var(--spacing-6)' }}>
        <StatsSkeleton count={4} />
        <div style={{ marginTop: 'var(--spacing-6)' }}>
          <Row gutter={[24, 24]}>
            <Col span={16}>
              <ChartSkeleton height={300} />
            </Col>
            <Col span={8}>
              <ChartSkeleton height={300} />
            </Col>
          </Row>
        </div>
        <div style={{ marginTop: 'var(--spacing-6)' }}>
          <TableSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="civic-dashboard animate-fade-in" style={{ padding: 'var(--spacing-6)' }}>
      {/* Header */}
      <div style={{ marginBottom: 'var(--spacing-8)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <Title level={1} style={{ margin: 0, marginBottom: 'var(--spacing-2)' }}>
              समाधान Dashboard
            </Title>
            <Text type="secondary" style={{ fontSize: 'var(--font-size-lg)' }}>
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
              {dashboardStats.issuesByCategory.map(item => (
                <Select.Option key={item.category} value={item.category}>
                  {item.category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </Select.Option>
              ))}
            </Select>
            <Button icon={<SyncOutlined />} type="text" onClick={handleRefresh}>
              Refresh
            </Button>
            <Button icon={<DownloadOutlined />} type="primary" onClick={handleExport}>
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
            <Button size="small" danger onClick={() => window.location.href = '/issues?priority=critical'}>
              View Critical Issues
            </Button>
          }
          style={{ marginBottom: 'var(--spacing-6)' }}
        />
      )}

      {/* Stats Cards */}
      <Row gutter={[24, 24]} style={{ marginBottom: 'var(--spacing-8)' }}>
        <Col xs={24} sm={12} lg={6}>
          <div className="stats-card animate-scale-in">
            <div className="stats-icon" style={{ background: 'var(--color-primary-50)', color: 'var(--color-primary)' }}>
              <AlertOutlined />
            </div>
            <div className="stats-value">{dashboardStats.totalIssues.toLocaleString()}</div>
            <div className="stats-label">कुल शिकायतें • Total Issues</div>
            <div className="stats-change positive">
              <ArrowUpOutlined />
              12% from last month
            </div>
          </div>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <div className="stats-card animate-scale-in" style={{ animationDelay: '0.1s' }}>
            <div className="stats-icon" style={{ background: 'var(--color-warning-50)', color: 'var(--color-warning)' }}>
              <ClockCircleOutlined />
            </div>
            <div className="stats-value">{dashboardStats.pendingIssues.toLocaleString()}</div>
            <div className="stats-label">लंबित शिकायतें • Pending Issues</div>
            <div className="stats-change negative">
              <ArrowDownOutlined />
              8% from last month
            </div>
          </div>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <div className="stats-card animate-scale-in" style={{ animationDelay: '0.2s' }}>
            <div className="stats-icon" style={{ background: 'var(--color-success-50)', color: 'var(--color-success)' }}>
              <CheckCircleOutlined />
            </div>
            <div className="stats-value">{dashboardStats.resolvedIssues.toLocaleString()}</div>
            <div className="stats-label">हल की गई • Resolved Issues</div>
            <div className="stats-change positive">
              <ArrowUpOutlined />
              15% from last month
            </div>
          </div>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <div className="stats-card animate-scale-in" style={{ animationDelay: '0.3s' }}>
            <div className="stats-icon" style={{ background: 'var(--color-error-50)', color: 'var(--color-error)' }}>
              <TeamOutlined />
            </div>
            <div className="stats-value">{dashboardStats.totalCitizens.toLocaleString()}</div>
            <div className="stats-label">नागरिक • Citizens</div>
            <div className="stats-change positive">
              <ArrowUpOutlined />
              5% from last month
            </div>
          </div>
        </Col>
      </Row>

      {/* Secondary Stats Row */}
      <Row gutter={[24, 24]} style={{ marginBottom: 'var(--spacing-8)' }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="औसत समाधान समय • Avg Resolution Time"
              value={dashboardStats.averageResolutionTime}
              suffix="hours"
              valueStyle={{ color: '#f59e0b' }}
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
              valueStyle={{ color: '#22c55e' }}
              prefix={<StarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="सक्रिय विभाग • Active Departments"
              value={dashboardStats.activeDepartments}
              valueStyle={{ color: '#3b82f6' }}
              prefix={<BankOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Charts Row */}
      <Row gutter={[24, 24]} style={{ marginBottom: 'var(--spacing-8)' }}>
        <Col xs={24} lg={16}>
          <Card
            title="शिकायत प्रवृत्ति • Issue Trends"
            className="dashboard-card animate-slide-up"
            extra={
              <Space>
                {['7d', '30d', '90d'].map((period) => (
                  <Button
                    key={period}
                    type={timeRange === period ? 'primary' : 'default'}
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
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-success)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--color-success)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-gray-200)" />
                <XAxis dataKey="name" stroke="var(--color-text-secondary)" />
                <YAxis stroke="var(--color-text-secondary)" />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-white)',
                    border: '1px solid var(--color-gray-200)',
                    borderRadius: 'var(--border-radius-md)',
                    boxShadow: 'var(--shadow-lg)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="submitted"
                  stroke="var(--color-primary)"
                  fillOpacity={1}
                  fill="url(#colorSubmitted)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  stroke="var(--color-success)"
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
            style={{ animationDelay: '0.1s' }}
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
                  {dashboardStats.issuesByCategory.slice(0, 6).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ marginTop: 'var(--spacing-4)' }}>
              {dashboardStats.issuesByCategory.slice(0, 4).map((item) => (
                <div
                  key={item.category}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 'var(--spacing-2)',
                  }}
                >
                  <Space>
                    <div
                      style={{
                        width: '12px',
                        height: '12px',
                        backgroundColor: item.color,
                        borderRadius: '50%',
                      }}
                    />
                    <Text style={{ fontSize: '12px' }}>
                      {item.category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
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
      <Row gutter={[24, 24]} style={{ marginBottom: 'var(--spacing-8)' }}>
        <Col xs={24} lg={16}>
          <Card
            title="हाल की शिकायतें • Recent Issues"
            className="dashboard-card animate-slide-up"
            extra={<Button type="link" size="small" onClick={() => window.location.href = '/issues'}>View All</Button>}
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
                      onClick={() => window.location.href = `/issues/${item.id}`}
                    >
                      View
                    </Button>
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        style={{
                          backgroundColor: getPriorityColor(item.priority),
                          border: `2px solid ${getPriorityColor(item.priority)}30`,
                        }}
                        icon={categoryIcons[item.category as keyof typeof categoryIcons]}
                      />
                    }
                    title={
                      <Space>
                        <Text strong>{item.title}</Text>
                        <Tag color={getStatusColor(item.status)}>
                          {item.status.replace('_', ' ').toUpperCase()}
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
                        <Text type="secondary" style={{ fontSize: 'var(--font-size-sm)' }}>
                          <CalendarOutlined /> {new Date(item.submissionDate).toLocaleDateString('hi-IN')}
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
            style={{ animationDelay: '0.1s' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)' }}>
              {quickActions.map((action, index) => (
                <div
                  key={index}
                  onClick={action.onClick}
                  style={{
                    padding: 'var(--spacing-4)',
                    border: '1px solid var(--color-gray-200)',
                    borderRadius: 'var(--border-radius-md)',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--spacing-3)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-primary)';
                    e.currentTarget.style.backgroundColor = 'var(--color-primary-50)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-gray-200)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: 'var(--border-radius-md)',
                      backgroundColor: 'var(--color-primary-50)',
                      color: 'var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {action.icon}
                  </div>
                  <div>
                    <Text strong style={{ display: 'block' }}>{action.title}</Text>
                    <Text type="secondary" style={{ fontSize: 'var(--font-size-sm)' }}>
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
        style={{ animationDelay: '0.2s' }}
      >
        <Table
          dataSource={dashboardStats.departmentPerformance}
          pagination={false}
          columns={[
            {
              title: 'Department',
              dataIndex: 'name',
              key: 'name',
              render: (text: string) => <Text strong>{text}</Text>,
            },
            {
              title: 'Total Issues',
              dataIndex: 'totalIssues',
              key: 'totalIssues',
              align: 'center',
            },
            {
              title: 'Resolved',
              dataIndex: 'resolvedIssues',
              key: 'resolvedIssues',
              align: 'center',
            },
            {
              title: 'Resolution Rate',
              key: 'resolutionRate',
              align: 'center',
              render: (_, record) => {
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
              title: 'Avg Resolution Time',
              dataIndex: 'avgResolutionTime',
              key: 'avgResolutionTime',
              align: 'center',
              render: (time: number) => `${time}h`,
            },
            {
              title: 'Rating',
              dataIndex: 'rating',
              key: 'rating',
              align: 'center',
              render: (rating: number) => (
                <Space>
                  <StarOutlined style={{ color: '#faad14' }} />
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