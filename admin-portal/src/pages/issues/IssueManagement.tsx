import React, { useState } from "react";
import {
  Card,
  Table,
  Button,
  Input,
  Space,
  Tag,
  Avatar,
  Dropdown,
  Modal,
  Form,
  Select,
  Row,
  Col,
  Typography,
  Descriptions,
  Badge,
  Drawer,
  Tabs,
  Statistic,
  List,
  Image,
  Steps,
} from "antd";
import {
  AlertOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  DownloadOutlined,
  UserOutlined,
  BankOutlined,
  WarningOutlined,
  CarOutlined,
  ThunderboltOutlined,
  HeartOutlined,
  BuildOutlined,
  BugOutlined,
  StarOutlined,
  SyncOutlined,
  FileTextOutlined,
  BookOutlined,
  SafetyCertificateOutlined,
  HomeOutlined,
  DollarCircleOutlined,
  ToolOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import type { MenuProps } from "antd";
import { CivicIssue, IssueCategory, Citizen } from "../../types/civic";
import Toast from "../../components/ui/Toast";
import "./IssueManagement.css";

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { Step } = Steps;

// Mock data for civic issues
const mockCitizens: Citizen[] = [
  {
    id: "1",
    aadharNumber: "1234-5678-9012",
    fullName: "राम प्रकाश शर्मा",
    email: "ram.sharma@email.com",
    phone: "+91 9876543210",
    dateOfBirth: "1985-06-15",
    gender: "male",
    address: {
      street: "MG Road, Sector 15",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400001",
      district: "Mumbai",
    },
    verified: true,
    registrationDate: "2023-01-15T00:00:00Z",
  } as Citizen,
];

const mockIssues: CivicIssue[] = [
  {
    id: "CIV2024001",
    title: "Large pothole on Main Street causing traffic issues",
    description:
      "There is a large pothole on Main Street near the City Hall that is causing significant traffic issues and potential damage to vehicles. The pothole has been there for over a month and keeps getting worse with each rain.",
    category: "road_and_transport",
    subCategory: "Road Maintenance",
    priority: "high",
    status: "acknowledged",
    citizenId: "1",
    citizen: mockCitizens[0],
    location: {
      address: "Main Street, near City Hall, Ward 12, Mumbai",
      coordinates: { latitude: 19.076, longitude: 72.8777 },
      landmark: "City Hall",
      ward: "Ward 12",
      zone: "South Mumbai",
    },
    attachments: [
      {
        id: "1",
        url: "/images/pothole1.jpg",
        type: "image",
        name: "pothole_main_street.jpg",
        size: 2048576,
      },
      {
        id: "2",
        url: "/images/pothole2.jpg",
        type: "image",
        name: "traffic_jam.jpg",
        size: 1536000,
      },
    ],
    assignedDepartment: "Public Works Department",
    assignedOfficer: "Suresh Kumar",
    submissionDate: "2024-01-15T10:30:00Z",
    updatedDate: "2024-01-16T14:20:00Z",
    expectedResolutionDate: "2024-01-25T00:00:00Z",
    tags: ["urgent", "traffic", "road-damage"],
    cost: { estimated: 50000, approved: true },
  } as CivicIssue,
  {
    id: "CIV2024002",
    title: "Water leakage from main pipeline in residential area",
    description:
      "There is continuous water leakage from the main water supply pipeline in Sector 15. This is causing water wastage and making the road muddy and difficult to walk.",
    category: "water_supply",
    subCategory: "Pipeline Maintenance",
    priority: "critical",
    status: "in_progress",
    citizenId: "1",
    citizen: mockCitizens[0],
    location: {
      address: "Sector 15, New Delhi",
      coordinates: { latitude: 28.5355, longitude: 77.391 },
      landmark: "Sector 15 Metro Station",
      ward: "Ward 8",
      zone: "East Delhi",
    },
    attachments: [
      {
        id: "3",
        url: "/images/water_leak.jpg",
        type: "image",
        name: "water_leak_sector15.jpg",
        size: 1844000,
      },
    ],
    assignedDepartment: "Water Supply Department",
    assignedOfficer: "Priya Sharma",
    submissionDate: "2024-01-14T09:15:00Z",
    updatedDate: "2024-01-17T11:30:00Z",
    expectedResolutionDate: "2024-01-20T00:00:00Z",
    tags: ["emergency", "water-waste", "pipeline"],
    cost: { estimated: 75000, approved: true },
  } as CivicIssue,
  {
    id: "CIV2024003",
    title: "Street lights not working on MG Road",
    description:
      "Multiple street lights on MG Road have not been working for the past week, making it unsafe for pedestrians during night time.",
    category: "street_lighting",
    subCategory: "Light Maintenance",
    priority: "medium",
    status: "submitted",
    citizenId: "1",
    citizen: mockCitizens[0],
    location: {
      address: "MG Road, Pune",
      coordinates: { latitude: 18.5204, longitude: 73.8567 },
      landmark: "MG Road Metro Station",
      ward: "Ward 25",
      zone: "Central Pune",
    },
    assignedDepartment: "Electricity Board",
    submissionDate: "2024-01-13T08:45:00Z",
    updatedDate: "2024-01-13T08:45:00Z",
    expectedResolutionDate: "2024-01-23T00:00:00Z",
    tags: ["safety", "lighting", "night-visibility"],
    cost: { estimated: 25000, approved: false },
  } as CivicIssue,
];

const categoryIcons: Record<IssueCategory, React.ReactNode> = {
  road_and_transport: <CarOutlined />,
  water_supply: <ThunderboltOutlined />,
  electricity: <ThunderboltOutlined />,
  sanitation: <BuildOutlined />,
  public_health: <HeartOutlined />,
  environment: <EnvironmentOutlined />,
  education: <BookOutlined />,
  public_safety: <SafetyCertificateOutlined />,
  housing: <HomeOutlined />,
  taxation: <DollarCircleOutlined />,
  parks_and_recreation: <StarOutlined />,
  public_services: <ToolOutlined />,
  infrastructure: <BuildOutlined />,
  pollution: <WarningOutlined />,
  street_lighting: <ThunderboltOutlined />,
  drainage: <BuildOutlined />,
  garbage_collection: <DeleteOutlined />,
  other: <BugOutlined />,
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "critical":
      return "#ff4d4f";
    case "high":
      return "#faad14";
    case "medium":
      return "#1890ff";
    case "low":
      return "#52c41a";
    default:
      return "#d9d9d9";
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

const getStatusStep = (status: string) => {
  switch (status) {
    case "submitted":
      return 0;
    case "acknowledged":
      return 1;
    case "in_progress":
      return 2;
    case "resolved":
      return 3;
    case "closed":
      return 4;
    default:
      return 0;
  }
};

const IssueManagement: React.FC = () => {
  const [issues, setIssues] = useState<CivicIssue[]>(mockIssues);
  const [loading] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDetailDrawerVisible, setIsDetailDrawerVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [form] = Form.useForm();

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const handleViewIssue = (issue: CivicIssue) => {
    setSelectedIssue(issue);
    setIsDetailDrawerVisible(true);
  };

  const handleEditIssue = (issue: CivicIssue) => {
    setSelectedIssue(issue);
    form.setFieldsValue({
      ...issue,
      submissionDate: issue.submissionDate,
      expectedResolutionDate: issue.expectedResolutionDate,
    });
    setIsModalVisible(true);
  };

  const handleDeleteIssue = (issueId: string) => {
    Modal.confirm({
      title: "Are you sure you want to delete this issue?",
      content: "This action cannot be undone.",
      onOk() {
        setIssues((prev) => prev.filter((i) => i.id !== issueId));
        Toast.success("Success", "Issue deleted successfully");
      },
    });
  };

  const handleUpdateStatus = (issueId: string, newStatus: string) => {
    setIssues((prev) =>
      prev.map((issue) =>
        issue.id === issueId
          ? {
              ...issue,
              status: newStatus as any,
              updatedDate: new Date().toISOString(),
            }
          : issue,
      ),
    );
    Toast.success("Success", `Issue status updated to ${newStatus}`);
  };

  // const handleAssignOfficer = (issueId: string, officerId: string) => {
  //   setIssues((prev) =>
  //     prev.map((issue) =>
  //       issue.id === issueId
  //         ? {
  //             ...issue,
  //             assignedOfficer: officer,
  //             updatedDate: new Date().toISOString(),
  //           }
  //         : issue,
  //     ),
  //   );
  //   Toast.success("Success", `Issue assigned to ${officer}`);
  // };

  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.citizen.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "all" || issue.status === filterStatus;
    const matchesPriority =
      filterPriority === "all" || issue.priority === filterPriority;
    const matchesCategory =
      filterCategory === "all" || issue.category === filterCategory;

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  const actionMenuItems = (issue: CivicIssue): MenuProps["items"] => [
    {
      key: "view",
      icon: <EyeOutlined />,
      label: "View Details",
      onClick: () => handleViewIssue(issue),
    },
    {
      key: "edit",
      icon: <EditOutlined />,
      label: "Edit",
      onClick: () => handleEditIssue(issue),
    },
    {
      type: "divider",
    },
    {
      key: "acknowledge",
      icon: <CheckCircleOutlined />,
      label: "Mark Acknowledged",
      disabled: issue.status !== "submitted",
      onClick: () => handleUpdateStatus(issue.id, "acknowledged"),
    },
    {
      key: "in_progress",
      icon: <SyncOutlined />,
      label: "Mark In Progress",
      disabled: !["acknowledged", "submitted"].includes(issue.status),
      onClick: () => handleUpdateStatus(issue.id, "in_progress"),
    },
    {
      key: "resolved",
      icon: <CheckCircleOutlined />,
      label: "Mark Resolved",
      disabled: issue.status !== "in_progress",
      onClick: () => handleUpdateStatus(issue.id, "resolved"),
    },
    {
      type: "divider",
    },
    {
      key: "delete",
      icon: <DeleteOutlined />,
      label: "Delete",
      danger: true,
      onClick: () => handleDeleteIssue(issue.id),
    },
  ];

  const columns: ColumnsType<CivicIssue> = [
    {
      title: "Issue",
      key: "issue",
      render: (_, record) => (
        <Space>
          <Avatar
            size={40}
            icon={categoryIcons[record.category] || <BugOutlined />}
            style={{
              backgroundColor: getPriorityColor(record.priority),
              border: `2px solid ${getPriorityColor(record.priority)}30`,
            }}
          />
          <div>
            <Text strong>{record.title}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: "12px" }}>
              ID: {record.id}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: "Citizen",
      key: "citizen",
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text>
            <UserOutlined /> {record.citizen.fullName}
          </Text>
          <Text type="secondary">
            <PhoneOutlined /> {record.citizen.phone}
          </Text>
        </Space>
      ),
    },
    {
      title: "Category",
      key: "category",
      render: (_, record) => (
        <Tag icon={categoryIcons[record.category]}>
          {record.category
            .replace(/_/g, " ")
            .replace(/\b\w/g, (l) => l.toUpperCase())}
        </Tag>
      ),
    },
    {
      title: "Priority",
      key: "priority",
      render: (_, record) => (
        <Tag color={getPriorityColor(record.priority)}>
          {record.priority.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: "Status",
      key: "status",
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Tag color={getStatusColor(record.status)}>
            {record.status.replace("_", " ").toUpperCase()}
          </Tag>
          <Text type="secondary" style={{ fontSize: "11px" }}>
            Updated: {new Date(record.updatedDate).toLocaleDateString("hi-IN")}
          </Text>
        </Space>
      ),
    },
    {
      title: "Location",
      key: "location",
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text>
            <EnvironmentOutlined /> {record.location.address.split(",")[0]}
          </Text>
          <Text type="secondary">{record.location.ward}</Text>
        </Space>
      ),
    },
    {
      title: "Assigned",
      key: "assigned",
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text>
            <BankOutlined /> {record.assignedDepartment}
          </Text>
          {record.assignedOfficer && (
            <Text type="secondary">
              <UserOutlined /> {record.assignedOfficer}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      align: "center",
      render: (_, record) => (
        <Dropdown
          menu={{ items: actionMenuItems(record) }}
          trigger={["click"]}
          placement="bottomRight"
        >
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  const stats = {
    total: issues.length,
    submitted: issues.filter((i) => i.status === "submitted").length,
    inProgress: issues.filter((i) => i.status === "in_progress").length,
    resolved: issues.filter((i) => i.status === "resolved").length,
    critical: issues.filter((i) => i.priority === "critical").length,
  };

  return (
    <div className="issue-page animate-fade-in" style={{ padding: "24px" }}>
      {/* Header */}
      <div className="page-header animate-slide-up" style={{ marginBottom: "24px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <div>
            <Title level={2} style={{ margin: 0 }}>
              शिकायत प्रबंधन • Issue Management
            </Title>
            <Text type="secondary">
              Monitor and manage civic issues and complaints from citizens
            </Text>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setSelectedIssue(null);
              form.resetFields();
              setIsModalVisible(true);
            }}
            className="animate-scale-in"
          >
            Add Issue
          </Button>
        </div>

        {/* Stats Cards */}
        <Row className="issue-stats" gutter={16} style={{ marginBottom: "24px" }}>
          <Col xs={24} sm={6}>
            <Card className="animate-scale-in">
              <Statistic
                title="Total Issues"
                value={stats.total}
                prefix={<AlertOutlined />}
                valueStyle={{ color: "#1890ff" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card className="animate-scale-in" style={{ animationDelay: "0.1s" }}>
              <Statistic
                title="In Progress"
                value={stats.inProgress}
                prefix={<SyncOutlined />}
                valueStyle={{ color: "#faad14" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card className="animate-scale-in" style={{ animationDelay: "0.2s" }}>
              <Statistic
                title="Resolved"
                value={stats.resolved}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: "#52c41a" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card className="animate-scale-in" style={{ animationDelay: "0.3s" }}>
              <Statistic
                title="Critical"
                value={stats.critical}
                prefix={<WarningOutlined />}
                valueStyle={{ color: "#ff4d4f" }}
              />
            </Card>
          </Col>
        </Row>

        {/* Filters */}
        <Card className="issue-filters animate-slide-up" style={{ marginBottom: "24px" }}>
          <Row gutter={16} align="middle">
            <Col flex="1">
              <Input.Search
                placeholder="Search by title, description, citizen name, or issue ID..."
                allowClear
                enterButton
                size="large"
                onSearch={handleSearch}
                style={{ maxWidth: "400px" }}
              />
            </Col>
            <Col>
              <Select
                value={filterStatus}
                onChange={setFilterStatus}
                style={{ width: 120 }}
                placeholder="Status"
              >
                <Option value="all">All Status</Option>
                <Option value="submitted">Submitted</Option>
                <Option value="acknowledged">Acknowledged</Option>
                <Option value="in_progress">In Progress</Option>
                <Option value="resolved">Resolved</Option>
                <Option value="closed">Closed</Option>
                <Option value="rejected">Rejected</Option>
              </Select>
            </Col>
            <Col>
              <Select
                value={filterPriority}
                onChange={setFilterPriority}
                style={{ width: 100 }}
                placeholder="Priority"
              >
                <Option value="all">All Priority</Option>
                <Option value="critical">Critical</Option>
                <Option value="high">High</Option>
                <Option value="medium">Medium</Option>
                <Option value="low">Low</Option>
              </Select>
            </Col>
            <Col>
              <Select
                value={filterCategory}
                onChange={setFilterCategory}
                style={{ width: 150 }}
                placeholder="Category"
              >
                <Option value="all">All Categories</Option>
                <Option value="road_and_transport">Roads & Transport</Option>
                <Option value="water_supply">Water Supply</Option>
                <Option value="electricity">Electricity</Option>
                <Option value="street_lighting">Street Lighting</Option>
                <Option value="sanitation">Sanitation</Option>
                <Option value="public_health">Public Health</Option>
                <Option value="environment">Environment</Option>
                <Option value="drainage">Drainage</Option>
              </Select>
            </Col>
            <Col>
              <Button icon={<DownloadOutlined />}>Export</Button>
            </Col>
          </Row>
        </Card>
      </div>

      {/* Issues Table */}
      <Card className="issue-table animate-slide-up" style={{ animationDelay: "0.1s" }}>
        <Table
          columns={columns}
          dataSource={filteredIssues}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} issues`,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* Issue Details Drawer */}
      <Drawer
        title="Issue Details"
        placement="right"
        size="large"
        onClose={() => setIsDetailDrawerVisible(false)}
        open={isDetailDrawerVisible}
        className="issue-drawer"
      >
        {selectedIssue && (
          <div>
            <div style={{ marginBottom: "24px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: "16px",
                }}
              >
                <Avatar
                  size={60}
                  icon={categoryIcons[selectedIssue.category]}
                  style={{
                    backgroundColor: getPriorityColor(selectedIssue.priority),
                    marginRight: "16px",
                  }}
                />
                <div>
                  <Title level={4} style={{ margin: 0 }}>
                    {selectedIssue.title}
                  </Title>
                  <Space style={{ marginTop: "8px" }}>
                    <Tag color={getStatusColor(selectedIssue.status)}>
                      {selectedIssue.status.replace("_", " ").toUpperCase()}
                    </Tag>
                    <Tag color={getPriorityColor(selectedIssue.priority)}>
                      {selectedIssue.priority.toUpperCase()}
                    </Tag>
                    <Text type="secondary">ID: {selectedIssue.id}</Text>
                  </Space>
                </div>
              </div>

              {/* Issue Status Progress */}
              <Steps
                current={getStatusStep(selectedIssue.status)}
                size="small"
                style={{ marginBottom: "24px" }}
              >
                <Step title="Submitted" />
                <Step title="Acknowledged" />
                <Step title="In Progress" />
                <Step title="Resolved" />
                <Step title="Closed" />
              </Steps>
            </div>

            <Tabs defaultActiveKey="1">
              <TabPane tab="Issue Details" key="1">
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Description">
                    <Paragraph>{selectedIssue.description}</Paragraph>
                  </Descriptions.Item>
                  <Descriptions.Item label="Category">
                    <Tag icon={categoryIcons[selectedIssue.category]}>
                      {selectedIssue.category
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (l) => l.toUpperCase())}
                    </Tag>
                    {selectedIssue.subCategory && (
                      <Text type="secondary">
                        {" "}
                        • {selectedIssue.subCategory}
                      </Text>
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="Priority">
                    <Tag color={getPriorityColor(selectedIssue.priority)}>
                      {selectedIssue.priority.toUpperCase()}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Submission Date">
                    {new Date(selectedIssue.submissionDate).toLocaleString(
                      "hi-IN",
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="Last Updated">
                    {new Date(selectedIssue.updatedDate).toLocaleString(
                      "hi-IN",
                    )}
                  </Descriptions.Item>
                  {selectedIssue.expectedResolutionDate && (
                    <Descriptions.Item label="Expected Resolution">
                      {new Date(
                        selectedIssue.expectedResolutionDate,
                      ).toLocaleDateString("hi-IN")}
                    </Descriptions.Item>
                  )}
                  {selectedIssue.tags && selectedIssue.tags.length > 0 && (
                    <Descriptions.Item label="Tags">
                      {selectedIssue.tags.map((tag) => (
                        <Tag key={tag} style={{ marginBottom: "4px" }}>
                          {tag}
                        </Tag>
                      ))}
                    </Descriptions.Item>
                  )}
                </Descriptions>
              </TabPane>

              <TabPane tab="Citizen Information" key="2">
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Name">
                    {selectedIssue.citizen.fullName}
                  </Descriptions.Item>
                  <Descriptions.Item label="Email">
                    <Text copyable>{selectedIssue.citizen.email}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Phone">
                    <Text copyable>{selectedIssue.citizen.phone}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Address">
                    {selectedIssue.citizen.address.street},{" "}
                    {selectedIssue.citizen.address.city},{" "}
                    {selectedIssue.citizen.address.state} -{" "}
                    {selectedIssue.citizen.address.pincode}
                  </Descriptions.Item>
                  <Descriptions.Item label="Verification Status">
                    <Badge
                      status={
                        selectedIssue.citizen.verified ? "success" : "warning"
                      }
                      text={
                        selectedIssue.citizen.verified
                          ? "Verified"
                          : "Unverified"
                      }
                    />
                  </Descriptions.Item>
                </Descriptions>
              </TabPane>

              <TabPane tab="Location Details" key="3">
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Address">
                    {selectedIssue.location.address}
                  </Descriptions.Item>
                  {selectedIssue.location.landmark && (
                    <Descriptions.Item label="Landmark">
                      {selectedIssue.location.landmark}
                    </Descriptions.Item>
                  )}
                  {selectedIssue.location.ward && (
                    <Descriptions.Item label="Ward">
                      {selectedIssue.location.ward}
                    </Descriptions.Item>
                  )}
                  {selectedIssue.location.zone && (
                    <Descriptions.Item label="Zone">
                      {selectedIssue.location.zone}
                    </Descriptions.Item>
                  )}
                  {selectedIssue.location.coordinates && (
                    <Descriptions.Item label="Coordinates">
                      Lat: {selectedIssue.location.coordinates.latitude}, Lng:{" "}
                      {selectedIssue.location.coordinates.longitude}
                      <Button
                        type="link"
                        size="small"
                        icon={<EnvironmentOutlined />}
                        onClick={() => {
                          const url = `https://maps.google.com/?q=${selectedIssue.location.coordinates!.latitude},${selectedIssue.location.coordinates!.longitude}`;
                          window.open(url, "_blank");
                        }}
                      >
                        View on Map
                      </Button>
                    </Descriptions.Item>
                  )}
                </Descriptions>
              </TabPane>

              <TabPane tab="Assignment" key="4">
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Assigned Department">
                    {selectedIssue.assignedDepartment || "Not assigned"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Assigned Officer">
                    {selectedIssue.assignedOfficer || "Not assigned"}
                  </Descriptions.Item>
                  {selectedIssue.cost && (
                    <>
                      <Descriptions.Item label="Estimated Cost">
                        ₹{selectedIssue.cost.estimated.toLocaleString()}
                      </Descriptions.Item>
                      <Descriptions.Item label="Cost Approved">
                        <Badge
                          status={
                            selectedIssue.cost.approved ? "success" : "error"
                          }
                          text={selectedIssue.cost.approved ? "Yes" : "No"}
                        />
                      </Descriptions.Item>
                      {selectedIssue.cost.actual && (
                        <Descriptions.Item label="Actual Cost">
                          ₹{selectedIssue.cost.actual.toLocaleString()}
                        </Descriptions.Item>
                      )}
                    </>
                  )}
                </Descriptions>
              </TabPane>

              {selectedIssue.attachments &&
                selectedIssue.attachments.length > 0 && (
                  <TabPane tab="Attachments" key="5">
                    <List
                      className="issue-attachments"
                      grid={{ gutter: 16, xs: 1, sm: 2, md: 2, lg: 2, xl: 3 }}
                      dataSource={selectedIssue.attachments}
                      renderItem={(attachment) => (
                        <List.Item>
                          <Card
                            size="small"
                            cover={
                              attachment.type === "image" ? (
                                <Image
                                  width="100%"
                                  height={200}
                                  src={attachment.url}
                                  alt={attachment.name}
                                  style={{ objectFit: "cover" }}
                                />
                              ) : (
                                <div
                                  style={{
                                    height: 200,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    backgroundColor: "#f5f5f5",
                                  }}
                                >
                                  <FileTextOutlined
                                    style={{ fontSize: "48px", color: "#ccc" }}
                                  />
                                </div>
                              )
                            }
                            actions={[
                              <Button
                                type="link"
                                size="small"
                                onClick={() =>
                                  window.open(attachment.url, "_blank")
                                }
                              >
                                View
                              </Button>,
                              <Button
                                type="link"
                                size="small"
                                onClick={() => {
                                  const link = document.createElement("a");
                                  link.href = attachment.url;
                                  link.download = attachment.name;
                                  link.click();
                                }}
                              >
                                Download
                              </Button>,
                            ]}
                          >
                            <Card.Meta
                              title={attachment.name}
                              description={`${(attachment.size / 1024).toFixed(1)} KB`}
                            />
                          </Card>
                        </List.Item>
                      )}
                    />
                  </TabPane>
                )}
            </Tabs>

            <div style={{ marginTop: "24px", textAlign: "center" }}>
              <Space>
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={() => {
                    setIsDetailDrawerVisible(false);
                    handleEditIssue(selectedIssue);
                  }}
                >
                  Edit Issue
                </Button>
                {selectedIssue.status === "submitted" && (
                  <Button
                    type="default"
                    icon={<CheckCircleOutlined />}
                    onClick={() =>
                      handleUpdateStatus(selectedIssue.id, "acknowledged")
                    }
                  >
                    Acknowledge
                  </Button>
                )}
                {["acknowledged", "submitted"].includes(
                  selectedIssue.status,
                ) && (
                  <Button
                    type="default"
                    icon={<SyncOutlined />}
                    onClick={() =>
                      handleUpdateStatus(selectedIssue.id, "in_progress")
                    }
                  >
                    Start Progress
                  </Button>
                )}
                {selectedIssue.status === "in_progress" && (
                  <Button
                    type="default"
                    icon={<CheckCircleOutlined />}
                    onClick={() =>
                      handleUpdateStatus(selectedIssue.id, "resolved")
                    }
                  >
                    Mark Resolved
                  </Button>
                )}
              </Space>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default IssueManagement;
