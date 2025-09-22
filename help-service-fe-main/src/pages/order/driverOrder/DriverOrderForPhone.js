import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  Button,
  Checkbox,
  Col,
  Collapse,
  Divider,
  Empty,
  Flex,
  Form,
  Input,
  Menu,
  message,
  Modal,
  Pagination,
  Popconfirm,
  Row,
  Select,
  Spin,
  Tooltip,
  DatePicker,
} from "antd";
import { CheckCircleOutlined, SearchOutlined } from "@ant-design/icons";
import {
  currencyFormat,
  filterOption,
  getOrderStatusBadgeForDriver,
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
import TextArea from "antd/es/input/TextArea";
import OrderDtlComp from "../OrderDtlComp";
import MergeAndDeliverOrders from "./MergeAndDeliverOrders";
import dayjs from "dayjs";

const STATUS_MENU_ITEMS = [
  { label: "Хүргэлтэнд гарсан", key: orderStatus.ALLOCATED_TO_DRIVER.code },
  { label: orderStatus.GIVE_LATER.name, key: orderStatus.GIVE_LATER.code },
  { label: orderStatus.PREPARED.name, key: orderStatus.PREPARED.code },
  { label: orderStatus.CONFIRMED.name, key: orderStatus.CONFIRMED.code },
  { label: orderStatus.SENT.name, key: orderStatus.SENT.code },
  { label: orderStatus.DELIVERED.name, key: orderStatus.DELIVERED.code },
  {
    label: orderStatus.MY_BOOKED_ORDER_LIST.name,
    key: orderStatus.MY_BOOKED_ORDER_LIST.code,
  },
  { label: orderStatus.CANCELED.name, key: orderStatus.CANCELED.code },
];

const OrderDetailForm = ({ order, onConfirmDelivery, onOrderAction }) => {
  const [detailForm] = Form.useForm();
  const [description, setDescription] = useState("");
  const [isHopeless, setIsHopeless] = useState(false);
  const sysRoleMapId = localStorage.getItem("sysRoleMapId");

  const paidType = paymentSelectOption.find((p) => p.value === order.paidType);

  const handleSubmit = (values) => {
    onConfirmDelivery(
      order.id,
      { ...values, isHopeless },
      order.refOffice?.isCountrySide
    );
  };

  return (
    <Form form={detailForm} onFinish={handleSubmit}>
      <Row gutter={[8, 8]}>
        <Col span={24}>
          <b>Утас 1:</b>
          <a href={`tel:${order.phoneMain}`}>{order.phoneMain}</a>
          <b>Утас 2:</b>
          <a href={`tel:${order.phoneSecondary}`}>{order.phoneSecondary}</a>
        </Col>
        <Col span={24}>
          <b>Төлөв:</b> {getOrderStatusBadgeForDriver(order.orderStatus)}
        </Col>
        <Col span={24}>
          <b>Баталгаажсан:</b> {renderDate(order.confirmedDate)}
        </Col>
        <Col span={24}>
          <b>Хүргэгдсэн:</b> {renderDate(order.deliveredDate)}
        </Col>
        {paidType && (
          <Col span={24}>
            <b>Төлбөр:</b> {paidType.label}
          </Col>
        )}
        <Col span={24}>
          <b>Холын нэмэгдэл:</b> {currencyFormat(order.deliverAmount)}
        </Col>
        {order.otherAmount && (
          <Col span={24}>
            <b>Бусад төлбөр:</b> {currencyFormat(order.otherAmount)}
          </Col>
        )}
        <Col span={24}>
          <b>Нийт үнэ:</b> {currencyFormat(order.totalAmount)}
        </Col>
        <Col span={24}>
          <Divider style={{ margin: "2px" }} />
        </Col>
        <Col span={24}>
          {order.dtlList?.map((dtl, ind) => (
            <OrderDtlComp
              key={ind}
              productDetail={dtl.productDetail}
              amount={dtl.amount}
              count={dtl.count}
              orderDtlPrice={dtl.productDtlAmount}
            />
          ))}
        </Col>
        {(order.orderStatus === orderStatus.ALLOCATED_TO_DRIVER.code ||
          order.orderStatus === orderStatus.GIVE_LATER.code) && (
          <>
            <Col span={24}>
              <Form.Item
                name="paidType"
                rules={[
                  {
                    required: order?.paidType !== paymentSelectOption[3]?.value,
                    message: "Заавал сонгоно уу",
                  },
                ]}
              >
                <Select
                  style={{ width: "100%" }}
                  options={paymentSelectOption.filter(
                    (option) => option.value !== 555
                  )}
                  placeholder="Төлбөрийн төрөл сонгоно уу"
                  disabled={order?.paidType === paymentSelectOption[3]?.value}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="deliveryNote"
                rules={[
                  {
                    required:
                      order.refOffice?.isCountrySide !== 0 || isHopeless,
                    message: "Заавал оруулна уу",
                  },
                ]}
              >
                <TextArea
                  rows={2}
                  placeholder="Тайлбар оруулна уу"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Form.Item>
            </Col>
            <Row>
              <Col span={5}>
                <Form.Item>
                  <Tooltip title="Найдваргүй харилцагчаар тэмдэглэх">
                    <Checkbox
                      onChange={(e) => setIsHopeless(e.target.checked)}
                    />
                  </Tooltip>
                </Form.Item>
              </Col>
              <Col span={10}>
                <Popconfirm
                  title="Итгэлтэй байна уу!"
                  onConfirm={() => {
                    const formData = new FormData();
                    formData.append("userOrderId", order.id);
                    formData.append("sysRoleMapId", sysRoleMapId);
                    formData.append("note", description);
                    onOrderAction(
                      orderUrls.cancelUserOrder,
                      formData,
                      "Амжилттай"
                    );
                  }}
                >
                  <Button disabled={!description}>Цуцлах</Button>
                </Popconfirm>
              </Col>
              {order.orderStatus !== orderStatus.GIVE_LATER.code && (
                <Col span={10}>
                  <Popconfirm
                    title="Итгэлтэй байна уу!"
                    onConfirm={() => {
                      const formData = new FormData();
                      formData.append("userOrderId", order.id);
                      formData.append("sysRoleMapId", sysRoleMapId);
                      formData.append("note", description);
                      onOrderAction(
                        orderUrls.giveLaterOrderToDriver,
                        formData,
                        "Амжилттай"
                      );
                    }}
                  >
                    <Button disabled={!description}>Дараа өгөх</Button>
                  </Popconfirm>
                </Col>
              )}
              <Col span={8} style={{ textAlign: "end" }}>
                <Popconfirm
                  title="Итгэлтэй байна уу?"
                  onConfirm={() => detailForm.submit()}
                >
                  <Button type="primary" ghost>
                    {order.refOffice?.isCountrySide === 0
                      ? "Захиалга хүргэгдсэн"
                      : "Тээвэрт өгөх"}
                  </Button>
                </Popconfirm>
              </Col>
            </Row>
          </>
        )}
      </Row>
    </Form>
  );
};

const DriverOrderForPhone = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [orderList, setOrderList] = useState([]);
  const [refOfficeList, setRefOfficeList] = useState([]);
  const [currentStatus, setCurrentStatus] = useState(
    orderStatus.ALLOCATED_TO_DRIVER.code
  );
  const [mergeRequestModal, setMergeRequestModal] = useState(false);
  const [pager, setPager] = useState({
    totalElements: 0,
    totalPages: 0,
    page: 0,
    size: 10,
  });

  const sysRoleMapId = localStorage.getItem("sysRoleMapId");
  const selectedRoleCode = localStorage.getItem("selectedRoleCode");

  const fetchOrderList = useCallback(
    async (values) => {
      try {
        setLoading(true);
        const params = {
          ...values,
          statusList: currentStatus,
          refOfficeIdList: values.refOfficeIdList?.join(","),
          sysRoleMapId,
          page: pager.page,
          size: pager.size,
          ...(values.dates && {
            beginDate: values.dates[0].format("YYYY-MM-DD") + " 00:00:00",
            endDate: values.dates[1].format("YYYY-MM-DD") + " 23:59:59",
          }),
          ...(selectedRoleCode === roleCode.DRIVER && {
            driverId: sysRoleMapId,
          }),
        };
        delete params.dates;

        const result = await getService(
          orderUrls.getOrderListForDriver,
          params
        );
        setOrderList(result.content || []);
        setPager((prev) => ({
          ...prev,
          totalElements: result.totalElements,
          totalPages: result.totalPages,
        }));
      } catch (error) {
        message.error("Failed to fetch orders");
      } finally {
        setLoading(false);
      }
    },
    [currentStatus, pager.page, pager.size, sysRoleMapId, selectedRoleCode]
  );

  const fetchRefOfficeList = useCallback(async () => {
    try {
      setLoading(true);
      const result = await getService(sysRoleUrls.getRefOfficeList, {
        sysRoleMapId,
      });
      setRefOfficeList(result || []);
      form.submit();
    } catch (error) {
      message.error("Failed to fetch office list");
    } finally {
      setLoading(false);
    }
  }, [sysRoleMapId, form]);

  const handleOrderAction = useCallback(
    async (url, formData, successMessage) => {
      try {
        setLoading(true);
        const result = await postService(url, formData);
        if (result) {
          message.success(successMessage);
          form.submit();
        }
      } catch (error) {
        message.error(error?.response?.data?.message || "Action failed");
      } finally {
        setLoading(false);
      }
    },
    [form]
  );

  const confirmDelivery = useCallback(
    (orderId, values, isCountrySide) => {
      const formData = new FormData();
      formData.append("userOrderId", orderId);
      formData.append("sysRoleMapId", sysRoleMapId);
      formData.append("note", values.deliveryNote || "");
      formData.append("paidType", values.paidType || "");
      formData.append("isHopeless", values.isHopeless ? 1 : 0);

      const url = isCountrySide
        ? orderUrls.markOrderSent
        : orderUrls.markOrderDelivered;
      handleOrderAction(url, formData, "Амжилттай");
    },
    [sysRoleMapId, handleOrderAction]
  );

  const collapseItems = useMemo(
    () =>
      orderList.map((order) => ({
        key: order.id,
        label: (
          <Flex justify="space-between">
            <span>
              {truncateText(
                (order.refOffice?.name ? order.refOffice.name : "") +
                  (order.address || ""),
                500
              )}
            </span>
            <Flex justify="center">
              {order.orderStatus === orderStatus.ALLOCATED_TO_DRIVER.code &&
                order.driverId === sysRoleMapId && (
                  <Select
                    options={numberList}
                    defaultValue={order.driverOrder ?? 0}
                    size="small"
                    style={{ width: "80px" }}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(value) => {
                      const formData = new FormData();
                      formData.append("userOrderId", order.id);
                      formData.append("sortNumber", value);
                      handleOrderAction(
                        orderUrls.setOrderSort,
                        formData,
                        "Амжилттай"
                      );
                    }}
                  />
                )}
              {!order.driverId &&
                [
                  orderStatus.CONFIRMED.code,
                  orderStatus.PREPARED.code,
                ].includes(order.orderStatus) &&
                selectedRoleCode === roleCode.DRIVER && (
                  <Popconfirm
                    title="Хүргэхээр сонгохдоо итгэлтэй байна уу?"
                    showCancel={false}
                    onConfirm={(e) => {
                      e.stopPropagation();
                      const formData = new FormData();
                      formData.append("sysRoleMapId", sysRoleMapId);
                      formData.append("userOrderId", order.id);
                      handleOrderAction(
                        orderUrls.markOrderDriverChosen,
                        formData,
                        "Амжилттай"
                      );
                    }}
                    placement="topLeft"
                  >
                    <Button
                      type="primary"
                      size="small"
                      ghost
                      icon={<CheckCircleOutlined />}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </Popconfirm>
                )}
            </Flex>
          </Flex>
        ),
        children: (
          <OrderDetailForm
            order={order}
            onConfirmDelivery={confirmDelivery}
            onOrderAction={handleOrderAction}
          />
        ),
        collapsible: [
          orderStatus.ALLOCATED_TO_DRIVER.code,
          orderStatus.CANCELED.code,
          orderStatus.DELIVERED.code,
          orderStatus.GIVE_LATER.code,
          orderStatus.SENT.code,
        ].includes(order.orderStatus)
          ? undefined
          : "disabled",
      })),
    [
      orderList,
      sysRoleMapId,
      selectedRoleCode,
      handleOrderAction,
      confirmDelivery,
    ]
  );

  useEffect(() => {
    fetchRefOfficeList();
  }, [fetchRefOfficeList]);

  return (
    <Spin spinning={loading}>
      <Form
        form={form}
        layout="vertical"
        onFinish={fetchOrderList}
        initialValues={{ dates: [dayjs().subtract(1, "day"), dayjs()] }}
      >
        <Row gutter={[8, 0]} justify="space-between">
          <Col span={24}>
            <Form.Item>
              <Menu
                onClick={({ key }) => {
                  setCurrentStatus(key);
                  form.submit();
                }}
                selectedKeys={[currentStatus]}
                mode="horizontal"
                items={STATUS_MENU_ITEMS}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item name="refOfficeIdList">
              <Select
                placeholder="Аймаг/дүүрэг сонгоно уу"
                options={refOfficeList}
                showSearch
                allowClear
                mode="multiple"
                filterOption={filterOption}
              />
            </Form.Item>
          </Col>
          {["DELIVERED", "SENT"].includes(currentStatus) && (
            <Col span={24}>
              <Form.Item name="paidType">
                <Select
                  placeholder="Төлбөрийн төрөл сонгох"
                  options={paymentSelectOption}
                />
              </Form.Item>
            </Col>
          )}
          <Col span={20}>
            <Form.Item name="phoneOrOrderCode">
              <Input placeholder="Утасны дугаар" />
            </Form.Item>
          </Col>
          <Col>
            <Button
              icon={<SearchOutlined />}
              type="primary"
              ghost
              htmlType="submit"
            />
          </Col>
          <Col>
            <Form.Item
              label="Огноо"
              name="dates"
              rules={[{ required: true, message: "Заавал оруулна уу" }]}
            >
              <DatePicker.RangePicker />
            </Form.Item>
          </Col>
          {currentStatus === orderStatus.PREPARED.code + "" && (
            <Col span={24}>
              <Button
                type="primary"
                ghost
                style={{ width: "100%" }}
                onClick={() => setMergeRequestModal(true)}
              >
                Захиалгууд хүргэх
              </Button>
            </Col>
          )}
          {!orderList?.length && (
            <Col span={24} style={{ marginTop: "10px" }}>
              <Empty description="Мэдээлэл олдсонгүй" />
            </Col>
          )}
        </Row>
      </Form>
      <Col span={24} style={{ marginTop: "10px" }}>
        <Collapse items={collapseItems} accordion />
      </Col>
      <Col span={24} style={{ marginTop: "10px", textAlign: "end" }}>
        <Pagination
          size="small"
          total={pager.totalElements}
          showSizeChanger
          onChange={(page, pageSize) => {
            setPager((prev) => ({ ...prev, page: page - 1, size: pageSize }));
            form.submit();
          }}
          showTotal={() => `Нийт: ${pager.totalElements}`}
        />
      </Col>
      <Modal
        open={mergeRequestModal}
        title="Захиалгуудыг хүргэлтэнд авж гарах"
        onCancel={() => setMergeRequestModal(false)}
        footer={null}
        destroyOnClose
      >
        <MergeAndDeliverOrders
          onClose={() => {
            setMergeRequestModal(false);
            form.submit();
          }}
        />
      </Modal>
    </Spin>
  );
};

export default DriverOrderForPhone;
