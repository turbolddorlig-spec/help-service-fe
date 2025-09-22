import React, { useEffect, useState } from "react";
import { Col, Row, Spin } from "antd";
import {
  getService,
  getSysRoleListForSelect,
  roleCode,
} from "../../../common/utils";
import { sysRoleUrls } from "../../../common/serviceUrl";
import DriverOrderForPhone from "./DriverOrderForPhone";
import DriverOrder from "./DriverOrder";

export default function OrderForDrivers() {
  const [loading, setLoading] = useState(false);
  const [driverList, setDriverList] = useState([]);
  const [width, setWidth] = useState(window.innerWidth);

  const getSysRoleMapListByRoleCode = (rCode) => {
    setLoading(true);
    getService(sysRoleUrls.getSysRoleMapListByRoleCode, { roleCode: rCode })
      .then(async (result) => {
        if (result) setDriverList(getSysRoleListForSelect(result));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getSysRoleMapListByRoleCode(roleCode.DRIVER);
  }, []);

  function handleWindowSizeChange() {
    setWidth(window.innerWidth);
  }

  useEffect(() => {
    window.addEventListener("resize", handleWindowSizeChange);
    return () => {
      window.removeEventListener("resize", handleWindowSizeChange);
    };
  }, []);

  return (
    <Spin spinning={loading}>
      <Row>
        <Col span={24}>
          {width > 768 ? (
            <DriverOrder driverList={driverList} />
          ) : (
            <DriverOrderForPhone driverList={driverList} />
          )}
        </Col>
      </Row>
    </Spin>
  );
}
