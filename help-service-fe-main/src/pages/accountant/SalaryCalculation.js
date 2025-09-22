import React, { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Col,
  Collapse,
  DatePicker,
  Empty,
  Flex,
  Form,
  message,
  Popconfirm,
  Row,
  Select,
  Spin,
  Tag,
} from "antd";
import {
  currencyFormat,
  filterOption,
  getService,
  postService,
  roleCode,
} from "../../common/utils";
import { userUrls } from "../../common/serviceUrl";
import { CheckCircleOutlined, SearchOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

export const SalaryCalculation = ({ driverList, operatorList }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [selectedRoleCode, setSelectedRoleCode] = useState(roleCode.DRIVER);
  const [isCalculated, setIsCalculated] = useState(false);
  const [salaryDtl, setSalaryDtl] = useState(null);

  const calcUserSalary = (value) => {
    setLoading(true);
    value.salaryDate = value.salaryDate?.format("YYYY-MM-DD") ?? "";
    getService(userUrls.calcSalary, value)
      .then((result) => {
        if (result) {
          setIsCalculated(true);
          setSalaryDtl(result);
        } else {
          setSalaryDtl(null);
          setIsCalculated(false);
        }
      })
      .finally(() => setLoading(false));
  };

  const setSalaryGiven = () => {
    if (!isCalculated) {
      void message.warning(
        "Хайлт шинэчлэгдсэн байна. Цалин тооцоолох дарна уу"
      );
      return;
    }
    if (!salaryDtl) {
      void message.warning("Цалингийн мэдээлэл олдсонгүй");
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append("sysRoleMapId", salaryDtl.sysRoleMapId);
    formData.append("salaryDate", salaryDtl.salaryDate);
    formData.append("calculatedBy", localStorage.getItem("sysRoleMapId"));

    postService(userUrls.setSalaryGiven, formData)
      .then((result) => {
        if (result) {
          void message.success("Тухайн өдрийн цалин олгогдсон төлөвт шилжлээ");
          setSalaryDtl(result);
          setIsCalculated(false);
        }
      })
      .finally(() => setLoading(false));
  };

  const calculatedInfo = () => {
    if (!salaryDtl) return <Tag>Тодорхойгүй</Tag>;
    return (
      <Tag color={salaryDtl.calculated ? "green" : "red"}>
        {salaryDtl.calculated ? "Олгогдсон" : "Олгогдоогүй"}
      </Tag>
    );
  };

  const operatorSalaryComp = () => {
    if (!salaryDtl)
      return (
        <Empty description="Тухайн өдрийн цалингийн мэдээлэл олдсонгүй!" />
      );
    return (
      <Row gutter={[8, 8]}>
        <Col span={8}>
          <Card
            title="Цалин бодогдоогүй хүргэгдсэн захиалгын тоо"
            bordered
            type="inner"
          >
            <Col>
              <span style={{ fontSize: "28px" }}>{salaryDtl.totalCount}</span>
            </Col>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="Нэгж үнийн мэдээлэл" bordered type="inner">
            <Col>
              <span style={{ fontSize: "28px" }}>
                {currencyFormat(salaryDtl.amount)}
              </span>
            </Col>
          </Card>
        </Col>
        <Col span={8}>
          <Card
            title="Гарт олгогдох цалин"
            bordered
            type="inner"
            extra={calculatedInfo()}
          >
            <Col>
              <Flex gap={8}>
                <span style={{ fontWeight: "bold", fontSize: "28px" }}>
                  {currencyFormat(salaryDtl.totalAmount)}
                </span>
              </Flex>
            </Col>
          </Card>
        </Col>
      </Row>
    );
  };

  const driverSalaryComp = () => {
    if (!salaryDtl)
      return (
        <Empty description="Тухайн өдрийн цалингийн мэдээлэл олдсонгүй!" />
      );
    return (
      <Row gutter={[8, 8]}>
        <Col span={12}>
          <Card title="Хүргэлтийн мэдээлэл" bordered type="inner">
            <Col>
              <Flex gap={8}>
                <Badge text="Тухайн өдрийн нийт хүргэх тоо: " color="lime" />
                <b>{salaryDtl.totalCount}</b>
              </Flex>
              <Flex gap={8}>
                <Badge text="Тухайн өдрийн нийт цуцлагдсан тоо: " color="red" />
                <span>{salaryDtl.canceledCount}</span>
              </Flex>
              <Flex gap={8}>
                <Badge
                  text="Тухайн өдрийн нийт хойшлуулсан тоо: "
                  color="orange"
                />
                <span>{salaryDtl.postponedCount}</span>
              </Flex>
              <Flex gap={8}>
                <Badge
                  text="Тухайн өдрийн нийт хүргэгдсэн тоо: "
                  color="green"
                />
                <b>{salaryDtl.deliverCount}</b>
              </Flex>
            </Col>
          </Card>
        </Col>
        <Col span={12}>
          <Card
            title="Цалин тооцооллын мэдээлэл"
            bordered
            type="inner"
            extra={calculatedInfo()}
          >
            <Col>
              <Flex gap={8}>
                <Badge text="Нэгж хүргэлтийн үнэ: " color="volcano" />
                <span>{currencyFormat(salaryDtl.amount)}</span>
              </Flex>
              <Flex gap={8}>
                <Badge text="Тухайн өдрийн хүргэлтийн хувь: " color="blue" />
                <span>{salaryDtl.percent}%</span>
              </Flex>
              <Flex gap={8}>
                <Badge text="Нийт гарт олгох цалин: " color="green" />
                <b style={{ fontSize: "18px" }}>
                  {currencyFormat(salaryDtl.totalAmount)}
                </b>
              </Flex>
            </Col>
          </Card>
        </Col>
      </Row>
    );
  };

  return (
    <Spin spinning={loading}>
      <Form layout="vertical" onFinish={calcUserSalary} form={form}>
        <Row gutter={[8, 0]}>
          <Col span={4}>
            <Form.Item
              label="Төрөл"
              name="roleCode"
              initialValue={roleCode.DRIVER}
              rules={[{ required: true, message: "Заавал сонгоно уу" }]}
            >
              <Select
                placeholder="Төрөл сонгоно уу"
                options={[
                  { value: roleCode.OPERATOR, label: "Оператор" },
                  { value: roleCode.DRIVER, label: "Жолооч" },
                ]}
                value={selectedRoleCode}
                onChange={(e) => {
                  setIsCalculated(false);
                  setSelectedRoleCode(e);
                  setSalaryDtl(null);
                  form.setFieldsValue({
                    orderStatuses: null,
                    sysRoleMapId: null,
                  });
                }}
              />
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item
              label={
                selectedRoleCode === roleCode.OPERATOR
                  ? "Оператор"
                  : "Хүргэлтийн ажилтан"
              }
              name="sysRoleMapId"
              rules={[{ required: true, message: "Заавал сонгоно уу" }]}
            >
              <Select
                showSearch
                placeholder="Төрөл сонгоно уу"
                filterOption={filterOption}
                onChange={() => setIsCalculated(false)}
                options={
                  selectedRoleCode === roleCode.OPERATOR
                    ? operatorList
                    : driverList
                }
              />
            </Form.Item>
          </Col>
          {selectedRoleCode === roleCode.DRIVER && (
            <Col>
              <Form.Item
                label="Цалин тооцох өдөр"
                name="salaryDate"
                rules={[{ required: true, message: "Заавал сонгоно уу" }]}
                initialValue={dayjs()}
              >
                <DatePicker onChange={() => setIsCalculated(false)} />
              </Form.Item>
            </Col>
          )}
          {selectedRoleCode === roleCode.OPERATOR && (
            <Col>
              <Form.Item
                label="Цалин тооцох өдөр"
                name="salaryDate"
                rules={[{ required: true, message: "Заавал сонгоно уу" }]}
                initialValue={dayjs()}
              >
                <DatePicker onChange={() => setIsCalculated(false)} />
              </Form.Item>
            </Col>
          )}
          <Col>
            <Form.Item label=" ">
              <Button
                type="primary"
                ghost
                icon={<SearchOutlined />}
                htmlType="submit"
              >
                Цалин тооцоолох
              </Button>
            </Form.Item>
          </Col>
        </Row>
        <Row justify="end" gutter={[8, 8]}>
          <Col span={24}>
            {selectedRoleCode === roleCode.DRIVER
              ? driverSalaryComp()
              : operatorSalaryComp()}
          </Col>
          <Col>
            <Popconfirm
              title="Тухайн үйлдлийг хийхдээ итгэлтэй байна уу!"
              onConfirm={setSalaryGiven}
              placement="topRight"
            >
              <Button icon={<CheckCircleOutlined />} type="primary">
                Цалинг олгосоноор тэмдэглэх
              </Button>
            </Popconfirm>
          </Col>
          <Col span={24}>
            <Collapse />
          </Col>
        </Row>
      </Form>
    </Spin>
  );
};
