import React, { useEffect, useState } from "react";
import {
  Button,
  Col,
  DatePicker,
  Divider,
  Flex,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Spin,
  Tag,
  theme,
  Tooltip,
} from "antd";
import {
  currencyFormat,
  getOrderStatusBadge,
  getService,
  numberList,
  orderStatus,
  paymentSelectOption,
  postService,
  renderDate,
  roleCode,
  truncateText,
} from "../../../common/utils";
import { orderUrls, sysRoleUrls } from "../../../common/serviceUrl";
import { Table } from "antd/lib";
import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  HistoryOutlined,
  SearchOutlined,
  UserOutlined,
} from "@ant-design/icons";
import OrderAction from "../OrderAction";
import OrderDtlComp from "../OrderDtlComp";
import OrderInfo from "../OrderInfo";

export default function DriverOrder({ driverList }) {
  const [form] = Form.useForm();
  const {
    token: { colorBgContainer },
  } = theme.useToken();
  const sysRoleMapId = localStorage.getItem("sysRoleMapId");
  const selectedRoleCode = localStorage.getItem("selectedRoleCode");
  const [loading, setLoading] = useState(false);
  const [orderList, setOrderList] = useState([]);
  const [refOfficeList, setRefOfficeList] = useState([]);
  const orderStatusSelectOption = [
    { label: orderStatus.CONFIRMED.name, value: orderStatus.CONFIRMED.code },
    {
      label: orderStatus.MY_BOOKED_ORDER_LIST.name,
      value: orderStatus.MY_BOOKED_ORDER_LIST.code,
    },
    { label: orderStatus.PREPARED.name, value: orderStatus.PREPARED.code },

    {
      label: orderStatus.ALLOCATED_TO_DRIVER.name,
      value: orderStatus.ALLOCATED_TO_DRIVER.code,
    },
    { label: orderStatus.GIVE_LATER.name, value: orderStatus.GIVE_LATER.code },
    { label: orderStatus.SENT.name, value: orderStatus.SENT.code },
    { label: orderStatus.DELIVERED.name, value: orderStatus.DELIVERED.code },
    { label: orderStatus.CANCELED.name, value: orderStatus.CANCELED.code },
  ];

  const driverChangeConfirmStatus = [
    orderStatus.CONFIRMED.code,
    orderStatus.PREPARED.code,
    orderStatus.ALLOCATED_TO_DRIVER.code,
  ];

  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [orderModal, setOrderModal] = useState(false);
  const [orderActionModal, setOrderActionModal] = useState(false);

  const [selectedDriverId, setSelectedDriverId] = useState(null);

  const [pager, setPager] = React.useState({
    totalElements: 0,
    totalPages: 0,
    page: 0,
    size: 10,
  });

  const getOrderListForDriver = (value) => {
    setLoading(true);
    value.statusList = value.statusList?.join(",");
    value.refOfficeIdList = value.refOfficeIdList?.join(",");
    value.sysRoleMapId = sysRoleMapId;
    value.page = pager.page;
    value.size = pager.size;
    const dateRange = value.dates;
    if (dateRange) {
      const [startDate, endDate] = dateRange;
      value.beginDate = startDate.format("YYYY-MM-DD") + " 00:00:00";
      value.endDate = endDate.format("YYYY-MM-DD") + " 23:59:59";
    }
    value.dates = null;

    if (selectedRoleCode === roleCode.DRIVER) value.driverId = sysRoleMapId;
    getService(orderUrls.getOrderListForDriver, value)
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
  };

  const getRefOfficeList = () => {
    setLoading(true);
    getService(sysRoleUrls.getRefOfficeList, { sysRoleMapId: sysRoleMapId })
      .then((result) => {
        if (result && result.length > 0) {
          setRefOfficeList(result);
          form.setFieldsValue({
            statusList:
              selectedRoleCode === roleCode.DRIVER
                ? [orderStatus.ALLOCATED_TO_DRIVER.code]
                : [orderStatus.CONFIRMED.code],
          });
          form.submit();
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getRefOfficeList();
  }, []);

  const onChangePage = async (page, pageSize) => {
    pager.size = pageSize;
    pager.page = page - 1;
    await setPager(pager);
    form.submit();
  };

  const getPhoneByPermission = (userOrder) => {
    if (userOrder.status < orderStatus.ALLOCATED_TO_DRIVER.code) return null;
    return (
      <Space>
        <b>Утас: </b>
        <Tag color="success">{userOrder.phoneMain}</Tag>
        <b> Нэмэлт: </b>
        {userOrder.phoneSecondary}
      </Space>
    );
  };

  const getAddressInfo = (uOrder) => {
    if (
      uOrder.refOffice?.isCountrySide === 1 &&
      uOrder.driverId !== sysRoleMapId
    )
      return "";

    let text = uOrder.refOffice?.name ? uOrder.refOffice?.name + " - " : "";
    if (uOrder.address) text += uOrder.address;
    return truncateText(text, 100);
  };

  const getProductDtlByPermission = (userOrder) => {
    if (!userOrder) return null;
    if (userOrder.driverId !== sysRoleMapId) return null;
    if (userOrder.orderStatus >= orderStatus.ALLOCATED_TO_DRIVER.code)
      return userOrder.dtlList?.map((dtl, ind) => (
        <OrderDtlComp
          key={ind}
          productDetail={dtl.productDetail}
          amount={dtl.amount}
          count={dtl.count}
          orderDtlPrice={dtl.productDtlAmount}
        />
      ));
  };

  const chooseOrderToDeliver = (uOrderId) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("sysRoleMapId", sysRoleMapId);
    formData.append("userOrderId", uOrderId);
    postService(orderUrls.markOrderDriverChosen, formData)
      .then((result) => {
        if (result) message.success("Амжилттай");
        form.submit();
      })
      .catch(() => setLoading(false));
  };

  const setDriverForOrder = (orderId, orderDriverId) => {
    if (!selectedDriverId) {
      message.warning("Жолооч сонгоно уу");
      return;
    }
    if (orderDriverId === selectedDriverId) {
      message.warning("Хуучин жолоочтой ижил байж болохгүйг анхаарна уу");
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append("userOrderId", orderId);
    formData.append("driverId", selectedDriverId);
    formData.append("sysRoleMapId", sysRoleMapId);

    postService(orderUrls.setDriverForOrder, formData)
      .then((result) => {
        if (result) {
          message.success("Амжилттай");
          setSelectedDriverId(null);
          form.submit();
        }
      })
      .finally(() => setLoading(false));
  };

  const setOrderSort = (userOrderId, sortNumber) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("userOrderId", userOrderId);
    formData.append("sortNumber", sortNumber);
    postService(orderUrls.setOrderSort, formData)
      .then((result) => {
        if (result) {
          void message.success("Амжилттай");
          return;
        }
        form.submit();
      })
      .finally(() => setLoading(false));
  };

  const columns = [
    {
      title: (
        <Flex vertical>
          <Flex>Үүсгэсэн огноо | Баталгаажсан огноо</Flex>
          Бусад мэдээлэл
        </Flex>
      ),
      dataIndex: "orderNo",
      key: "orderNo",
      fixed: "left",
      render: (_, record) => {
        return (
          <Flex vertical>
            <Flex>
              {renderDate(record.createdDate)}
              <Divider style={{ margin: "5px" }} type="vertical" />
              {renderDate(record.confirmedDate)}
            </Flex>
            <Space>
              <b>Код: </b>
              {record.orderNo} <b>Page: </b>
              {record.page?.name}
            </Space>
            {getPhoneByPermission(record)}
            <Flex gap="small" wrap="wrap">
              <b>Оператор: </b>
              {record.operator?.firstname} {record.operator?.phone}
              <b>Жолооч: </b>
              {record.driver?.firstname} {record.driver?.phone}
            </Flex>
          </Flex>
        );
      },
    },
    {
      title: "Барааны жагсаалт болон хаяг",
      dataIndex: "productList",
      key: "productList",
      render: (_, record) => {
        return (
          <Flex vertical>
            <Flex wrap="wrap" gap={8}>
              <Space>
                <b>Төлөв:</b>
                {getOrderStatusBadge(record.orderStatus)}{" "}
                {record.orderStatus === orderStatus.CONFIRMED.code && (
                  <>(Хүргэлтэнд гараагүй)</>
                )}
              </Space>
              {record.deliveredDate && (
                <Space>
                  <b>Хүргэгдсэн огноо:</b>
                  {renderDate(record.deliveredDate)}
                </Space>
              )}
            </Flex>
            <Space>
              <b>Хаяг: </b>
              {getAddressInfo(record)}
            </Space>
            <Flex gap="small" wrap="wrap">
              {getProductDtlByPermission(record)}
            </Flex>
          </Flex>
        );
      },
    },
    {
      title: <Flex vertical>Авах төлбөр | Үйлдэл </Flex>,
      dataIndex: "action",
      key: "action",
      align: "center",
      render: (_, record) => {
        return (
          <Flex vertical gap="small">
            <Flex justify="end" gap={4}>
              {record.orderStatus === orderStatus.ALLOCATED_TO_DRIVER.code &&
                record.driverId === sysRoleMapId && (
                  <Select
                    options={numberList}
                    defaultValue={record.driverOrder ?? 0}
                    size="small"
                    style={{ width: "80px" }}
                    onChange={(e) => setOrderSort(record.id, e)}
                  />
                )}
              <Tag color="error" style={{ fontSize: "16px" }}>
                {currencyFormat(record.totalAmount)}
              </Tag>
              {(selectedRoleCode === roleCode.DELIVERY_MANAGER ||
                selectedRoleCode === roleCode.ASSISTANT_ACCOUNTANT ||
                selectedRoleCode === roleCode.ACCOUNTANT) &&
                driverChangeConfirmStatus.includes(record.orderStatus) && (
                  <Popconfirm
                    title="Захиалга хуваарьлах"
                    onConfirm={() =>
                      setDriverForOrder(record.id, record.driverId)
                    }
                    description={
                      <Select
                        options={driverList}
                        placeholder="Жолооч сонгох"
                        style={{ minWidth: "250px" }}
                        onChange={(e) => setSelectedDriverId(e)}
                      />
                    }
                    placement="topLeft"
                  >
                    <Tooltip title="Хуваарьлах">
                      <Button
                        icon={<UserOutlined />}
                        type="primary"
                        ghost
                        size="small"
                      />
                    </Tooltip>
                  </Popconfirm>
                )}
              {!record.driverId &&
                [
                  orderStatus.CONFIRMED.code,
                  orderStatus.PREPARED.code,
                ].includes(record.orderStatus) &&
                selectedRoleCode === roleCode.DRIVER && (
                  <Popconfirm
                    title="Хүргэхээр сонгогдоо итгэлтэй байна уу?"
                    onConfirm={() => chooseOrderToDeliver(record.id)}
                    placement="topLeft"
                  >
                    <Button
                      type="primary"
                      size="small"
                      ghost
                      icon={<CheckCircleOutlined />}
                    />
                  </Popconfirm>
                )}
              <Tooltip title="Түүх">
                <Button
                  size="small"
                  icon={<HistoryOutlined />}
                  onClick={() => {
                    setSelectedOrderId(record.id);
                    setOrderActionModal(true);
                  }}
                />
              </Tooltip>
              {(record.driverId === sysRoleMapId ||
                selectedRoleCode === roleCode.DELIVERY_MANAGER) && (
                <Tooltip title="Дэлгэрэнгүй">
                  <Button
                    size="small"
                    icon={<ArrowRightOutlined />}
                    onClick={() => {
                      setSelectedOrderId(record.id);
                      setOrderModal(true);
                    }}
                  />
                </Tooltip>
              )}
            </Flex>
            <b>
              {paymentSelectOption.find((p) => p.value === record.paidType)
                ?.label ?? ""}
            </b>
          </Flex>
        );
      },
    },
  ];

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={getOrderListForDriver}>
        <Row gutter={[8, 8]}>
          <Col xs={24} sm={24} md={12} lg={12} xl={12} xxl={6}>
            <Form.Item
              label="Утасны дугаар/Захиалгын код"
              name="phoneOrOrderCode"
            >
              <Input placeholder="Утасны дугаар эсвэл захиалгын код оруулна уу" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={24} md={12} lg={12} xl={12} xxl={6}>
            <Form.Item name="refOfficeIdList" label="Аймаг/Дүүрэг">
              <Select
                placeholder="Аймаг/дүүрэг сонгоно уу"
                options={refOfficeList}
                showSearch
                allowClear
                mode="multiple"
                filterOption={(input, option) =>
                  (option?.label.toLowerCase() ?? "").includes(input)
                }
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={24} md={24} lg={16} xl={16} xxl={6}>
            <Form.Item
              label="Захиалгын төлөв"
              name="statusList"
              rules={[{ required: true, message: "Заавал сонгоно уу" }]}
            >
              <Select
                placeholder="Захиалгын төлөв сонгох"
                mode="multiple"
                options={orderStatusSelectOption}
              />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item
              label="огноо"
              name="dates"
              rules={[{ required: true, message: "Заавал оруулна уу" }]}
            >
              <DatePicker.RangePicker />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item
              label="Жолооч"
              hidden={selectedRoleCode === roleCode.DRIVER}
              name="driverId"
            >
              <Select
                placeholder="Жолоочгүй захиалга"
                options={driverList}
                allowClear
              />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item label=" ">
              <Button
                icon={<SearchOutlined />}
                type="primary"
                ghost
                onClick={form.submit}
              >
                Хайх
              </Button>
            </Form.Item>
          </Col>
          <Col span={24}>
            <Table
              rowKey="id"
              columns={columns}
              dataSource={orderList}
              style={{ backgroundColor: colorBgContainer }}
              pagination={{
                total: pager.totalElements,
                pageSizeOptions: [10, 50, 100],
                showTotal: () => `Нийт: ${pager.totalElements}`,
                onChange: onChangePage,
              }}
            />
          </Col>
        </Row>
      </Form>
      <Modal
        open={orderActionModal}
        title="Захиалгын түүх"
        footer={null}
        destroyOnClose
        width="80%"
        onCancel={() => setOrderActionModal(false)}
      >
        {orderActionModal && <OrderAction userOrderId={selectedOrderId} />}
      </Modal>
      <Modal
        open={orderModal}
        footer={null}
        destroyOnClose
        width="80%"
        onCancel={() => setOrderModal(false)}
      >
        {orderModal && (
          <OrderInfo
            userOrderId={selectedOrderId}
            refOfficeList={refOfficeList}
            warehouseList={[]}
            onSuccess={() => {
              setOrderModal(false);
              form.submit();
            }}
          />
        )}
      </Modal>
    </Spin>
  );
}
