import React, { useEffect, useState } from "react";
import { Button, Col, DatePicker, Form, Row, Select, Spin } from "antd";
import {
  currencyFormat,
  filterOption,
  getService,
  paymentSelectOption,
  roleCode,
} from "../../../common/utils";
import { userUrls } from "../../../common/serviceUrl";
import { Table } from "antd/lib";
import { SearchOutlined } from "@ant-design/icons";

export const ShowCalculation = () => {
  const [form] = Form.useForm();
  const sysRoleMapId = localStorage.getItem("sysRoleMapId");

  const [loading, setLoading] = useState(false);
  const [calcList, setCalcList] = useState([]);
  const [driverList, setDriverList] = useState([]);

  const columns = [
    {
      key: "1",
      title: "Хүргэлтийн ажилтан",
      dataIndex: "username",
    },
    {
      key: "2",
      title: "Төлбөрийн төрөл",
      dataIndex: "paidType",
      render: (text) => {
        let obj = paymentSelectOption.find((p) => p.value === text);
        return obj ? obj.label : "Тодорхойгүй";
      },
    },
    {
      key: "3",
      title: "Тооцоо хийсэн өдөр",
      dataIndex: "paymentDate",
    },
    {
      key: "4",
      title: "Үнийн дүн",
      dataIndex: "amount",
      render: (text) => currencyFormat(text),
    },
  ];

  const getCalculation = (value) => {
    setLoading(true);
    if (value.paidDate) value.paidDate = value.paidDate.format("YYYY-MM-DD");
    getService(userUrls.getCalculationInfoList, {
      createdBy: sysRoleMapId,
      ...value,
    })
      .then((result) => {
        if (result) {
          // paidType нь 3-аас бусад элементүүдийг шүүх
          const filteredResult = result.filter((item) => item.paidType !== 3);
          setCalcList(filteredResult);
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
    getDriverList();
  }, []);

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={getCalculation}>
        <Row gutter={[8, 0]}>
          <Col span={8}>
            <Form.Item
              label="Хүргэлтийн ажилтан"
              name="driverId"
              rules={[{ required: true, message: "Заавал оруулна уу" }]}
            >
              <Select
                options={driverList}
                showSearch
                filterOption={filterOption}
                placeholder="Хүргэлтийн ажилтнаар хайх"
              />
            </Form.Item>
          </Col>
          <Col>
            <Form.Item label="Огноо" name="paidDate">
              <DatePicker />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Гүйлгээний төрөл" name="paymentType">
              <Select
                placeholder="Гүйлгээний төрлөөр хайх"
                options={paymentSelectOption}
                showSearch
                filterOption={filterOption}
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
                htmlType="submit"
              >
                Хайх
              </Button>
            </Form.Item>
          </Col>
          <Col span={24}>
            <Table
              rowKey="id"
              size="small"
              dataSource={calcList}
              columns={columns}
            />
          </Col>
        </Row>
      </Form>
    </Spin>
  );
};
