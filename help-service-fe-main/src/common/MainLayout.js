import React, {useEffect, useState} from 'react';
import {Layout, theme} from 'antd';
import MainHeader from "./MainHeader";
import MainSider from "./MainSider";
import MainRoutes from "./MainRoutes";

const {Content} = Layout;

const MainLayout = () => {
  const {token: {colorBgContainer, borderRadiusLG}} = theme.useToken();
  const [collapsed, setCollapsed] = useState(window.innerWidth <= 768);

  const [width, setWidth] = useState(window.innerWidth);
  const isMobile = width <= 768;

  function handleWindowSizeChange() {
    setWidth(window.innerWidth);
  }

  useEffect(() => {
    window.addEventListener('resize', handleWindowSizeChange);
    return () => {
      window.removeEventListener('resize', handleWindowSizeChange);
    }
  }, []);

  return (
    <Layout>
      <MainHeader collapsed={collapsed} setCollapsed={value => setCollapsed(value)} isPhone={isMobile} />
      <Layout>
        {
          !isMobile &&
          <MainSider collapsed={collapsed} />
        }
        <Layout style={{padding: '0 12px 12px'}}>
          <Content
            style={{
              padding: 24,
              margin: '16px 0',
              height: window.innerHeight - 125,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
              overflow: "auto"
            }}
          >
            <MainRoutes />
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};
export default MainLayout;