import React, { useState } from "react";
import { Button, Col, Form, Input, message, Row, Select, Spin } from "antd";
import { isNotPhoneNumber, postService, roleCode } from "../../common/utils";
import { orderUrls } from "../../common/serviceUrl";
import { PlusOutlined } from "@ant-design/icons";

export default function OrderAdd({ pageList, onSuccess }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const saveOrder = (value) => {
    if (isNotPhoneNumber(value.phoneNumber)) {
      message.warning("Утасны дугаараа шалгана уу!");
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append("sysRoleMapId", localStorage.getItem("sysRoleMapId"));
    formData.append("pageId", value.pageId);
    formData.append("phone", value.phoneNumber);
    formData.append("note", value.note);
    postService(orderUrls.addUserOrder, formData)
      .then((result) => {
        if (result) {
          form.setFieldsValue({ phoneNumber: null, note: null });
          message.success("Амжилттай");
          onSuccess();
        }
      })
      .finally(() => setLoading(false));
  };
  const selectedRoleCode = localStorage.getItem("selectedRoleCode");

  return selectedRoleCode === roleCode.SENIOR_OPERATOR ||
    selectedRoleCode === roleCode.OPERATOR ? (
    <Spin spinning={loading}>
      <Form layout="vertical" form={form} onFinish={saveOrder}>
        <Row gutter={[16, 0]}>
          <Col xs={12} sm={12} md={12} lg={12} xl={6} xxl={6}>
            <Form.Item
              rules={[{ required: true, message: "Заавал сонгоно уу" }]}
              name="pageId"
            >
              <Select
                placeholder="FB Page сонгоно уу"
                options={pageList}
                allowClear
              />
            </Form.Item>
          </Col>
          <Col xs={12} sm={12} md={12} lg={12} xl={6} xxl={6}>
            <Form.Item
              rules={[{ required: true, message: "Заавал оруулна уу" }]}
              name="phoneNumber"
            >
              <Input placeholder="Утасны дугаар оруулна уу" />
            </Form.Item>
          </Col>
          <Col xs={16} sm={18} md={18} lg={18} xl={8} xxl={8}>
            <Form.Item
              rules={[{ required: true, message: "Заавал оруулна уу" }]}
              name="note"
            >
              <Input placeholder="Тэмдэглэл оруулна уу" />
            </Form.Item>
          </Col>
          <Col span={2}>
            <Form.Item>
              <Button type="primary" icon={<PlusOutlined />} htmlType="submit">
                Бүртгэх
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Spin>
  ) : null;
}
