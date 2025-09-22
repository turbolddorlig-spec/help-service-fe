import React, { useState } from "react";
import { Button, Col, Form, Input, Layout, message, Spin } from "antd";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import MainFooter from "../../common/MainFooter";
import { getService, getTokenService } from "../../common/utils";
import { userUrls } from "../../common/serviceUrl";

const { Header, Content } = Layout;

export default function LoginPage() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const getUserInfo = (result) => {
    getService(userUrls.getUserInfo, { email: result.email })
      .then((userInfo) => {
        if (!userInfo) {
          localStorage.clear();
          message.warning("Алдаа гарлаа. Дахин нэвтэрнэ үү");
          return;
        }
        localStorage.setItem("email", result.email);
        localStorage.setItem("userId", userInfo.id);
        window.location.href = "/";
      })
      .finally(() => setLoading(false));
  };

  const login = async (value) => {
    setLoading(true);
    getTokenService({ ...value, returnSecureToken: true })
      .then((result) => {
        if (!result || !result.idToken) {
          setLoading(false);
          return;
        }
        localStorage.setItem("token", result.idToken);
        localStorage.setItem("refreshToken", result.refreshToken);
        getUserInfo(result);
      })
      .catch((err) => {
        setLoading(false);
      });
  };

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" onFinish={login}>
        <Layout style={{ display: "flex", flexDirection: "column" }}>
          <Header
            style={{
              backgroundColor: "white",
              boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
              borderRadius: "8px",
              height: "8vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src="/vibe.jpg"
              alt="Logo"
              width={30}
              height={30}
              style={{
                marginRight: "5px",
                borderRadius: "3px",
              }}
            />
            <div
              style={{ fontSize: "20px", fontWeight: "bold", color: "#333" }}
            >
              Vibe Store
            </div>
          </Header>
          <Content
            style={{
              padding: "0 48px",
              marginTop: "12px",
              flex: "1 0 auto",
              height: "81vh",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                minHeight: 280,
                padding: 24,
                justifyContent: "center",
              }}
            >
              <Col span={24} style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "30px",
                    fontWeight: "bold",
                    color: "#da30f8",
                  }}
                >
                  НЭВТРЭХ
                </div>
              </Col>
              <Col
                span={24}
                style={{ justifyContent: "center", display: "flex" }}
              >
                <Col sm={24} lg={8}>
                  <Form.Item
                    name="email"
                    label="Нэвтрэх нэр"
                    rules={[
                      {
                        required: true,
                        message: "Нэвтрэх нэр оруулна уу!",
                      },
                    ]}
                  >
                    <Input
                      prefix={<UserOutlined />}
                      placeholder="Нэвтрэх нэр"
                    />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    label="Нууц үг"
                    rules={[
                      {
                        required: true,
                        message: "Нууц үг оруулна уу!",
                      },
                    ]}
                  >
                    <Input
                      prefix={<LockOutlined />}
                      type="password"
                      placeholder="Нууц үг"
                    />
                  </Form.Item>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      style={{ width: "100%" }}
                    >
                      Нэвтрэх
                    </Button>
                  </Form.Item>
                </Col>
              </Col>
            </div>
          </Content>
          <MainFooter />
        </Layout>
      </Form>
    </Spin>
  );
}
