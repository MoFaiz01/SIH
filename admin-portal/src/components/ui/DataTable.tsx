import React, { useState } from "react";
import {
  Table,
  Button,
  Space,
  Input,
  Dropdown,
  Tooltip,
  Typography,
  Card,
} from "antd";
import {
  SearchOutlined,
  FilterOutlined,
  DownloadOutlined,
  ReloadOutlined,
  MoreOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import type { TableColumnsType, TableProps } from "antd";

const { Text } = Typography;

interface DataTableProps extends Omit<TableProps<any>, "columns" | "title"> {
  data: any[];
  columns: TableColumnsType<any>;
  searchable?: boolean;
  filterable?: boolean;
  exportable?: boolean;
  selectable?: boolean;
  actions?: {
    view?: (record: any) => void;
    edit?: (record: any) => void;
    delete?: (record: any) => void;
    custom?: Array<{
      label: string;
      icon?: React.ReactNode;
      onClick: (record: any) => void;
      danger?: boolean;
    }>;
  };
  bulkActions?: Array<{
    label: string;
    icon?: React.ReactNode;
    onClick: (selectedRows: any[]) => void;
    danger?: boolean;
  }>;
  title?: string;
  subtitle?: string;
  loading?: boolean;
  onRefresh?: () => void;
  onExport?: () => void;
}

const DataTable: React.FC<DataTableProps> = ({
  data,
  columns,
  searchable = true,
  filterable = true,
  exportable = true,
  selectable = false,
  actions,
  bulkActions,
  title,
  subtitle,
  loading = false,
  onRefresh,
  onExport,
  ...tableProps
}) => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState("");
  const [filteredData, setFilteredData] = useState(data);

  // Search functionality
  const handleSearch = (value: string) => {
    setSearchText(value);
    if (!value) {
      setFilteredData(data);
      return;
    }

    const filtered = data.filter((item) =>
      Object.values(item).some((val) =>
        String(val).toLowerCase().includes(value.toLowerCase()),
      ),
    );
    setFilteredData(filtered);
  };

  // Selection handlers
  const onSelectChange = (newSelectedRowKeys: React.Key[]) => {
    setSelectedRowKeys(newSelectedRowKeys);
  };

  const rowSelection =
    selectable || bulkActions
      ? {
          selectedRowKeys,
          onChange: onSelectChange,
          showSizeChanger: true,
          showQuickJumper: true,
        }
      : undefined;

  // Enhanced columns with actions
  const enhancedColumns = [...columns];

  if (actions) {
    enhancedColumns.push({
      title: "Actions",
      key: "actions",
      width: 120,
      align: "center",
      render: (_, record) => {
        const menuItems = [];

        if (actions.view) {
          menuItems.push({
            key: "view",
            label: "View",
            icon: <EyeOutlined />,
            onClick: () => actions.view!(record),
          });
        }

        if (actions.edit) {
          menuItems.push({
            key: "edit",
            label: "Edit",
            icon: <EditOutlined />,
            onClick: () => actions.edit!(record),
          });
        }

        if (actions.delete) {
          menuItems.push({
            key: "delete",
            label: "Delete",
            icon: <DeleteOutlined />,
            danger: true,
            onClick: () => actions.delete!(record),
          });
        }

        if (actions.custom) {
          actions.custom.forEach((action, index) => {
            menuItems.push({
              key: `custom-${index}`,
              label: action.label,
              icon: action.icon,
              danger: action.danger,
              onClick: () => action.onClick(record),
            });
          });
        }

        if (menuItems.length === 0) return null;

        if (menuItems.length === 1) {
          const action = menuItems[0];
          return (
            <Button
              type="text"
              size="small"
              icon={action.icon}
              onClick={action.onClick}
              danger={action.danger}
            >
              {action.label}
            </Button>
          );
        }

        return (
          <Dropdown
            menu={{ items: menuItems }}
            placement="bottomRight"
            trigger={["click"]}
          >
            <Button
              type="text"
              size="small"
              icon={<MoreOutlined />}
              style={{ padding: "4px" }}
            />
          </Dropdown>
        );
      },
    });
  }

  const selectedRows = data.filter((item) =>
    selectedRowKeys.includes(item.key || item.id),
  );

  return (
    <Card
      className="data-table-card animate-fade-in"
      style={{
        borderRadius: "12px",
        boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
        border: "1px solid #e2e8f0",
      }}
      bodyStyle={{ padding: 0 }}
    >
      {/* Table Header */}
      <div
        style={{
          padding: "24px",
          borderBottom: "1px solid #f1f5f9",
          background: "#f8fafc",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <div>
            {title && (
              <h3
                style={{
                  margin: 0,
                  marginBottom: subtitle ? "4px" : 0,
                  fontSize: "18px",
                  fontWeight: "600",
                  color: "#1e293b",
                }}
              >
                {title}
              </h3>
            )}
            {subtitle && (
              <Text
                type="secondary"
                style={{ fontSize: "14px" }}
              >
                {subtitle}
              </Text>
            )}
          </div>

          <Space>
            {searchable && (
              <Input
                placeholder="Search..."
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => handleSearch(e.target.value)}
                style={{ width: 250 }}
                allowClear
              />
            )}

            {filterable && (
              <Button icon={<FilterOutlined />} type="text">
                Filters
              </Button>
            )}

            {onRefresh && (
              <Tooltip title="Refresh">
                <Button
                  icon={<ReloadOutlined />}
                  type="text"
                  onClick={onRefresh}
                  loading={loading}
                />
              </Tooltip>
            )}

            {exportable && (
              <Tooltip title="Export">
                <Button
                  icon={<DownloadOutlined />}
                  type="text"
                  onClick={onExport}
                />
              </Tooltip>
            )}
          </Space>
        </div>

        {/* Bulk Actions */}
        {bulkActions && selectedRowKeys.length > 0 && (
          <div
            style={{
              marginTop: "16px",
              padding: "12px",
              background: "#eff6ff",
              borderRadius: "8px",
              border: "1px solid #bfdbfe",
            }}
          >
            <Space>
              <Text style={{ color: "#2563eb" }}>
                {selectedRowKeys.length} items selected
              </Text>
              <div
                style={{
                  height: "16px",
                  width: "1px",
                  background: "#93c5fd",
                }}
              />
              {bulkActions.map((action, index) => (
                <Button
                  key={index}
                  type="link"
                  size="small"
                  icon={action.icon}
                  danger={action.danger}
                  onClick={() => action.onClick(selectedRows)}
                  style={{
                    padding: "0 8px",
                    color: action.danger
                      ? "#dc2626"
                      : "#2563eb",
                  }}
                >
                  {action.label}
                </Button>
              ))}
            </Space>
          </div>
        )}
      </div>

      {/* Table */}
      <div
        style={{
          padding: "24px 24px 16px",
        }}
      >
        <Table
          {...tableProps}
          columns={enhancedColumns}
          dataSource={filteredData}
          rowSelection={rowSelection}
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} items`,
            pageSizeOptions: ["10", "20", "50", "100"],
            defaultPageSize: 20,
            size: "default",
          }}
          scroll={{ x: "max-content" }}
          style={{
            borderRadius: "8px",
          }}
        />
      </div>
    </Card>
  );
};

export default DataTable;
