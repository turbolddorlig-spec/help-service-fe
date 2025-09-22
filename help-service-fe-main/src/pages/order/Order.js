import React, { useEffect, useState } from "react";
import {
  Button,
  Col,
  DatePicker,
  Divider,
  Flex,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Spin,
  Tag,
  Tooltip,
} from "antd";
import {
  ArrowRightOutlined,
  HistoryOutlined,
  MergeCellsOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { Table } from "antd/lib";
import {
  currencyFormat,
  filterOption,
  getOrderStatusBadge,
  getOrderStatusForSelect,
  getService,
  paymentSelectOption,
  renderDate,
  roleCode,
  rowClassName,
  truncateText,
} from "../../common/utils";
import OrderAction from "./OrderAction";
import { orderUrls } from "../../common/serviceUrl";
import OrderInfo from "./OrderInfo";
import OrderDtlComp from "./OrderDtlComp";
import PrepareOrderList from "./PrepareOrderList";
import { GetProductFromDriver } from "./GetProductFromDriver";

const { RangePicker } = DatePicker;

export default function Order({
  pageList,
  defaultPageList,
  defaultOrderStatuses,
  defaultAccountantStatus,
  keyValue,
  warehouseList,
  refOfficeList,
  operatorList,
  driverList,
}) {
  const selectedRoleCode = localStorage.getItem("selectedRoleCode");
  const sysRoleMapId = localStorage.getItem("sysRoleMapId");
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [orderList, setOrderList] = useState([]);

  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [orderModal, setOrderModal] = useState(false);
  const [orderActionModal, setOrderActionModal] = useState(false);
  const [unionPrepareModal, setUnionPrepareModal] = useState(false);
  const [driverProductModal, setDriverProductModal] = useState(false);

  const [pager, setPager] = useState({
    totalElements: 0,
    totalPages: 0,
    page: 0,
    size: 100, // Энд 100-г анхнаас нь онооно
  });

  const getAddressInfo = (uOrder) => {
    let text = uOrder.refOffice?.name ? uOrder.refOffice?.name + " - " : "";
    if (uOrder.address) text += uOrder.address;
    return truncateText(text, 100);
  };

  const getProductDtlByPermission = (userOrder) => {
    if (!userOrder) return null;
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
            <Space>
              <b>Утас: </b>
              <a href={`tel:${record.phoneMain}`}>{record.phoneMain}</a>
              <b> Нэмэлт: </b>
              {record.phoneSecondary}
            </Space>
            <Flex gap="small" wrap="wrap">
              <b>Үүсгэсэн: </b>
              {record?.createdUser?.firstname} {record?.createdUser?.phone}
              {/* <b>Баталгаажуулсан: </b> */}
              <b>Page: </b>
              {record.page?.name}
              {record.operator?.firstname} {record.operator?.phone}
            </Flex>
            {/* <Space>
              <b>Код: </b>
              {record.orderNo}
            </Space> */}
            <Flex gap="small">
              <b>Жолооч:</b>
              {record.driver?.firstname} {record.driver?.phone}
            </Flex>
            <Flex>
              {renderDate(record.createdDate)}
              <Divider style={{ margin: "5px" }} type="vertical" />
              {renderDate(record.confirmedDate)}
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
            <Flex wrap="wrap">
              <Space>
                <b>Төлөв:</b>
                {getOrderStatusBadge(record.orderStatus)}|<b>Төлбөр:</b>
                <span>
                  {record.paidType
                    ? paymentSelectOption.find(
                        (ph) => ph.value === record.paidType
                      )?.label
                    : "_"}
                </span>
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
              <span style={{ fontWeight: "bold" }}>
                {getAddressInfo(record)}
              </span>
            </Space>
            <Flex gap="small" wrap="wrap">
              {getProductDtlByPermission(record)}
            </Flex>
          </Flex>
        );
      },
    },
    {
      title: <Flex vertical>Авах төлбөр | Үйлдэл</Flex>,
      dataIndex: "action",
      key: "action",
      align: "center",
      render: (_, record) => {
        return (
          <Flex justify="end" gap={8}>
            <Tag color="error" style={{ fontSize: "16px" }}>
              {currencyFormat(record.totalAmount)}
            </Tag>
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
            {selectedRoleCode === roleCode.WAREHOUSE_EMP && (
              <Tooltip title="Бараа хүлээн авах">
                <Button
                  type="primary"
                  ghost
                  icon={<MergeCellsOutlined />}
                  size="small"
                  onClick={() => {
                    setSelectedOrderId(record.id);
                    setDriverProductModal(true);
                  }}
                />
              </Tooltip>
            )}
            <Tooltip title="Дэлгэрэнгүй">
              <Button
                size="small"
                type="primary"
                icon={<ArrowRightOutlined />}
                onClick={() => {
                  setSelectedOrderId(record.id);
                  setOrderModal(true);
                }}
              />
            </Tooltip>
          </Flex>
        );
      },
    },
  ];

  const getOrderList = (value) => {
    setLoading(true);
    value.status = value.status?.join(",");
    value.pageId = value.pageId?.join(",");
    value.sysRoleMapId = localStorage.getItem("sysRoleMapId");
    value.page = pager.page;
    value.size = pager.size;
    value.driverId = value.driverId ?? "";
    value.operatorId = value.operatorId ?? "";
    if (value.confirmDate) {
      const formattedRange = value.confirmDate.map(
        (date) => date.format("YYYY-MM-DD") // Та энэ форматыг backend дээр заасан форматтай тохируулж өгөх хэрэгтэй
      );
      value.confirmDate = formattedRange.join(",");
    }
    getService(orderUrls.getOrderList, value)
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

  useEffect(() => {
    form.setFieldsValue({
      status:
        selectedRoleCode === roleCode.ASSISTANT_ACCOUNTANT
          ? defaultAccountantStatus
          : defaultOrderStatuses,
      pageId:
        selectedRoleCode === roleCode.OPERATOR
          ? defaultPageList?.map((r) => r.value + "")
          : pageList?.map((r) => r.value + ""),
      driverId: selectedRoleCode === roleCode.DRIVER ? sysRoleMapId : null,
    });
    form.submit();
  }, [keyValue]);

  const onChangePage = async (page, pageSize) => {
    setPager((prev) => ({
      ...prev,
      size: pageSize, // Энэ мөр чухал
      page: page - 1,
    }));
    form.submit();
  };

  return (
    <Spin spinning={loading}>
      <Row>
        <Col span={24}>
          <Form layout="vertical" onFinish={getOrderList} form={form}>
            <Row gutter={[16, 0]}>
              <Col xs={18} sm={24} md={8} lg={8} xl={8} xxl={5}>
                <Form.Item label="Утасны дугаар" name="phoneOrOrderCode">
                  <Input placeholder="Утасны дугаар эсвэл захиалгын код оруулна уу" />
                </Form.Item>
              </Col>

              {selectedRoleCode === roleCode.ASSISTANT_ACCOUNTANT ? (
                <Col xs={24} sm={24} md={16} lg={16} xl={8} xxl={10}>
                  <Form.Item label="Захиалгын төлөв" name="status">
                    <Select
                      placeholder="Захиалгын төлөв сонгох"
                      options={getOrderStatusForSelect().filter(
                        (option) => [4, 8, 10, 9].includes(option.value) // Зөвхөн 4, 8, 10 , 9 утгатайг авна
                      )}
                      mode="multiple"
                      allowClear
                    />
                  </Form.Item>
                </Col>
              ) : (
                <Col xs={24} sm={24} md={16} lg={16} xl={8} xxl={10}>
                  <Form.Item label="Захиалгын төлөв" name="status">
                    <Select
                      placeholder="Захиалгын төлөв сонгох"
                      options={getOrderStatusForSelect()}
                      mode="multiple"
                      allowClear
                    />
                  </Form.Item>
                </Col>
              )}
              {selectedRoleCode === roleCode.ASSISTANT_ACCOUNTANT
                ? ""
                : ![roleCode.DRIVER, roleCode.WAREHOUSE_EMP].includes(
                    localStorage.getItem("selectedRoleCode")
                  ) && (
                    <Col xs={24} sm={24} md={8} lg={8} xl={8} xxl={5}>
                      <Form.Item label="Page" name="pageId">
                        <Select
                          placeholder="Page"
                          options={pageList}
                          mode="multiple"
                          allowClear
                        />
                      </Form.Item>
                    </Col>
                  )}
              {selectedRoleCode === roleCode.ASSISTANT_ACCOUNTANT
                ? ""
                : ![roleCode.DRIVER, roleCode.WAREHOUSE_EMP].includes(
                    selectedRoleCode
                  ) && (
                    <Col xs={24} sm={12} md={8} lg={8} xl={8} xxl={4}>
                      <Form.Item label="Оператор" name="operatorId">
                        <Select
                          placeholder="Оператор сонгоно уу"
                          options={operatorList}
                          allowClear
                        />
                      </Form.Item>
                    </Col>
                  )}
              <Col xs={24} sm={12} md={8} lg={8} xl={7} xxl={5}>
                <Form.Item label="Хүргэлтийн ажилтан" name="driverId">
                  <Select
                    placeholder="Хүргэлтийн ажилтан сонгоно уу"
                    options={driverList}
                    allowClear
                    showSearch
                    filterOption={filterOption}
                  />
                </Form.Item>
              </Col>
              <Col xs={18} sm={20} md={15} lg={12} xl={9} xxl={7}>
                <Flex gap={16}>
                  <Form.Item label="Баталгаажсан огноо" name="confirmDate">
                    <RangePicker />
                  </Form.Item>
                  <Form.Item label=" ">
                    <Button
                      type="primary"
                      ghost
                      icon={<SearchOutlined />}
                      htmlType="submit"
                    >
                      Хайх
                    </Button>
                  </Form.Item>
                </Flex>
              </Col>
              {selectedRoleCode === roleCode.WAREHOUSE_EMP && (
                <Col>
                  <Form.Item label=" ">
                    <Button
                      type="primary"
                      onClick={() => setUnionPrepareModal(true)}
                    >
                      Захиалга нэгтгэх
                    </Button>
                  </Form.Item>
                </Col>
              )}
              <Col span={24}>
                <Table
                  rowKey="id"
                  columns={columns}
                  dataSource={orderList}
                  rowClassName={rowClassName}
                  pagination={{
                    total: pager.totalElements,
                    pageSize: pager.size, // pager-ийн size-г ашиглана
                    pageSizeOptions: [10, 20, 50, 100], // Хэрэглэгч сонголт хийх боломжтой
                    showTotal: () => `Нийт: ${pager.totalElements}`,
                    onChange: onChangePage,
                  }}
                />
              </Col>
            </Row>
          </Form>
        </Col>
      </Row>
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
            warehouseList={warehouseList}
            onSuccess={() => {
              setOrderModal(false);
              form.submit();
            }}
          />
        )}
      </Modal>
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
        open={unionPrepareModal}
        title="Захиалга нэгтгэж бэлдэх"
        footer={null}
        destroyOnClose
        width="80%"
        onCancel={() => setUnionPrepareModal(false)}
      >
        {unionPrepareModal && <PrepareOrderList driverList={driverList} />}
      </Modal>
      <Modal
        open={driverProductModal}
        title="Хүргэлтийн ажилтнаас бараа хүлээн авах"
        footer={null}
        destroyOnClose
        width="80%"
        onCancel={() => setDriverProductModal(false)}
      >
        {driverProductModal && (
          <GetProductFromDriver
            userOrderId={selectedOrderId}
            driverList={driverList}
          />
        )}
      </Modal>
    </Spin>
  );
}
