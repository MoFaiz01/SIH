import React, { useState, useEffect, useCallback } from "react";
import {
  Table,
  Card,
  Button,
  Input,
  Select,
  Space,
  Tag,
  Avatar,
  Badge,
  Row,
  Col,
  Typography,
  Drawer,
  Descriptions,
  Image,
  Timeline,
  message,
  DatePicker,
  Statistic,
  Dropdown,
  MenuProps,
} from "antd";
import {
  SearchOutlined,
  FilterOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  ExportOutlined,
  ReloadOutlined,
  PlusOutlined,
  MoreOutlined,
  UserOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  SyncOutlined,
  FileTextOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import "./ReportsPage.css";

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface Report {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: "low" | "medium" | "high" | "critical";
  status: "pending" | "acknowledged" | "in_progress" | "resolved" | "rejected";
  location: string;
  coordinates: [number, number];
  images: string[];
  submittedBy: {
    name: string;
    email: string;
    avatar?: string;
  };
  assignedTo?: {
    name: string;
    department: string;
  };
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  estimatedResolution?: string;
}

const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    category: "",
    priority: "",
    dateRange: null as any,
  });

  // Indian civic reports data
  const mockReports: Report[] = [
    {
      id: "1",
      title:
        "Monsoon waterlogging at Silk Board Junction causing traffic chaos",
      description:
        "Heavy waterlogging during monsoon making roads impassable. Poor drainage system causing daily traffic jams lasting 2+ hours.",
      category: "Monsoon Drainage",
      priority: "critical",
      status: "in_progress",
      location: "Silk Board Junction, Bangalore",
      coordinates: [12.9172, 77.6226],
      images: [
        "https://via.placeholder.com/400x300?text=Bangalore+Waterlogging",
      ],
      submittedBy: {
        name: "Priya Sharma",
        email: "priya.sharma@gmail.com",
      },
      assignedTo: {
        name: "BBMP Engineering Team",
        department: "BBMP",
      },
      createdAt: "2024-01-15T10:30:00Z",
      updatedAt: "2024-01-16T14:20:00Z",
      estimatedResolution: "2024-01-20T17:00:00Z",
    },
    {
      id: "2",
      title: "Street light broken at Connaught Place Gate 2",
      description:
        "The street light near Gate 2 of Connaught Place has been broken for 3 days. Causing safety issues for pedestrians at night.",
      category: "Street Lighting",
      priority: "high",
      status: "pending",
      location: "Connaught Place, Gate 2, New Delhi",
      coordinates: [28.6315, 77.2167],
      images: ["https://via.placeholder.com/400x300?text=Delhi+Street+Light"],
      submittedBy: {
        name: "Amit Singh",
        email: "amit.singh@yahoo.com",
      },
      createdAt: "2024-01-14T08:15:00Z",
      updatedAt: "2024-01-14T08:15:00Z",
    },
    {
      id: "3",
      title: "Railway platform overcrowding at Dadar Station",
      description:
        "Severe overcrowding during peak hours at Dadar station platform. Safety concern for daily commuters during morning rush.",
      category: "Metro/Railway Issues",
      priority: "high",
      status: "acknowledged",
      location: "Dadar Railway Station, Mumbai",
      coordinates: [19.0186, 72.8428],
      images: [
        "https://via.placeholder.com/400x300?text=Mumbai+Railway+Platform",
      ],
      submittedBy: {
        name: "Rajesh Patel",
        email: "rajesh.patel@rediffmail.com",
      },
      assignedTo: {
        name: "Western Railway Authority",
        department: "Railway",
      },
      createdAt: "2024-01-13T07:45:00Z",
      updatedAt: "2024-01-14T11:30:00Z",
    },
    {
      id: "4",
      title: "Power outage in T. Nagar commercial area",
      description:
        "Frequent power cuts during summer affecting businesses and residents in T. Nagar commercial area for past week.",
      category: "Power Supply",
      priority: "high",
      status: "in_progress",
      location: "T. Nagar, Chennai",
      coordinates: [13.0418, 80.2341],
      images: ["https://via.placeholder.com/400x300?text=Chennai+Power+Outage"],
      submittedBy: {
        name: "Divya Krishnan",
        email: "divya.krishnan@gmail.com",
      },
      assignedTo: {
        name: "TNEB Chennai Division",
        department: "TNEB",
      },
      createdAt: "2024-01-12T15:30:00Z",
      updatedAt: "2024-01-14T09:15:00Z",
      estimatedResolution: "2024-01-17T18:00:00Z",
    },
    {
      id: "5",
      title: "Auto rickshaw overcharging at Pune Railway Station",
      description:
        "Auto rickshaw drivers near Pune Railway Station demanding fare above meter rates, causing inconvenience to passengers.",
      category: "Auto Rickshaw Issues",
      priority: "medium",
      status: "pending",
      location: "Pune Railway Station, Pune",
      coordinates: [18.5292, 73.8744],
      images: ["https://via.placeholder.com/400x300?text=Pune+Auto+Rickshaw"],
      submittedBy: {
        name: "Vikram Joshi",
        email: "vikram.joshi@gmail.com",
      },
      createdAt: "2024-01-11T16:20:00Z",
      updatedAt: "2024-01-11T16:20:00Z",
    },
    {
      id: "6",
      title: "Slum sanitation issue in Dharavi area",
      description:
        "Open sewage and lack of proper toilets in Dharavi area affecting public health and creating unhygienic conditions.",
      category: "Slum Development",
      priority: "critical",
      status: "resolved",
      location: "Dharavi, Mumbai",
      coordinates: [19.0427, 72.8569],
      images: [
        "https://via.placeholder.com/400x300?text=Mumbai+Slum+Sanitation",
      ],
      submittedBy: {
        name: "Anita Roy",
        email: "anita.roy@wipro.com",
      },
      assignedTo: {
        name: "BMC Health Department",
        department: "BMC",
      },
      createdAt: "2024-01-08T11:15:00Z",
      updatedAt: "2024-01-12T14:45:00Z",
      resolvedAt: "2024-01-12T14:45:00Z",
    },
  ];

  const loadReports = useCallback(async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setReports(mockReports);
      setLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    loadReports();
  }, [filters, loadReports]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "#faad14";
      case "acknowledged":
        return "#1890ff";
      case "in_progress":
        return "#722ed1";
      case "resolved":
        return "#52c41a";
      case "rejected":
        return "#f5222d";
      default:
        return "#d9d9d9";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "low":
        return "#52c41a";
      case "medium":
        return "#faad14";
      case "high":
        return "#fa8c16";
      case "critical":
        return "#f5222d";
      default:
        return "#d9d9d9";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <ClockCircleOutlined />;
      case "acknowledged":
        return <CheckCircleOutlined />;
      case "in_progress":
        return <SyncOutlined spin />;
      case "resolved":
        return <CheckCircleOutlined />;
      case "rejected":
        return <ExclamationCircleOutlined />;
      default:
        return <FileTextOutlined />;
    }
  };

  const handleStatusChange = async (reportId: string, newStatus: string) => {
    message.loading({ content: "Updating status...", key: "status" });
    // Simulate API call
    setTimeout(() => {
      setReports(
        reports.map((report) =>
          report.id === reportId
            ? {
                ...report,
                status: newStatus as any,
                updatedAt: new Date().toISOString(),
              }
            : report,
        ),
      );
      message.success({
        content: "Status updated successfully!",
        key: "status",
      });
    }, 1000);
  };

  const actionMenuItems = (record: Report): MenuProps["items"] => [
    {
      key: "view",
      label: "View Details",
      icon: <EyeOutlined />,
      onClick: () => {
        setSelectedReport(record);
        setDrawerVisible(true);
      },
    },
    {
      key: "edit",
      label: "Edit Report",
      icon: <EditOutlined />,
      onClick: () => message.info("Edit functionality coming soon!"),
    },
    {
      type: "divider",
    },
    {
      key: "delete",
      label: "Delete Report",
      icon: <DeleteOutlined />,
      danger: true,
      onClick: () => message.warning("Delete functionality coming soon!"),
    },
  ];

  const columns: ColumnsType<Report> = [
    {
      title: "Report",
      key: "report",
      width: 300,
      render: (_, record) => (
        <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
          <Avatar
            size={48}
            style={{
              backgroundColor: getStatusColor(record.status),
              flexShrink: 0,
            }}
            icon={getStatusIcon(record.status)}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontWeight: 600,
                marginBottom: "4px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {record.title}
            </div>
            <div
              style={{
                color: "#666",
                fontSize: "12px",
                marginBottom: "6px",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical" as any,
                overflow: "hidden",
              }}
            >
              {record.description}
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <Tag
                color={getPriorityColor(record.priority)}
                style={{ margin: 0, fontSize: "11px" }}
              >
                {record.priority.toUpperCase()}
              </Tag>
              <Tag color="blue" style={{ margin: 0, fontSize: "11px" }}>
                {record.category}
              </Tag>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Location",
      key: "location",
      width: 200,
      render: (_, record) => (
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <EnvironmentOutlined style={{ color: "#667eea" }} />
          <span style={{ color: "#666", fontSize: "13px" }}>
            {record.location}
          </span>
        </div>
      ),
    },
    {
      title: "Submitted By",
      key: "submittedBy",
      width: 180,
      render: (_, record) => (
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Avatar size={32} icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 500, fontSize: "13px" }}>
              {record.submittedBy.name}
            </div>
            <div style={{ color: "#666", fontSize: "11px" }}>
              {record.submittedBy.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Status",
      key: "status",
      width: 140,
      render: (_, record) => (
        <Select
          value={record.status}
          size="small"
          style={{ width: "100%" }}
          onChange={(value) => handleStatusChange(record.id, value)}
          options={[
            { value: "pending", label: "Pending" },
            { value: "acknowledged", label: "Acknowledged" },
            { value: "in_progress", label: "In Progress" },
            { value: "resolved", label: "Resolved" },
            { value: "rejected", label: "Rejected" },
          ]}
        />
      ),
    },
    {
      title: "Date",
      key: "date",
      width: 120,
      render: (_, record) => (
        <div>
          <div style={{ fontSize: "13px", fontWeight: 500 }}>
            {dayjs(record.createdAt).format("MMM DD")}
          </div>
          <div style={{ fontSize: "11px", color: "#666" }}>
            {dayjs(record.createdAt).format("YYYY")}
          </div>
        </div>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 80,
      render: (_, record) => (
        <Dropdown menu={{ items: actionMenuItems(record) }} trigger={["click"]}>
          <Button type="text" icon={<MoreOutlined />} size="small" />
        </Dropdown>
      ),
    },
  ];

  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      report.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      report.description.toLowerCase().includes(filters.search.toLowerCase());
    const matchesStatus = !filters.status || report.status === filters.status;
    const matchesCategory =
      !filters.category || report.category === filters.category;
    const matchesPriority =
      !filters.priority || report.priority === filters.priority;

    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  const statsData = {
    total: reports.length,
    pending: reports.filter((r) => r.status === "pending").length,
    inProgress: reports.filter((r) => r.status === "in_progress").length,
    resolved: reports.filter((r) => r.status === "resolved").length,
    critical: reports.filter((r) => r.priority === "critical").length,
  };

  return (
    <div className="reports-page animate-fade-in">
      <Space direction="vertical" size={24} style={{ width: "100%" }}>
        {/* Header */}
        <div
          className="page-header animate-slide-up"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <div>
            <Title level={2} style={{ margin: 0, color: "#333" }}>
              📋 Reports Management
            </Title>
            <Text type="secondary">
              Monitor and manage civic issue reports from citizens
            </Text>
          </div>
          <Space>
            <Button icon={<ExportOutlined />}>Export</Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={loadReports}
              loading={loading}
            >
              Refresh
            </Button>
            <Button type="primary" icon={<PlusOutlined />} className="animate-scale-in">
              New Report
            </Button>
          </Space>
        </div>

        {/* Statistics */}
        <Row className="reports-stats" gutter={[16, 16]}>
          <Col xs={12} sm={6} lg={6}>
            <Card
              className="hover-lift animate-scale-in"
              style={{ textAlign: "center", borderRadius: "12px" }}
            >
              <Statistic
                title="Total Reports"
                value={statsData.total}
                prefix={<FileTextOutlined style={{ color: "#667eea" }} />}
                valueStyle={{
                  color: "#667eea",
                  fontSize: "24px",
                  fontWeight: "bold",
                }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6} lg={6}>
            <Card
              className="hover-lift animate-scale-in"
              style={{ textAlign: "center", borderRadius: "12px", animationDelay: "0.1s" }}
            >
              <Statistic
                title="Pending"
                value={statsData.pending}
                prefix={<ClockCircleOutlined style={{ color: "#faad14" }} />}
                valueStyle={{
                  color: "#faad14",
                  fontSize: "24px",
                  fontWeight: "bold",
                }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6} lg={6}>
            <Card
              className="hover-lift animate-scale-in"
              style={{ textAlign: "center", borderRadius: "12px", animationDelay: "0.2s" }}
            >
              <Statistic
                title="In Progress"
                value={statsData.inProgress}
                prefix={<SyncOutlined style={{ color: "#722ed1" }} />}
                valueStyle={{
                  color: "#722ed1",
                  fontSize: "24px",
                  fontWeight: "bold",
                }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6} lg={6}>
            <Card
              className="hover-lift animate-scale-in"
              style={{ textAlign: "center", borderRadius: "12px", animationDelay: "0.3s" }}
            >
              <Statistic
                title="Resolved"
                value={statsData.resolved}
                prefix={<CheckCircleOutlined style={{ color: "#52c41a" }} />}
                valueStyle={{
                  color: "#52c41a",
                  fontSize: "24px",
                  fontWeight: "bold",
                }}
              />
            </Card>
          </Col>
        </Row>

        {/* Filters */}
        <Card className="reports-filters animate-slide-up" style={{ borderRadius: "16px" }}>
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} sm={8} lg={6}>
              <Input
                placeholder="Search reports..."
                prefix={<SearchOutlined />}
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value })
                }
                allowClear
              />
            </Col>
            <Col xs={12} sm={4} lg={3}>
              <Select
                placeholder="Status"
                style={{ width: "100%" }}
                value={filters.status}
                onChange={(value) => setFilters({ ...filters, status: value })}
                allowClear
              >
                <Option value="pending">Pending</Option>
                <Option value="in_progress">In Progress</Option>
                <Option value="resolved">Resolved</Option>
                <Option value="rejected">Rejected</Option>
              </Select>
            </Col>
            <Col xs={12} sm={4} lg={3}>
              <Select
                placeholder="Category"
                style={{ width: "100%" }}
                value={filters.category}
                onChange={(value) =>
                  setFilters({ ...filters, category: value })
                }
                allowClear
              >
                <Option value="Roads">Roads</Option>
                <Option value="Water">Water</Option>
                <Option value="Electricity">Electricity</Option>
                <Option value="Waste">Waste</Option>
                <Option value="Others">Others</Option>
              </Select>
            </Col>
            <Col xs={12} sm={4} lg={3}>
              <Select
                placeholder="Priority"
                style={{ width: "100%" }}
                value={filters.priority}
                onChange={(value) =>
                  setFilters({ ...filters, priority: value })
                }
                allowClear
              >
                <Option value="low">Low</Option>
                <Option value="medium">Medium</Option>
                <Option value="high">High</Option>
                <Option value="critical">Critical</Option>
              </Select>
            </Col>
            <Col xs={24} sm={8} lg={6}>
              <RangePicker
                style={{ width: "100%" }}
                value={filters.dateRange}
                onChange={(dates) =>
                  setFilters({ ...filters, dateRange: dates })
                }
              />
            </Col>
            <Col xs={12} sm={4} lg={3}>
              <Button
                icon={<FilterOutlined />}
                block
                onClick={() =>
                  setFilters({
                    search: "",
                    status: "",
                    category: "",
                    priority: "",
                    dateRange: null,
                  })
                }
              >
                Clear
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Reports Table */}
        <Card
          className="reports-table hover-lift animate-slide-up"
          style={{ borderRadius: "16px", animationDelay: "0.1s" }}
          bodyStyle={{ padding: "24px" }}
        >
          <Table
            columns={columns}
            dataSource={filteredReports}
            loading={loading}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} reports`,
              style: { marginTop: "16px" },
            }}
            scroll={{ x: 1000 }}
            style={{
              borderRadius: "12px",
              overflow: "hidden",
            }}
          />
        </Card>

        {/* Report Details Drawer */}
        <Drawer
          title={
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <Avatar
                size={40}
                style={{
                  backgroundColor: selectedReport
                    ? getStatusColor(selectedReport.status)
                    : "#667eea",
                }}
                icon={
                  selectedReport ? (
                    getStatusIcon(selectedReport.status)
                  ) : (
                    <FileTextOutlined />
                  )
                }
              />
              <div>
                <div style={{ fontSize: "18px", fontWeight: 600 }}>
                  Report Details
                </div>
                <div style={{ fontSize: "13px", color: "#666" }}>
                  ID: {selectedReport?.id}
                </div>
              </div>
            </div>
          }
          placement="right"
          width={600}
          open={drawerVisible}
          onClose={() => setDrawerVisible(false)}
          className="reports-drawer"
          extra={
            <Space>
              <Button icon={<EditOutlined />}>Edit</Button>
              <Button type="primary" icon={<DownloadOutlined />}>
                Export
              </Button>
            </Space>
          }
        >
          {selectedReport && (
            <Space direction="vertical" size={24} style={{ width: "100%" }}>
              <Card title="Basic Information" size="small">
                <Descriptions column={1} size="small">
                  <Descriptions.Item label="Title">
                    {selectedReport.title}
                  </Descriptions.Item>
                  <Descriptions.Item label="Description">
                    {selectedReport.description}
                  </Descriptions.Item>
                  <Descriptions.Item label="Category">
                    <Tag color="blue">{selectedReport.category}</Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Priority">
                    <Tag color={getPriorityColor(selectedReport.priority)}>
                      {selectedReport.priority.toUpperCase()}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Status">
                    <Badge
                      color={getStatusColor(selectedReport.status)}
                      text={selectedReport.status
                        .replace("_", " ")
                        .toUpperCase()}
                    />
                  </Descriptions.Item>
                </Descriptions>
              </Card>

              <Card title="Location & Images" size="small">
                <Space direction="vertical" style={{ width: "100%" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <EnvironmentOutlined />
                    <span>{selectedReport.location}</span>
                  </div>
                  {selectedReport.images.length > 0 && (
                    <div className="reports-images">
                      <Text strong>Evidence Photos:</Text>
                      <div style={{ marginTop: "8px" }}>
                        <Image.PreviewGroup>
                          {selectedReport.images.map((img, index) => (
                            <Image
                              key={index}
                              src={img}
                              alt={`Evidence ${index + 1}`}
                              style={{
                                width: "100px",
                                height: "100px",
                                objectFit: "cover",
                                marginRight: "8px",
                              }}
                            />
                          ))}
                        </Image.PreviewGroup>
                      </div>
                    </div>
                  )}
                </Space>
              </Card>

              <Card title="People Involved" size="small">
                <Space direction="vertical" style={{ width: "100%" }}>
                  <div>
                    <Text strong>Submitted by:</Text>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginTop: "8px",
                      }}
                    >
                      <Avatar icon={<UserOutlined />} />
                      <div>
                        <div>{selectedReport.submittedBy.name}</div>
                        <Text type="secondary" style={{ fontSize: "12px" }}>
                          {selectedReport.submittedBy.email}
                        </Text>
                      </div>
                    </div>
                  </div>
                  {selectedReport.assignedTo && (
                    <div>
                      <Text strong>Assigned to:</Text>
                      <div style={{ marginTop: "8px" }}>
                        <Tag color="green">
                          {selectedReport.assignedTo.name}
                        </Tag>
                        <Tag>{selectedReport.assignedTo.department}</Tag>
                      </div>
                    </div>
                  )}
                </Space>
              </Card>

              <Card title="Timeline" size="small">
                <Timeline
                  items={[
                    {
                      color: "blue",
                      children: (
                        <div>
                          <div>
                            <strong>Report Submitted</strong>
                          </div>
                          <Text type="secondary">
                            {dayjs(selectedReport.createdAt).format(
                              "MMM DD, YYYY HH:mm",
                            )}
                          </Text>
                        </div>
                      ),
                    },
                    ...(selectedReport.assignedTo
                      ? [
                          {
                            color: "orange",
                            children: (
                              <div>
                                <div>
                                  <strong>Assigned to Department</strong>
                                </div>
                                <Text type="secondary">
                                  {dayjs(selectedReport.updatedAt).format(
                                    "MMM DD, YYYY HH:mm",
                                  )}
                                </Text>
                              </div>
                            ),
                          },
                        ]
                      : []),
                    ...(selectedReport.resolvedAt
                      ? [
                          {
                            color: "green",
                            children: (
                              <div>
                                <div>
                                  <strong>Report Resolved</strong>
                                </div>
                                <Text type="secondary">
                                  {dayjs(selectedReport.resolvedAt).format(
                                    "MMM DD, YYYY HH:mm",
                                  )}
                                </Text>
                              </div>
                            ),
                          },
                        ]
                      : []),
                  ]}
                />
              </Card>
            </Space>
          )}
        </Drawer>
      </Space>
    </div>
  );
};

export default ReportsPage;
