import React from "react";
import { Layout, Menu, theme } from "antd";
import { useNavigate } from "react-router-dom";
import { getMenus } from "./utils";

const { Sider } = Layout;

export default function MainSider({ collapsed }) {
  const navigate = useNavigate();
  const {
    token: { colorBgContainer },
  } = theme.useToken();
  const selectedMenu = localStorage.getItem("selectedMenu") ?? "1";
  const menuList = JSON.parse(localStorage.getItem("menuList"));
  const menuOnClick = (e) => {
    navigate(e.key);
    localStorage.setItem("selectedMenu", e.key);
  };

  return (
    <Sider collapsed={collapsed} style={{ background: colorBgContainer }}>
      <Menu
        mode="inline"
        onClick={menuOnClick}
        defaultSelectedKeys={[selectedMenu]}
        items={getMenus(menuList)}
        style={{
          height: "100%",
          borderRight: 0,
          overflow: "auto",
        }}
      />
    </Sider>
  );
}
