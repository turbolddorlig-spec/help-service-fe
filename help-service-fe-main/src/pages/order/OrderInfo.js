import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  Descriptions,
  Empty,
  Form,
  Input,
  message,
  Popconfirm,
  Radio,
  Row,
  Select,
  Space,
  Spin,
  Tag,
  Tooltip,
} from "antd";
import {
  filterOption,
  getOrderStatusBadge,
  getService,
  isNullOrEmptyArray,
  orderStatus,
  paymentSelectOption,
  postService,
  renderDate,
  roleCode,
} from "../../common/utils";
import { orderUrls } from "../../common/serviceUrl";
import {
  CarOutlined,
  CheckCircleOutlined,
  CloseCircleFilled,
  DeliveredProcedureOutlined,
  MoneyCollectFilled,
  PhoneFilled,
  ToolFilled,
} from "@ant-design/icons";
import OrderDetail from "./OrderDetail";

export default function OrderInfo({
  userOrderId,
  refOfficeList,
  onSuccess,
  warehouseList,
}) {
  const loggedRoleCode = localStorage.getItem("selectedRoleCode");
  const sysRoleMapId = localStorage.getItem("sysRoleMapId");

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const [orderInfo, setOrderInfo] = useState(null);
  const [lastHistory, setLastHistory] = useState(null);

  const [selectedRadioValue, setSelectedRadioValue] = useState(null);
  const [radioOptionList, setRadioOptionList] = useState([]);
  const [isHopeless, setIsHopeless] = useState(false);
  const [isRequired, setIsRequired] = useState(false);

  const [selectedRefOffice, setSelectedRefOffice] = useState(null);

  const setRadioButtonValue = (value) => {
    setSelectedRadioValue(value);
    setIsRequired(
      [orderStatus.CONFIRMED.code, orderStatus.PAYMENT_PENDING.code].includes(
        value
      )
    );
  };

  const getStatusOption = (uOrder) => {
    const options = [];
    if (!uOrder || !uOrder.orderStatus) return options;

    let confirmOrderStatus = [];
    switch (uOrder.orderStatus) {
      case orderStatus.CREATED.code:
      case orderStatus.RECALL.code:
      case orderStatus.NOT_RESPONDED.code:
        if (loggedRoleCode === roleCode.SENIOR_OPERATOR) {
          confirmOrderStatus = [orderStatus.CANCELED];
          break;
        }
        if (loggedRoleCode === roleCode.OPERATOR)
          confirmOrderStatus = [
            orderStatus.CONFIRMED,
            orderStatus.CANCELED,
            orderStatus.PAYMENT_PENDING,
            orderStatus.RECALL,
            orderStatus.NOT_RESPONDED,
          ];

        if (
          loggedRoleCode === roleCode.OPERATOR &&
          uOrder.createdBy === sysRoleMapId
        )
          confirmOrderStatus.push(orderStatus.CANCELED);

        break;
      case orderStatus.CONFIRMED.code:
        if (loggedRoleCode === roleCode.SENIOR_OPERATOR) {
          confirmOrderStatus = [orderStatus.CANCELED, orderStatus.NO_DELIVER];
          break;
        }
        if (loggedRoleCode === roleCode.ACCOUNTANT) {
          confirmOrderStatus = [orderStatus.CANCELED];
          break;
        }
        if (loggedRoleCode === roleCode.ASSISTANT_ACCOUNTANT) {
          confirmOrderStatus = [orderStatus.CANCELED];
          break;
        }
        if (loggedRoleCode === roleCode.WAREHOUSE_EMP) {
          confirmOrderStatus = [orderStatus.PREPARED];
          break;
        }
        if (loggedRoleCode === roleCode.OPERATOR)
          confirmOrderStatus = [
            orderStatus.CANCELED,
            orderStatus.RENEWING_ORDER,
          ];

        if (
          loggedRoleCode === roleCode.OPERATOR &&
          uOrder.operatorId === sysRoleMapId
        )
          confirmOrderStatus.push(orderStatus.CANCELED);
        break;
      case orderStatus.PREPARED.code:
        if (loggedRoleCode === roleCode.SENIOR_OPERATOR) {
          confirmOrderStatus = [orderStatus.CANCELED, orderStatus.NO_DELIVER];
          break;
        }
        if (loggedRoleCode === roleCode.ASSISTANT_ACCOUNTANT) {
          confirmOrderStatus = [orderStatus.CANCELED];
          break;
        }
        if (loggedRoleCode === roleCode.ACCOUNTANT) {
          confirmOrderStatus = [orderStatus.CANCELED];
          break;
        }
        if (loggedRoleCode === roleCode.DRIVER) {
          confirmOrderStatus = [orderStatus.ALLOCATED_TO_DRIVER];
          break;
        }
        if (loggedRoleCode === roleCode.OPERATOR)
          confirmOrderStatus = [orderStatus.RENEWING_ORDER];
        break;
      case orderStatus.ALLOCATED_TO_DRIVER.code:
        if (loggedRoleCode === roleCode.SENIOR_OPERATOR) {
          confirmOrderStatus = [
            orderStatus.CANCELED,
            orderStatus.RENEWING_ORDER,
          ];
          break;
        }
        if (loggedRoleCode === roleCode.OPERATOR)
          confirmOrderStatus = [orderStatus.CANCELED];
        if (loggedRoleCode === roleCode.ASSISTANT_ACCOUNTANT) {
          confirmOrderStatus = [orderStatus.CANCELED];
          break;
        }
        if (loggedRoleCode === roleCode.ACCOUNTANT) {
          confirmOrderStatus = [orderStatus.CANCELED];
          break;
        }
        if (loggedRoleCode === roleCode.DRIVER)
          confirmOrderStatus = [
            orderStatus.DELIVERED,
            orderStatus.SENT,
            orderStatus.CANCELED,
            orderStatus.DELIVER_DELAYED,
            orderStatus.GIVE_LATER,
          ];
        break;

      case orderStatus.PAYMENT_PENDING.code:
        if (loggedRoleCode === roleCode.SENIOR_OPERATOR) {
          confirmOrderStatus = [orderStatus.CONFIRMED, orderStatus.CANCELED];
          break;
        }
        if (loggedRoleCode === roleCode.OPERATOR)
          confirmOrderStatus = [
            orderStatus.CONFIRMED,
            orderStatus.RENEWING_ORDER,
            orderStatus.CANCELED,
          ];
        break;
      case orderStatus.CANCELED.code:
        if (loggedRoleCode === roleCode.ACCOUNTANT)
          confirmOrderStatus = [orderStatus.CONFIRMED];
        break;
      case orderStatus.GIVE_LATER.code:
        if (loggedRoleCode === roleCode.DRIVER)
          confirmOrderStatus = [
            orderStatus.DELIVERED,
            orderStatus.SENT,
            orderStatus.CANCELED,
            orderStatus.DELIVER_DELAYED,
          ];
        break;
      case orderStatus.RENEWING_ORDER.code:
        if (loggedRoleCode === roleCode.SENIOR_OPERATOR) {
          confirmOrderStatus = [orderStatus.CANCELED, orderStatus.CONFIRMED];

          break;
        }
        if (loggedRoleCode === roleCode.OPERATOR)
          confirmOrderStatus = [
            orderStatus.CONFIRMED,
            orderStatus.PAYMENT_PENDING,
          ];

        if (
          loggedRoleCode === roleCode.OPERATOR &&
          uOrder.createdBy === sysRoleMapId
        )
          confirmOrderStatus.push(orderStatus.CANCELED);
        break;
      default:
        return options;
    }
    confirmOrderStatus.map((c) => {
      let opt = { value: c.code, label: c.secondName };
      options.push(opt);
      return null;
    });

    if (
      uOrder.orderStatus !== orderStatus.ALLOCATED_TO_DRIVER.code &&
      confirmOrderStatus?.length > 0
    )
      // Хүргэлтийн ажилтан үед заавал хөдөө орон нутагруу явуулсан эсвэл хүргэгдсэн эсэхийг сонгуулна
      setRadioButtonValue(confirmOrderStatus[0].code);
    setRadioOptionList(options);
  };

  const getOrderInfo = () => {
    setLoading(true);
    getService(orderUrls.getUserOrderInfo, { userOrderId })
      .then((result) => {
        if (result) {
          getStatusOption(result.userOrderInfo);
          setOrderInfo(result.userOrderInfo);
          setLastHistory(result.lastHistory); //Энэ заавал байх ёстой
          if (!result.userOrderInfo) {
            void message.error("Захиалгын мэдээлэл олдсонгүй!!");
            return;
          }
          if (result.userOrderInfo.refOfficeId && refOfficeList?.length > 0) {
            const parentOffice = refOfficeList.find((item) =>
              item.options?.some(
                (option) => option.value === result.userOrderInfo.refOfficeId
              )
            );
            const foundOption = parentOffice
              ? parentOffice.options.find(
                  (option) => option.value === result.userOrderInfo.refOfficeId
                )
              : null;

            setSelectedRefOffice(foundOption);
          }

          form.setFieldsValue({
            refOfficeId: result.userOrderInfo.refOfficeId,
            address: result.userOrderInfo.address,
            phoneSecondary: result.userOrderInfo.phoneSecondary,
          });
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getOrderInfo();
  }, []);

  if (!orderInfo || !lastHistory)
    return (
      <Spin spinning={loading}>
        <Empty description="Мэдээлэл олдсонгүй!" />
      </Spin>
    );

  const subscriberInfo = (user) => {
    if (!user) return "Алдаатай захиалга";

    if (user?.reliability === 1)
      return (
        <span>
          <Tag color="red">Найдваргүй хэрэглэгч</Tag>
        </span>
      );
    return (
      <Tooltip title="Хэрэв асуудалтай захиалагч бол энд харагдана">
        Хэвийн
      </Tooltip>
    );
  };

  const getSubmittedDate = () => {
    if (orderInfo.orderStatus === orderStatus.PAYMENT_PENDING.code)
      return "Төлбөр хүлээгдэж байна";
    if (orderInfo.confirmedDate) return renderDate(orderInfo.confirmedDate);
    return "Баталгаажаагүй байна";
  };

  const getDescriptions = () => {
    let items = [];
    items.push({
      key: "1",
      label: "Үүсгэсэн огноо",
      children: renderDate(orderInfo.createdDate),
      span: { xs: 3, sm: 3, md: 3, lg: 3, xl: 3, xxl: 1 },
    });
    items.push({
      key: "2",
      label: "Баталгаажсан огноо",
      children: getSubmittedDate(),
      span: { xs: 3, sm: 3, md: 3, lg: 3, xl: 2, xxl: 1 },
    });
    items.push({
      key: "3",
      label: "Захиалгын төлөв",
      children: getOrderStatusBadge(orderInfo.orderStatus),
      span: { xs: 3, sm: 3, md: 3, lg: 3, xl: 1, xxl: 1 },
    });
    items.push({
      key: "4",
      label: "Үндсэн тэмдэглэл",
      children: orderInfo.note,
      span: { xs: 3, sm: 3, md: 3, lg: 3, xl: 2, xxl: 2 },
    });
    items.push({
      key: "5",
      label: "Захиалагчийн төлөв",
      children: subscriberInfo(orderInfo.subscriber),
      span: { xs: 3, sm: 3, md: 3, lg: 3, xl: 1, xxl: 1 },
    });
    if (lastHistory.description !== orderInfo.note)
      items.push({
        key: "6",
        label: "Сүүлийн тайлбар",
        children: lastHistory.description,
        span: 3,
      });
    return items;
  };

  const saveUserOrder = (value) => {
    let url = "";
    switch (selectedRadioValue) {
      case orderStatus.CONFIRMED.code:
        url = orderUrls.confirmUserOrder;
        break;
      case orderStatus.RECALL.code:
        url = orderUrls.markOrderRecall;
        break;
      case orderStatus.NOT_RESPONDED.code:
        url = orderUrls.markOrderNotResponded;
        break;
      case orderStatus.CANCELED.code:
        url = orderUrls.cancelUserOrder;
        break;
      case orderStatus.PREPARED.code:
        url = orderUrls.markOrderPrepared;
        break;
      case orderStatus.ALLOCATED_TO_DRIVER.code:
        url = orderUrls.allocateOrderToDriver;
        break;
      case orderStatus.GIVE_LATER.code:
        url = orderUrls.giveLaterOrderToDriver;
        break;
      case orderStatus.SENT.code:
        url = orderUrls.markOrderSent;
        break;
      case orderStatus.DELIVERED.code:
        url = orderUrls.markOrderDelivered;
        break;
      case orderStatus.RENEWING_ORDER.code:
        url = orderUrls.renewOrder;
        break;
      case orderStatus.PAYMENT_PENDING.code:
        url = orderUrls.paymentPending;
        break;
      case orderStatus.NO_DELIVER.code:
        url = orderUrls.noDeliverGotIt;
        break;
      case orderStatus.DELIVER_DELAYED.code:
        url = orderUrls.delayUserOrder;
        break;
      default:
        message.warning("Үйлдлийн төлөв буруу байна!");
        return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("userOrderId", userOrderId);
    formData.append("sysRoleMapId", localStorage.getItem("sysRoleMapId"));
    formData.append("refOfficeId", value.refOfficeId ?? "");
    formData.append("phoneSecondary", value.phoneSecondary ?? "");
    formData.append("address", value.address ?? "");
    formData.append("note", value.description ?? "");
    formData.append("isHopeless", isHopeless === true ? 1 : 0);
    formData.append("warehouseId", value.warehouseId ?? "");
    formData.append("paidType", value.paidType ?? "");

    postService(url, formData)
      .then((result) => {
        if (result) {
          message.success("Амжилттай");
          onSuccess();
        }
      })
      .finally(() => setLoading(false));
  };

  const onChangeRadio = ({ target: { value } }) => {
    setRadioButtonValue(value);
  };

  const renderWarehouseForSelect = () => {
    if (isNullOrEmptyArray(warehouseList)) return [];
    let optionList = [];
    warehouseList.forEach((w) => {
      let option = { value: w.id, label: w.name };
      optionList.push(option);
    });
    return optionList;
  };

  const getSubmitButton = () => {
    let btnTxt = "";
    let isDanger = false;
    let icon = <CheckCircleOutlined />;
    switch (selectedRadioValue) {
      case orderStatus.RECALL.code:
      case orderStatus.NOT_RESPONDED.code:
        btnTxt = "Тэмдэгдэлх";
        icon = <PhoneFilled />;
        break;
      case orderStatus.CANCELED.code:
        btnTxt = "Цуцлах";
        icon = <CloseCircleFilled />;
        isDanger = true;
        break;
      case orderStatus.PAYMENT_PENDING.code:
        btnTxt = "Зөвшөөрөх";
        icon = <MoneyCollectFilled />;
        break;
      case orderStatus.CONFIRMED.code:
        btnTxt = "Баталгаажуулах";
        icon = <MoneyCollectFilled />;
        break;
      case orderStatus.PREPARED.code:
        btnTxt = "Бэлтгэгдсэн";
        icon = <CheckCircleOutlined />;
        break;
      case orderStatus.ALLOCATED_TO_DRIVER.code:
        btnTxt = "Хүргэх";
        icon = <CarOutlined />;
        break;
      case orderStatus.SENT.code:
        btnTxt = "Унаанд тавих";
        icon = <CarOutlined />;
        break;
      case orderStatus.DELIVERED.code:
        btnTxt = "Хүргэгдсэн";
        icon = <DeliveredProcedureOutlined />;
        break;
      case orderStatus.RENEWING_ORDER.code:
        btnTxt = "Шинэчлэх";
        icon = <ToolFilled />;
        break;
      case orderStatus.NO_DELIVER.code:
        btnTxt = "Батлах";
        icon = <DeliveredProcedureOutlined />;
        break;
      case orderStatus.DELIVER_DELAYED.code:
        btnTxt = "Хүргэлт хойшлуулах";
        icon = <DeliveredProcedureOutlined />;
        isDanger = true;
        break;
      case orderStatus.GIVE_LATER.code:
        btnTxt = "Дараа өгөх";
        icon = <DeliveredProcedureOutlined />;
        isDanger = true;
        break;
      default:
        break;
    }
    return (
      <Button type="primary" ghost icon={icon} danger={isDanger}>
        {btnTxt}
      </Button>
    );
  };

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={saveUserOrder}>
        <Row gutter={[16, 0]} justify="end">
          <Col span={24} style={{ marginBottom: "20px" }}>
            <Descriptions
              title={
                "Захиалгын дэлгэрэнгүй: " +
                orderInfo.orderNo +
                " / " +
                orderInfo.phoneMain
              }
              bordered
              items={getDescriptions()}
            />
          </Col>
          <Col xs={24} sm={24} md={24} lg={24} xl={12} xxl={12}>
            <Form.Item label="Баталгаажуулалтын төрөл">
              <Radio.Group
                options={radioOptionList}
                onChange={onChangeRadio}
                value={selectedRadioValue}
                buttonStyle="solid"
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={12} lg={12} xl={6} xxl={6}>
            <Form.Item
              name="refOfficeId"
              label="Аймаг/Дүүрэг"
              rules={[
                {
                  required: isRequired,
                  message: "Заавал сонгоно уу",
                },
              ]}
            >
              <Select
                placeholder="Аймаг/дүүрэг сонгоно уу"
                options={refOfficeList}
                showSearch
                disabled={!isRequired}
                filterOption={filterOption}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={12} lg={12} xl={6} xxl={6}>
            <Form.Item name="phoneSecondary" label="Нэмэлт утасны дугаар">
              <Input
                placeholder="Нэмэлт холбоо барих дугаар"
                disabled={!isRequired}
              />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="address"
              label="Хүргэлтийн дэлгэрэнгүй хаяг"
              rules={[
                {
                  required: isRequired,
                  message: "Заавал оруулна уу",
                },
              ]}
            >
              <Input.TextArea
                placeholder="Хаяг оруулна уу"
                disabled={!isRequired}
              />
            </Form.Item>
          </Col>
          {orderInfo &&
            orderInfo.orderStatus !== orderStatus.CONFIRMED.code && (
              <Col span={24}>
                <Card title="Барааны дэлгэрэнгүй ">
                  <OrderDetail
                    userOrderId={userOrderId}
                    actionOrderStatus={selectedRadioValue}
                  />
                </Card>
              </Col>
            )}
          <Col span={24}>
            <Form.Item
              name="description"
              label="Нэмэлт тайлбар /Тухайн үйлдлийн түүх болж үлдэнэ/"
              hidden={
                [
                  orderStatus.DELIVERED.code,
                  orderStatus.SENT.code,
                  orderStatus.CANCELED.code,
                ].includes(orderInfo?.orderStatus) || !selectedRadioValue
              }
              rules={[
                {
                  required:
                    isHopeless ||
                    [
                      orderStatus.SENT.code,
                      orderStatus.CANCELED.code,
                      orderStatus.DELIVER_DELAYED.code,
                    ].includes(selectedRadioValue),
                  message: "Заавал оруулна уу",
                },
              ]}
            >
              <Input.TextArea placeholder="Тайлбар оруулна уу" />
            </Form.Item>
          </Col>
          <Col span={selectedRadioValue > 0 ? 6 : 24}>
            {[
              orderStatus.ALLOCATED_TO_DRIVER.code,
              orderStatus.GIVE_LATER.code,
            ].includes(orderInfo?.orderStatus) &&
              [orderStatus.SENT.code, orderStatus.DELIVERED.code].includes(
                selectedRadioValue
              ) && (
                <>
                  <Form.Item>
                    <Checkbox onChange={(e) => setIsHopeless(e.target.checked)}>
                      Найдваргүй харилцагчаар тэмдэглэх
                    </Checkbox>
                  </Form.Item>
                  <Form.Item
                    name="paidType"
                    rules={[{ required: true, message: "Заавал сонгоно уу" }]}
                  >
                    <Radio.Group
                      options={paymentSelectOption.filter(
                        (py) => py.value !== 4
                      )}
                      buttonStyle="solid"
                    />
                  </Form.Item>
                </>
              )}
            {[
              orderStatus.RENEWING_ORDER.code,
              orderStatus.CANCELED.code,
            ].includes(selectedRadioValue) &&
              orderInfo?.productRemovedWarehouse === 1 && (
                <Form.Item
                  rules={[{ required: true, message: "Заавал сонгоно уу" }]}
                  name="warehouseId"
                >
                  <Select
                    placeholder="Бараа буцаах агуулах сонгоно уу"
                    options={renderWarehouseForSelect()}
                  />
                </Form.Item>
              )}
          </Col>
          {selectedRadioValue > 0 && (
            <Col span={18} style={{ textAlign: "right" }}>
              <Form.Item
                hidden={[
                  orderStatus.DELIVERED.code,
                  orderStatus.SENT.code,
                  orderStatus.NO_DELIVER.code,
                ].includes(orderInfo?.orderStatus)}
              >
                <Space>
                  {selectedRadioValue === orderStatus.CONFIRMED.code &&
                    selectedRefOffice?.countrySide === 1 && (
                      <Alert
                        showIcon
                        type="info"
                        message="Төлбөр хүлээгдэж буй захиалга баталгаажуулах үед төлбөр төлөгдсөн болохыг анхаарна уу!"
                      />
                    )}
                  <Popconfirm
                    title="Итгэлтэй байна уу!"
                    onConfirm={form.submit}
                  >
                    {getSubmitButton()}
                  </Popconfirm>
                </Space>
              </Form.Item>
            </Col>
          )}
          {!selectedRadioValue &&
            orderInfo?.orderStatus === orderStatus.CONFIRMED.code && (
              <Col span={24}>
                <Alert showIcon description="Захиалга бэлтгэгдээгүй байна" />
              </Col>
            )}
        </Row>
      </Form>
    </Spin>
  );
}
