import React, { useContext, useEffect, useState } from "react";
import { Button, Col, Dropdown, Layout, Row, Space, Switch, theme } from "antd";
import {
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MoonFilled,
  SunFilled,
  SwapOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { MainContext } from "./MainContext";
import { getMenus, truncateText } from "./utils";
import { useNavigate } from "react-router-dom";
import { Logo } from "../icons/Logo";

const { Header } = Layout;

export default function MainHeader({ collapsed, setCollapsed, isPhone }) {
  const navigate = useNavigate();
  const {
    token: { colorBgContainer, textColor },
  } = theme.useToken();
  const { userTheme, setUserTheme } = useContext(MainContext);

  const userMenus = JSON.parse(localStorage.getItem("menuList"));
  const selectedRole = JSON.parse(localStorage.getItem("selectedRole"));

  const [items, setItems] = useState([]);

  const handleMenuClick = (e) => {
    if (e.key === "0") {
      navigate("/chooseRole");
      return;
    }
    if (e.key === "1") {
      localStorage.clear();
      window.location.href = "/login";
    }
    localStorage.setItem("selectedMenu", e.key);
    navigate(e.key);
  };

  useEffect(() => {
    let menuList = [
      {
        label: "Эрх солих",
        icon: <SwapOutlined />,
        key: "0",
      },
      {
        type: "divider",
      },
    ];
    if (userMenus) {
      menuList.push(...getMenus(userMenus));
      menuList.push({ type: "divider" });
    }
    menuList.push({
      label: "Гарах",
      icon: <LogoutOutlined />,
      key: "1",
      danger: true,
    });
    setItems(menuList);
  }, []);

  return (
    <Header
      style={{
        padding: 0,
        background: colorBgContainer,
        position: "sticky",
        top: 0,
        boxShadow: "0px 8px 5px -4px rgba(0, 0, 0, 0.2)",
      }}
    >
      <Row justify="space-between">
        <Col>
          <Row justify="center">
            <img
              src="/vibe.jpg"
              alt="Logo"
              width={30}
              height={30}
              style={{
                marginTop: "17px",
                marginRight: "5px",
                marginLeft: "10px",
                borderRadius: "3px",
              }}
            />
            {!collapsed && !isPhone && (
              <span
                style={{
                  fontWeight: "inherit",
                  fontSize: "20px",
                  color: textColor,
                }}
              >
                Vibe Store
              </span>
            )}
            {!isPhone && (
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{
                  fontSize: "16px",
                  width: 64,
                  height: 64,
                }}
              />
            )}
          </Row>
        </Col>
        <Col style={{ textAlign: "right", paddingRight: "20px" }}>
          <Space>
            {/*<Switch*/}
            {/*  checkedChildren={<MoonFilled />}*/}
            {/*  unCheckedChildren={<SunFilled />}*/}
            {/*  defaultChecked={userTheme === 'dark'}*/}
            {/*  onChange={(e) => {*/}
            {/*    let uTheme = 'light';*/}
            {/*    if (e === true)*/}
            {/*      uTheme = 'dark'*/}
            {/*    localStorage.setItem('theme', uTheme);*/}
            {/*    setUserTheme(uTheme);*/}
            {/*  }}*/}
            {/*/>*/}
            <Dropdown menu={{ items, onClick: handleMenuClick }}>
              <Button type="link" icon={<UserOutlined />}>
                <Space>
                  {truncateText(
                    localStorage.getItem("email"),
                    isPhone ? 5 : 25
                  )}
                  {selectedRole ? "(" + selectedRole.name + ")" : ""}
                </Space>
              </Button>
            </Dropdown>
          </Space>
        </Col>
      </Row>
    </Header>
  );
}
