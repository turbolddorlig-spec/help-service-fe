import React, { useEffect, useState } from "react";
import { Col, Divider, Row, Spin } from "antd";
import {
  getService,
  getSysRoleListForSelect,
  orderStatus,
  roleCode,
} from "../../common/utils";
import OrderAdd from "./OrderAdd";
import { sysRoleUrls } from "../../common/serviceUrl";
import Order from "./Order";

export default function MainOrder() {
  const loggedRoleCode = localStorage.getItem("selectedRoleCode");
  const [loading, setLoading] = useState(false);

  const [operatorList, setOperatorList] = useState([]);
  const [refOfficeList, setRefOfficeList] = useState([]);
  const [driverList, setDriverList] = useState([]);
  const [pageList, setPageList] = useState([]);
  const [allPageList, setAllPageList] = useState([]);
  const [warehouseList, setWarehouseList] = useState([]);
  const [keyValue, setKeyValue] = useState(0);

  const [defaultStatus, setDefaultStatus] = useState([
    orderStatus.CREATED.code,
    orderStatus.RECALL.code,
    orderStatus.NOT_RESPONDED.code,
    orderStatus.RENEWING_ORDER.code,
  ]);
  const [defaultAccountantStatus, setDefaultAccountantStatus] = useState([
    orderStatus.CANCELED.code,
    orderStatus.ALLOCATED_TO_DRIVER.code,
    orderStatus.DELIVERED.code,
  ]);

  const getRenderPageForSelect = (pList, type) => {
    if (!pList || pList.length === 0) return [];
    let items = [];
    pList.map((p) => {
      let item;
      if (type === 1) item = { value: p.pageId, label: p.pageName };
      else item = { value: p.id, label: p.name };
      items.push(item);
      return null;
    });
    return items;
  };

  const getOrderMainSupportItems = () => {
    setLoading(true);
    getService(sysRoleUrls.getOrderMainSupportItems, {
      sysRoleMapId: localStorage.getItem("sysRoleMapId"),
    })
      .then((result) => {
        if (result) {
          setPageList(getRenderPageForSelect(result.pageList, 1));
          setAllPageList(getRenderPageForSelect(result.allPageList));
          setOperatorList(getSysRoleListForSelect(result.operatorList));
          setDriverList(getSysRoleListForSelect(result.driverList));
          setWarehouseList(result.warehouseList);
          setRefOfficeList(result.refOfficeList);
        }
      })
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    if (loggedRoleCode === roleCode.WAREHOUSE_EMP)
      setDefaultStatus([orderStatus.CONFIRMED.code]);
    getOrderMainSupportItems();
  }, []);

  return (
    <Spin spinning={loading}>
      <Row>
        {loggedRoleCode && roleCode.OPERATOR && (
          <>
            <Col span={24}>
              <OrderAdd
                onSuccess={() => setKeyValue((prevState) => prevState + 1)}
                pageList={pageList}
              />
            </Col>
            <Col span={24}>
              <Divider style={{ marginTop: "0px", marginBottom: "10px" }} />
            </Col>
          </>
        )}
        <Col span={24}>
          {allPageList?.length > 0 && (
            <Order
              pageList={allPageList}
              defaultPageList={pageList}
              keyValue={keyValue}
              defaultOrderStatuses={defaultStatus}
              defaultAccountantStatus={defaultAccountantStatus}
              warehouseList={warehouseList}
              driverList={driverList}
              operatorList={operatorList}
              refOfficeList={refOfficeList}
            />
          )}
        </Col>
      </Row>
    </Spin>
  );
}
