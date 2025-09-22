import React from "react";
import {Layout} from "antd";

export default function MainFooter() {
  const {Footer} = Layout;
  return (
    <Footer
      style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        width: '100%',
        flexFlow: 'column-reverse',
        height: '8vh'
      }}
    >
      <div style={{textAlign: 'center', flex: '1'}}>NewFace ©{new Date().getFullYear()}</div>
    </Footer>
  )
}