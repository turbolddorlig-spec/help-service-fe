import React, {useState} from "react";
import {Button, Col, DatePicker, Flex, Form, message, Row, Select, Spin, Tooltip} from "antd";
import {
  currencyFormat,
  filterOption,
  getOrderStatusBadgeForDriver,
  getService,
  orderStatus,
  renderDate,
  roleCode
} from "../../common/utils";
import {orderUrls} from "../../common/serviceUrl";
import {Table} from "antd/lib";
import OrderDtlComp from "../order/OrderDtlComp";
import {QuestionCircleOutlined, SearchOutlined} from "@ant-design/icons";

const operatorStatusList = [
  {value: orderStatus.PAYMENT_PENDING.code, label: orderStatus.PAYMENT_PENDING.name},
  {value: orderStatus.CONFIRMED.code, label: orderStatus.CONFIRMED.name},
  {value: orderStatus.PREPARED.code, label: orderStatus.PREPARED.name},
  {value: orderStatus.ALLOCATED_TO_DRIVER.code, label: orderStatus.ALLOCATED_TO_DRIVER.name},
  {value: orderStatus.SENT.code, label: orderStatus.SENT.name},
  {value: orderStatus.DELIVERED.code, label: orderStatus.DELIVERED.name},
];

const driverStatusList = [
  {value: orderStatus.ALLOCATED_TO_DRIVER.code, label: orderStatus.ALLOCATED_TO_DRIVER.name},
  {value: orderStatus.SENT.code, label: orderStatus.SENT.name},
  {value: orderStatus.DELIVERED.code, label: orderStatus.DELIVERED.name},
];

export default function SalaryList({operatorList, driverList}) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const [orderList, setOrderList] = useState([]);
  const [selectedRoleCode, setSelectedRoleCode] = useState(roleCode.DRIVER);

  const [pager, setPager] = React.useState({
    totalElements: 0,
    totalPages: 0,
    page: 0,
    size: 10
  });

  const getOrderListForSalary = (value) => {
    if (!selectedRoleCode) {
      void message.warning("Эрхийн төрөл сонгоно уу!");
      return;
    }
    setLoading(true);
    value.orderStatuses = selectedRoleCode === roleCode.OPERATOR ? value.orderStatuses?.join(",") : value.orderStatuses;
    value.roleCode = selectedRoleCode;
    value.page = pager.page;
    value.size = pager.size;

    const dateRange = value.dates;
    if (dateRange) {
      const [startDate, endDate] = dateRange;
      value.beginDate = startDate.format('YYYY-MM-DD') + " 00:00:00";
      value.endDate = endDate.format('YYYY-MM-DD') + " 23:59:59";
    }
    value.dates = null;
    getService(orderUrls.getOrderListForSalary, value)
      .then((result) => {
        if (result) {
          setOrderList(result.content);
          setPager({
            totalElements: result.totalElements,
            totalPages: result.totalPages,
            size: pager.size,
            page: pager.page,
          });
        }
      })
      .finally(() => setLoading(false));
  }

  const onChangePage = async (page, pageSize) => {
    pager.size = pageSize;
    pager.page = page - 1;
    await setPager(pager);
    form.submit();
  };

  const columns = [
    {
      title: "Огноо",
      dataIndex: "date",
      key: "date",
      width: "300px",
      render: (_, record) => {
        return (
          <Flex vertical>
            <Flex gap="small"><b>Үүсгэсэн:</b><span>{renderDate(record.createdDate)}</span></Flex>
            <Flex gap="small"><b>Баталгаажсан:</b><span>{renderDate(record.confirmedDate)}</span></Flex>
            <Flex gap="small"><b>Хүргэгдсэн:</b><span>{renderDate(record.deliveredDate)}</span></Flex>
          </Flex>
        )
      }
    },
    {
      title: "Оператор | Жолооч",
      dataIndex: "operator",
      key: "operator",
      render: (_, record) => (
        <Flex vertical gap="small">
          <Flex gap="small">
            <b>Оператор: </b>
            <span>{record.operator?.firstname}</span>
            <span>{record.operator?.phone}</span>
          </Flex>
          <Flex gap="small">
            <b>Жолооч: </b>
            <span>{record.driver?.firstname}</span>
            <span>{record.driver?.phone}</span>
          </Flex>
        </Flex>
      )
    },
    {
      title: "Бараа",
      dataIndex: "dtlList",
      render: (_, record) => {
        return (
          <Flex gap="small">
            {
              record.dtlList?.map((dtl, ind) => <OrderDtlComp key={ind} productDetail={dtl.productDetail}
                                                              amount={dtl.amount} count={dtl.count}
                                                              orderDtlPrice={dtl.productDtlAmount} />)
            }
          </Flex>
        )
      }
    },
    {
      title: "Төлбөр",
      dataIndex: "totalAmount",
      render: (_, record) => {
        return (
          <Flex gap="small" vertical>
            <span><b>Төлөв: </b>{getOrderStatusBadgeForDriver(record.orderStatus)}</span>
            <span>{currencyFormat(record.totalAmount)}</span>
          </Flex>
        )
      }
    },
  ];

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={getOrderListForSalary}>
        <Row gutter={[8, 8]}>
          <Col span={4}>
            <Form.Item label="Төрөл" name="roleCode" initialValue={roleCode.DRIVER}>
              <Select
                placeholder="Төрөл сонгоно уу"
                options={[{value: roleCode.OPERATOR, label: "Оператор"}, {value: roleCode.DRIVER, label: "Жолооч"}]}
                value={selectedRoleCode}
                onChange={(e) => {
                  setSelectedRoleCode(e);
                  form.setFieldsValue({orderStatuses: null, sysRoleMapId: null})
                }}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item label="Төлөв" name="orderStatuses" rules={[{required: true, message: "Заавал сонгоно уу"}]}>
              <Select
                mode={selectedRoleCode === roleCode.OPERATOR ? "multiple" : ""}
                placeholder="Төлөв сонгоно уу"
                options={selectedRoleCode === roleCode.OPERATOR ? operatorStatusList : driverStatusList}
              />
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item
              label={selectedRoleCode === roleCode.OPERATOR ? "Оператор" : "Хүргэлтийн ажилтан"}
              name="sysRoleMapId"
              rules={[{required: true, message: "Заавал оруулна уу"}]}
            >
              <Select
                placeholder="Төрөл сонгоно уу"
                options={selectedRoleCode === roleCode.OPERATOR ? operatorList : driverList}
                showSearch
                filterOption={filterOption}
              />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item
              label={selectedRoleCode === roleCode.OPERATOR ? "Баталгаажсан огноо" : <Flex gap="small">Хүргэгдсэн огноо
                <Tooltip
                  title="Хүргэлтийн ажилтаны хувьд хүргэлтэн гарсан захиалгаар хайж буй тохиолдолд хүргэгдсэн огноо хамаарахгүй"
                >
                  <QuestionCircleOutlined />
                </Tooltip>
              </Flex>
              }
              name="dates"
              rules={[{required: true, message: "Заавал оруулна уу"}]}
            >
              <DatePicker.RangePicker />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item label=" ">
              <Button icon={<SearchOutlined />} type="primary" ghost htmlType="submit">Хайх</Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
      <Col span={24}>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={orderList}
          pagination={{
            total: pager.totalElements,
            pageSizeOptions: [10, 50, 100],
            showTotal: () => `Нийт: ${pager.totalElements}`,
            onChange: onChangePage,
          }}
        />
      </Col>
    </Spin>
  )
}