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
  Divider,
  Drawer,
  Tabs,
  Statistic,
  Progress,
  TimePicker,
  Checkbox,
} from "antd";
import {
  BankOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  DownloadOutlined,
  TeamOutlined,
  StarOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  CarOutlined,
  ThunderboltOutlined,
  HeartOutlined,
  BuildOutlined,
  BugOutlined,
  BookOutlined,
  SafetyCertificateOutlined,
  HomeOutlined,
  DollarCircleOutlined,
  WarningOutlined,
  ToolOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import type { MenuProps } from "antd";
import { Department, IssueCategory } from "../../types/civic";
import Toast from "../../components/ui/Toast";
import dayjs from "dayjs";
import "./DepartmentManagement.css";

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { TextArea } = Input;

// Mock data for departments
const mockDepartments: Department[] = [
  {
    id: "1",
    name: "Public Works Department",
    code: "PWD",
    description:
      "Responsible for road maintenance, construction, and infrastructure development in the city.",
    headOfficer: {
      name: "Suresh Kumar Sharma",
      email: "suresh.sharma@pwd.gov.in",
      phone: "+91 9876543210",
      designation: "Chief Engineer",
    },
    contactInfo: {
      email: "info@pwd.gov.in",
      phone: "+91 11-23456789",
      address: "PWD Bhawan, Sector 12, New Delhi - 110001",
    },
    categories: ["road_and_transport", "infrastructure"],
    workingHours: {
      start: "09:00",
      end: "17:00",
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    },
    slaHours: 72,
    active: true,
    staffCount: 245,
    budget: {
      allocated: 15000000,
      utilized: 12500000,
      year: 2024,
    },
  },
  {
    id: "2",
    name: "Water Supply Department",
    code: "WSD",
    description:
      "Manages water supply, distribution, and pipeline maintenance across the municipal area.",
    headOfficer: {
      name: "Dr. Priya Sharma",
      email: "priya.sharma@wsd.gov.in",
      phone: "+91 9876543211",
      designation: "General Manager",
    },
    contactInfo: {
      email: "water@wsd.gov.in",
      phone: "+91 11-23456790",
      address: "Water Supply Office, Block A, Municipal Corporation Building",
    },
    categories: ["water_supply", "sanitation"],
    workingHours: {
      start: "08:00",
      end: "20:00",
      days: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ],
    },
    slaHours: 24,
    active: true,
    staffCount: 189,
    budget: {
      allocated: 8500000,
      utilized: 7800000,
      year: 2024,
    },
  },
  {
    id: "3",
    name: "Electricity Board",
    code: "EB",
    description:
      "Handles electricity supply, street lighting, and power infrastructure maintenance.",
    headOfficer: {
      name: "Rajesh Kumar",
      email: "rajesh.kumar@eb.gov.in",
      phone: "+91 9876543212",
      designation: "Executive Engineer",
    },
    contactInfo: {
      email: "power@eb.gov.in",
      phone: "+91 11-23456791",
      address: "Electricity Board Office, Sector 15, New Delhi - 110015",
    },
    categories: ["electricity", "street_lighting"],
    workingHours: {
      start: "09:00",
      end: "18:00",
      days: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ],
    },
    slaHours: 48,
    active: true,
    staffCount: 156,
    budget: {
      allocated: 6200000,
      utilized: 5900000,
      year: 2024,
    },
  },
  {
    id: "4",
    name: "Sanitation Department",
    code: "SD",
    description:
      "Responsible for waste management, garbage collection, and city cleanliness initiatives.",
    headOfficer: {
      name: "Amit Verma",
      email: "amit.verma@sd.gov.in",
      phone: "+91 9876543213",
      designation: "Sanitation Officer",
    },
    contactInfo: {
      email: "cleanliness@sd.gov.in",
      phone: "+91 11-23456792",
      address: "Sanitation Office, Municipal Corporation, Zone 3",
    },
    categories: ["sanitation", "environment", "drainage"],
    workingHours: {
      start: "06:00",
      end: "22:00",
      days: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
    },
    slaHours: 12,
    active: true,
    staffCount: 312,
    budget: {
      allocated: 4500000,
      utilized: 4200000,
      year: 2024,
    },
  },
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

const DepartmentManagement: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>(mockDepartments);
  const [loading] = useState(false);
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDetailDrawerVisible, setIsDetailDrawerVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [form] = Form.useForm();

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const handleAddDepartment = () => {
    setSelectedDepartment(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEditDepartment = (department: Department) => {
    setSelectedDepartment(department);
    form.setFieldsValue({
      ...department,
      "headOfficer.name": department.headOfficer.name,
      "headOfficer.email": department.headOfficer.email,
      "headOfficer.phone": department.headOfficer.phone,
      "headOfficer.designation": department.headOfficer.designation,
      "contactInfo.email": department.contactInfo.email,
      "contactInfo.phone": department.contactInfo.phone,
      "contactInfo.address": department.contactInfo.address,
      "workingHours.start": dayjs(department.workingHours.start, "HH:mm"),
      "workingHours.end": dayjs(department.workingHours.end, "HH:mm"),
      "workingHours.days": department.workingHours.days,
      "budget.allocated": department.budget?.allocated,
      "budget.utilized": department.budget?.utilized,
    });
    setIsModalVisible(true);
  };

  const handleViewDepartment = (department: Department) => {
    setSelectedDepartment(department);
    setIsDetailDrawerVisible(true);
  };

  const handleDeleteDepartment = (departmentId: string) => {
    Modal.confirm({
      title: "Are you sure you want to delete this department?",
      content: "This action cannot be undone and may affect ongoing issues.",
      onOk() {
        setDepartments((prev) => prev.filter((d) => d.id !== departmentId));
        Toast.success("Success", "Department deleted successfully");
      },
    });
  };

  const handleToggleStatus = (departmentId: string) => {
    setDepartments((prev) =>
      prev.map((dept) =>
        dept.id === departmentId ? { ...dept, active: !dept.active } : dept,
      ),
    );
    Toast.success("Success", "Department status updated");
  };

  const handleSubmit = (values: any) => {
    const departmentData: Partial<Department> = {
      ...values,
      headOfficer: {
        name: values["headOfficer.name"],
        email: values["headOfficer.email"],
        phone: values["headOfficer.phone"],
        designation: values["headOfficer.designation"],
      },
      contactInfo: {
        email: values["contactInfo.email"],
        phone: values["contactInfo.phone"],
        address: values["contactInfo.address"],
      },
      workingHours: {
        start: values["workingHours.start"]?.format("HH:mm"),
        end: values["workingHours.end"]?.format("HH:mm"),
        days: values["workingHours.days"],
      },
      budget: values["budget.allocated"]
        ? {
            allocated: values["budget.allocated"],
            utilized: values["budget.utilized"] || 0,
            year: 2024,
          }
        : undefined,
    };

    if (selectedDepartment) {
      // Edit existing department
      setDepartments((prev) =>
        prev.map((d) =>
          d.id === selectedDepartment.id ? { ...d, ...departmentData } : d,
        ),
      );
      Toast.success("Success", "Department updated successfully");
    } else {
      // Add new department
      const newDepartment: Department = {
        ...departmentData,
        id: Date.now().toString(),
        active: true,
      } as Department;
      setDepartments((prev) => [newDepartment, ...prev]);
      Toast.success("Success", "Department added successfully");
    }

    setIsModalVisible(false);
    form.resetFields();
  };

  const filteredDepartments = departments.filter((department) => {
    const matchesSearch =
      department.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      department.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      department.headOfficer.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "active" && department.active) ||
      (filterStatus === "inactive" && !department.active);

    return matchesSearch && matchesFilter;
  });

  const actionMenuItems = (department: Department): MenuProps["items"] => [
    {
      key: "view",
      icon: <EyeOutlined />,
      label: "View Details",
      onClick: () => handleViewDepartment(department),
    },
    {
      key: "edit",
      icon: <EditOutlined />,
      label: "Edit",
      onClick: () => handleEditDepartment(department),
    },
    {
      key: "toggle",
      icon: department.active ? (
        <CloseCircleOutlined />
      ) : (
        <CheckCircleOutlined />
      ),
      label: department.active ? "Deactivate" : "Activate",
      onClick: () => handleToggleStatus(department.id),
    },
    {
      key: "delete",
      icon: <DeleteOutlined />,
      label: "Delete",
      danger: true,
      onClick: () => handleDeleteDepartment(department.id),
    },
  ];

  const columns: ColumnsType<Department> = [
    {
      title: "Department",
      key: "department",
      render: (_, record) => (
        <Space>
          <Avatar
            size={40}
            icon={<BankOutlined />}
            style={{
              backgroundColor: record.active ? "#52c41a" : "#d9d9d9",
            }}
          />
          <div>
            <Text strong>{record.name}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: "12px" }}>
              Code: {record.code}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: "Head Officer",
      key: "headOfficer",
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text strong>{record.headOfficer.name}</Text>
          <Text type="secondary">{record.headOfficer.designation}</Text>
          <Text type="secondary">
            <PhoneOutlined /> {record.headOfficer.phone}
          </Text>
        </Space>
      ),
    },
    {
      title: "Categories",
      key: "categories",
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          {record.categories.slice(0, 2).map((category) => (
            <Tag key={category} icon={categoryIcons[category]}>
              {category
                .replace(/_/g, " ")
                .replace(/\b\w/g, (l) => l.toUpperCase())}
            </Tag>
          ))}
          {record.categories.length > 2 && (
            <Text type="secondary">+{record.categories.length - 2} more</Text>
          )}
        </Space>
      ),
    },
    {
      title: "Staff & SLA",
      key: "staff",
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text>
            <TeamOutlined /> {record.staffCount} staff
          </Text>
          <Text>
            <ClockCircleOutlined /> {record.slaHours}h SLA
          </Text>
        </Space>
      ),
    },
    {
      title: "Budget Utilization",
      key: "budget",
      render: (_, record) => {
        if (!record.budget) return <Text type="secondary">Not set</Text>;

        const utilization =
          (record.budget.utilized / record.budget.allocated) * 100;
        return (
          <div>
            <Progress
              percent={utilization}
              size="small"
              format={() => `${utilization.toFixed(1)}%`}
              strokeColor={
                utilization > 90
                  ? "#ff4d4f"
                  : utilization > 70
                    ? "#faad14"
                    : "#52c41a"
              }
            />
            <Text type="secondary" style={{ fontSize: "11px" }}>
              ₹{(record.budget.utilized / 1000000).toFixed(1)}M / ₹
              {(record.budget.allocated / 1000000).toFixed(1)}M
            </Text>
          </div>
        );
      },
    },
    {
      title: "Status",
      key: "status",
      render: (_, record) => (
        <Badge
          status={record.active ? "success" : "default"}
          text={record.active ? "Active" : "Inactive"}
        />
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
    total: departments.length,
    active: departments.filter((d) => d.active).length,
    inactive: departments.filter((d) => !d.active).length,
    totalStaff: departments.reduce((sum, d) => sum + d.staffCount, 0),
    totalBudget: departments.reduce(
      (sum, d) => sum + (d.budget?.allocated || 0),
      0,
    ),
  };

  return (
    <div className="department-page animate-fade-in" style={{ padding: "24px" }}>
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
              विभाग प्रबंधन • Department Management
            </Title>
            <Text type="secondary">
              Manage government departments and their civic service
              responsibilities
            </Text>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddDepartment}
            className="animate-scale-in"
          >
            Add Department
          </Button>
        </div>

        {/* Stats Cards */}
        <Row className="department-stats" gutter={16} style={{ marginBottom: "24px" }}>
          <Col xs={24} sm={6}>
            <Card className="animate-scale-in">
              <Statistic
                title="Total Departments"
                value={stats.total}
                prefix={<BankOutlined />}
                valueStyle={{ color: "#1890ff" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card className="animate-scale-in" style={{ animationDelay: "0.1s" }}>
              <Statistic
                title="Active"
                value={stats.active}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: "#52c41a" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card className="animate-scale-in" style={{ animationDelay: "0.2s" }}>
              <Statistic
                title="Total Staff"
                value={stats.totalStaff}
                prefix={<TeamOutlined />}
                valueStyle={{ color: "#722ed1" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card className="animate-scale-in" style={{ animationDelay: "0.3s" }}>
              <Statistic
                title="Total Budget"
                value={stats.totalBudget / 1000000}
                prefix={<DollarOutlined />}
                suffix="M"
                precision={1}
                valueStyle={{ color: "#fa8c16" }}
              />
            </Card>
          </Col>
        </Row>

        {/* Filters */}
        <Card className="department-filters animate-slide-up" style={{ marginBottom: "24px" }}>
          <Row gutter={16} align="middle">
            <Col flex="1">
              <Input.Search
                placeholder="Search by department name, code, or head officer..."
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
              >
                <Option value="all">All Status</Option>
                <Option value="active">Active Only</Option>
                <Option value="inactive">Inactive Only</Option>
              </Select>
            </Col>
            <Col>
              <Button icon={<DownloadOutlined />}>Export</Button>
            </Col>
          </Row>
        </Card>
      </div>

      {/* Departments Table */}
      <Card className="department-table animate-slide-up" style={{ animationDelay: "0.1s" }}>
        <Table
          columns={columns}
          dataSource={filteredDepartments}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} departments`,
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      {/* Add/Edit Department Modal */}
      <Modal
        title={selectedDepartment ? "Edit Department" : "Add New Department"}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        onOk={() => form.submit()}
        width={800}
        okText={selectedDepartment ? "Update" : "Add"}
        className="department-modal"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Department Name"
                name="name"
                rules={[
                  { required: true, message: "Please enter department name" },
                ]}
              >
                <Input placeholder="Public Works Department" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Department Code"
                name="code"
                rules={[
                  { required: true, message: "Please enter department code" },
                ]}
              >
                <Input placeholder="PWD" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Description"
            name="description"
            rules={[{ required: true, message: "Please enter description" }]}
          >
            <TextArea
              rows={3}
              placeholder="Describe department responsibilities..."
            />
          </Form.Item>

          <Form.Item
            label="Service Categories"
            name="categories"
            rules={[
              {
                required: true,
                message: "Please select at least one category",
              },
            ]}
          >
            <Select mode="multiple" placeholder="Select categories">
              <Option value="road_and_transport">Roads & Transport</Option>
              <Option value="water_supply">Water Supply</Option>
              <Option value="electricity">Electricity</Option>
              <Option value="street_lighting">Street Lighting</Option>
              <Option value="sanitation">Sanitation</Option>
              <Option value="public_health">Public Health</Option>
              <Option value="environment">Environment</Option>
              <Option value="drainage">Drainage</Option>
              <Option value="infrastructure">Infrastructure</Option>
            </Select>
          </Form.Item>

          <Divider>Head Officer Information</Divider>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Officer Name"
                name="headOfficer.name"
                rules={[
                  { required: true, message: "Please enter officer name" },
                ]}
              >
                <Input placeholder="Suresh Kumar Sharma" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Designation"
                name="headOfficer.designation"
                rules={[
                  { required: true, message: "Please enter designation" },
                ]}
              >
                <Input placeholder="Chief Engineer" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Officer Email"
                name="headOfficer.email"
                rules={[
                  { required: true, message: "Please enter email" },
                  { type: "email", message: "Please enter valid email" },
                ]}
              >
                <Input placeholder="officer@dept.gov.in" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Officer Phone"
                name="headOfficer.phone"
                rules={[
                  { required: true, message: "Please enter phone number" },
                ]}
              >
                <Input placeholder="+91 9876543210" />
              </Form.Item>
            </Col>
          </Row>

          <Divider>Contact Information</Divider>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Department Email"
                name="contactInfo.email"
                rules={[
                  { required: true, message: "Please enter department email" },
                  { type: "email", message: "Please enter valid email" },
                ]}
              >
                <Input placeholder="info@dept.gov.in" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Department Phone"
                name="contactInfo.phone"
                rules={[
                  { required: true, message: "Please enter phone number" },
                ]}
              >
                <Input placeholder="+91 11-23456789" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Department Address"
            name="contactInfo.address"
            rules={[{ required: true, message: "Please enter address" }]}
          >
            <TextArea rows={2} placeholder="Department office address..." />
          </Form.Item>

          <Divider>Working Hours & Operations</Divider>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="Start Time"
                name="workingHours.start"
                rules={[
                  { required: true, message: "Please select start time" },
                ]}
              >
                <TimePicker format="HH:mm" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="End Time"
                name="workingHours.end"
                rules={[{ required: true, message: "Please select end time" }]}
              >
                <TimePicker format="HH:mm" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="SLA Hours"
                name="slaHours"
                rules={[{ required: true, message: "Please enter SLA hours" }]}
              >
                <Input type="number" placeholder="24" suffix="hours" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Working Days"
            name="workingHours.days"
            rules={[{ required: true, message: "Please select working days" }]}
          >
            <Checkbox.Group>
              <Row>
                <Col span={8}>
                  <Checkbox value="Monday">Monday</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="Tuesday">Tuesday</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="Wednesday">Wednesday</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="Thursday">Thursday</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="Friday">Friday</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="Saturday">Saturday</Checkbox>
                </Col>
                <Col span={8}>
                  <Checkbox value="Sunday">Sunday</Checkbox>
                </Col>
              </Row>
            </Checkbox.Group>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Staff Count"
                name="staffCount"
                rules={[
                  { required: true, message: "Please enter staff count" },
                ]}
              >
                <Input type="number" placeholder="150" />
              </Form.Item>
            </Col>
          </Row>

          <Divider>Budget Information (Optional)</Divider>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Allocated Budget" name="budget.allocated">
                <Input type="number" placeholder="15000000" prefix="₹" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Utilized Budget" name="budget.utilized">
                <Input type="number" placeholder="12500000" prefix="₹" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Department Details Drawer */}
      <Drawer
        title="Department Details"
        placement="right"
        size="large"
        onClose={() => setIsDetailDrawerVisible(false)}
        open={isDetailDrawerVisible}
        className="department-drawer"
      >
        {selectedDepartment && (
          <div>
            <div style={{ textAlign: "center", marginBottom: "24px" }}>
              <Avatar
                size={80}
                icon={<BankOutlined />}
                style={{ marginBottom: "16px" }}
              />
              <Title level={3} style={{ margin: 0 }}>
                {selectedDepartment.name}
              </Title>
              <Text type="secondary">{selectedDepartment.code}</Text>
              <br />
              <Badge
                status={selectedDepartment.active ? "success" : "default"}
                text={
                  selectedDepartment.active
                    ? "Active Department"
                    : "Inactive Department"
                }
              />
            </div>

            <Tabs defaultActiveKey="1">
              <TabPane tab="General Information" key="1">
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Name">
                    {selectedDepartment.name}
                  </Descriptions.Item>
                  <Descriptions.Item label="Code">
                    {selectedDepartment.code}
                  </Descriptions.Item>
                  <Descriptions.Item label="Description">
                    <Paragraph>{selectedDepartment.description}</Paragraph>
                  </Descriptions.Item>
                  <Descriptions.Item label="Service Categories">
                    <Space wrap>
                      {selectedDepartment.categories.map((category) => (
                        <Tag key={category} icon={categoryIcons[category]}>
                          {category
                            .replace(/_/g, " ")
                            .replace(/\b\w/g, (l) => l.toUpperCase())}
                        </Tag>
                      ))}
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label="SLA Hours">
                    {selectedDepartment.slaHours} hours
                  </Descriptions.Item>
                  <Descriptions.Item label="Staff Count">
                    {selectedDepartment.staffCount} employees
                  </Descriptions.Item>
                </Descriptions>
              </TabPane>

              <TabPane tab="Head Officer" key="2">
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Name">
                    {selectedDepartment.headOfficer.name}
                  </Descriptions.Item>
                  <Descriptions.Item label="Designation">
                    {selectedDepartment.headOfficer.designation}
                  </Descriptions.Item>
                  <Descriptions.Item label="Email">
                    <Text copyable>{selectedDepartment.headOfficer.email}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Phone">
                    <Text copyable>{selectedDepartment.headOfficer.phone}</Text>
                  </Descriptions.Item>
                </Descriptions>
              </TabPane>

              <TabPane tab="Contact Information" key="3">
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Department Email">
                    <Text copyable>{selectedDepartment.contactInfo.email}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Department Phone">
                    <Text copyable>{selectedDepartment.contactInfo.phone}</Text>
                  </Descriptions.Item>
                  <Descriptions.Item label="Office Address">
                    {selectedDepartment.contactInfo.address}
                  </Descriptions.Item>
                </Descriptions>
              </TabPane>

              <TabPane tab="Working Hours" key="4">
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Working Hours">
                    {selectedDepartment.workingHours.start} -{" "}
                    {selectedDepartment.workingHours.end}
                  </Descriptions.Item>
                  <Descriptions.Item label="Working Days">
                    <Space wrap>
                      {selectedDepartment.workingHours.days.map((day) => (
                        <Tag key={day}>{day}</Tag>
                      ))}
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label="Service Level Agreement">
                    Issues must be resolved within {selectedDepartment.slaHours}{" "}
                    hours
                  </Descriptions.Item>
                </Descriptions>
              </TabPane>

              {selectedDepartment.budget && (
                <TabPane tab="Budget" key="5">
                  <Descriptions bordered column={1}>
                    <Descriptions.Item label="Allocated Budget">
                      ₹{selectedDepartment.budget.allocated.toLocaleString()}
                    </Descriptions.Item>
                    <Descriptions.Item label="Utilized Budget">
                      ₹{selectedDepartment.budget.utilized.toLocaleString()}
                    </Descriptions.Item>
                    <Descriptions.Item label="Remaining Budget">
                      ₹
                      {(
                        selectedDepartment.budget.allocated -
                        selectedDepartment.budget.utilized
                      ).toLocaleString()}
                    </Descriptions.Item>
                    <Descriptions.Item label="Budget Year">
                      {selectedDepartment.budget.year}
                    </Descriptions.Item>
                    <Descriptions.Item label="Utilization">
                      <Progress
                        percent={
                          (selectedDepartment.budget.utilized /
                            selectedDepartment.budget.allocated) *
                          100
                        }
                        format={(percent) => `${percent?.toFixed(1)}%`}
                      />
                    </Descriptions.Item>
                  </Descriptions>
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
                    handleEditDepartment(selectedDepartment);
                  }}
                >
                  Edit Department
                </Button>
                <Button
                  type={selectedDepartment.active ? "default" : "primary"}
                  icon={
                    selectedDepartment.active ? (
                      <CloseCircleOutlined />
                    ) : (
                      <CheckCircleOutlined />
                    )
                  }
                  onClick={() => handleToggleStatus(selectedDepartment.id)}
                >
                  {selectedDepartment.active ? "Deactivate" : "Activate"}
                </Button>
              </Space>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default DepartmentManagement;
