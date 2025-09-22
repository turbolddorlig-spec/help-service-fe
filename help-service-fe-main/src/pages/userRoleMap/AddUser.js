import React, {useEffect, useState} from "react";
import {getService, postService} from "../../common/utils";
import {userUrls} from "../../common/serviceUrl";
import {Alert, Button, Col, Form, Input, message, Row, Spin} from "antd";
import {SaveOutlined} from "@ant-design/icons";

export default function AddUser({userId, onClose}) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const saveUser = (value) => {
    setLoading(true);
    value.uid = userId;
    let url = userId == null ? userUrls.createUser : userUrls.updateUser;
    postService(url, value)
      .then((result) => {
        if (result) {
          void message.info('Амжилттай. Хэрэглэгчийн жагсаалтаас ахин хайлт хийнэ үү');
          onClose();
        }
      })
      .finally(() => setLoading(false))
  }

  const getUserInfo = () => {
    setLoading(true);
    getService(userUrls.getUserInfoById, {userId})
      .then((result) => {
        if (result)
          form.setFieldsValue({
            lastName: result.lastname,
            firstName: result.firstname,
            phone: result.phone,
            email: result.email,
          });
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (userId)
      getUserInfo();
  }, []);

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={saveUser}>
        <Row>
          <Col span={24}>
            <Form.Item label="Овог" name="lastName" rules={[{required: true, message: "Заавал оруулна уу"}]}>
              <Input placeholder="Овог оруулна уу" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item label="Нэр" name="firstName" rules={[{required: true, message: "Заавал оруулна уу"}]}>
              <Input placeholder="Нэр оруулна уу" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item label="Утас" name="phone" rules={[{required: true, message: "Заавал оруулна уу"}]}>
              <Input placeholder="Утас оруулна уу" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item label="Мейл хаяг" name="email" rules={[{required: true, message: "Заавал оруулна уу"}]}>
              <Input placeholder="Мейл хаяг оруулна уу" />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item label="Нууц үг" name="password" rules={[{required: true, message: "Заавал оруулна уу"}]}>
              <Input placeholder="Нууц үг оруулна уу" />
            </Form.Item>
          </Col>
          <Col span={24} style={{textAlign: "end"}}>
            <Button
              type="primary"
              icon={<SaveOutlined />}
              htmlType="submit"
            >
              Хадгалах
            </Button>
          </Col>
          {
            userId &&
            <Col span={24}>
              <Alert
                description="Хэрэглэгчийн мэдээлэл шинэчлэхэд нууц үг давхар шинэчлэх шаардлагатай"
                showIcon
              />
            </Col>
          }
        </Row>
      </Form>
    </Spin>
  )
}