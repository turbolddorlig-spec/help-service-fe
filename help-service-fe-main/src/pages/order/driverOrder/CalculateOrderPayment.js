import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  message,
  Popconfirm,
  Row,
  Select,
  Spin,
  Tooltip,
} from "antd";
import {
  filterOption,
  getService,
  paymentSelectOption,
  roleCode,
} from "../../../common/utils";
import { orderUrls, userUrls } from "../../../common/serviceUrl";
import { CheckCircleOutlined } from "@ant-design/icons";
import SalaryMain from "../../accountant/SalaryMain";

export default function CalculateOrderPayment() {
  const sysRoleMapId = localStorage.getItem("sysRoleMapId");
  const selectedRoleCode = localStorage.getItem("selectedRoleCode");
  const [loading, setLoading] = useState(false);

  const [paymentList, setPaymentList] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [driverList, setDriverList] = useState([]);
  const [selectedRoleMapId, setSelectedRoleMapId] = useState(null);

  const calculateOrderPayments = () => {
    if (!selectedRoleMapId) {
      void message.warning("Хүргэлтийн ажилтан сонгоно уу!");
      return;
    }
    // if (totalAmount === 0) {
    //   void message.warning("Үнийн дүн 0 байгаа тул тооцоо хийх боломжгүй.");
    //   return;
    // }
    setLoading(true);
    getService(orderUrls.calculateOrderPayments, {
      sysRoleMapId: selectedRoleMapId,
      totalAmount,
      createdBy: sysRoleMapId,
    })
      .then((result) => {
        if (result) {
          void message.success("Амжилттай");
          getCalculateOrderPaymentsInfo(selectedRoleMapId);
        }
      })
      .finally(() => setLoading(false));
  };

  const getCalculateOrderPaymentsInfo = (value) => {
    if (!value) {
      setTotalAmount(0);
      setPaymentList([]);
      setSelectedRoleMapId(null);
      return;
    }
    setLoading(true);
    setSelectedRoleMapId(value);
    getService(orderUrls.getCalculateOrderPaymentsInfo, { sysRoleMapId: value })
      .then((result) => {
        if (result) {
          setTotalAmount(result.totalAmount);

          if (result?.canceledAmount) {
            let custom = { paidType: 555, total: result?.canceledAmount };
            result.paidList.push(custom);
          }
          console.log(result.paidList);
          setPaymentList(result.paidList);
        }
      })
      .finally(() => setLoading(false));
  };

  const getDriverList = () => {
    setLoading(true);
    getService(userUrls.getUserRoleMapListByRoleCode, {
      roleCode: roleCode.DRIVER,
    })
      .then((result) => {
        if (result)
          setDriverList(
            result.map((r) => {
              return { value: r.id, label: r.userName };
            })
          );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (selectedRoleCode === roleCode.ASSISTANT_ACCOUNTANT) getDriverList();
    else getCalculateOrderPaymentsInfo(sysRoleMapId);
  }, []);

  return (
    <Spin spinning={loading}>
      <Row gutter={[8, 8]} justify="end">
        <Col span={24}>
          <Alert
            type="info"
            message="Тооцоо хийгдээгүй байгаа ХҮРГЭГДСЭН захиалгын үнийн мэдээллүүд. Та нягтлан дээр очиж тооцоо хийнэ үү."
          />
        </Col>
        {/*<Col xs={24} sm={24} md={12} lg={12} xl={12} xxl={12}>*/}
        {/*  <Select /> Энд өмнөх тооцоо хийгдсэн захиалгуудыг calculated date ээр шүүж харуулна. Хэрэв хийхээр бол*/}
        {/*</Col>*/}
        {selectedRoleCode === roleCode.ASSISTANT_ACCOUNTANT && (
          <Col span={24}>
            <Select
              options={driverList}
              placeholder="Хүргэлтийн ажилтан сонгоно уу"
              allowClear
              showSearch
              style={{ width: "100%" }}
              filterOption={filterOption}
              onChange={(value) => getCalculateOrderPaymentsInfo(value)}
            />
          </Col>
        )}
        {/* {paymentSelectOption.map((p, ind) => {
          const value = paymentList?.find(
            (payment) => p.value === payment.paidType
          );
          return (
            <Col key={ind} xs={12} sm={12} md={12} lg={6} xl={4} xxl={4}>
              <Tooltip title={p.label}>
              <Card title={p.label}>{value?.total ?? 0}</Card>
              </Tooltip>
            </Col>
          );
        })} */}
        {paymentSelectOption.map((p, ind) => {
          const value = paymentList?.find(
            (payment) => p.value === payment.paidType
          );
          return (
            <Col key={ind} xs={12} sm={12} md={12} lg={6} xl={4} xxl={4}>
              <Tooltip title={p.label}>
                <Card title={p.label}>{value?.total ?? 0}</Card>
              </Tooltip>
            </Col>
          );
        })}
        <Col xs={24} sm={24} md={24} lg={24} xl={8} xxl={8}>
          <Tooltip title="Зөвхөн БЭЛЭН болон ДАНС">
            <Card title="Нийт үнийн дүн">{totalAmount}</Card>
          </Tooltip>
        </Col>
        {selectedRoleCode === roleCode.ASSISTANT_ACCOUNTANT && (
          <Col>
            <Popconfirm
              title="Тооцоо хийгдсэнээр тэмдэглэхдээ итгэлтэй байна уу?"
              description="Зөвхөн бэлэн болон дансаар хийгдсэн хүргэлтүүд тооцоологдохыг анхаарна уу"
              onConfirm={calculateOrderPayments}
              placement="topLeft"
            >
              <Button type="primary" icon={<CheckCircleOutlined />}>
                Тооцоо хийх
              </Button>
            </Popconfirm>
          </Col>
        )}
      </Row>
      {selectedRoleCode === roleCode.DRIVER ? "" : <SalaryMain />}
    </Spin>
  );
}
