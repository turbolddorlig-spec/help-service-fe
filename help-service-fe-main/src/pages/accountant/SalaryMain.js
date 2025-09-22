import { Col, Tabs } from "antd";
import SalaryList from "./SalaryList";
import { getService, getSysRoleListForSelect } from "../../common/utils";
import { sysRoleUrls } from "../../common/serviceUrl";
import { useEffect, useState } from "react";
import { SalaryCalculation } from "./SalaryCalculation";

export default function SalaryMain() {
  const [loading, setLoading] = useState(false);
  const [driverList, setDriverList] = useState([]);
  const [operatorList, setOperatorList] = useState([]);

  const items = [
    {
      key: "1",
      label: "Цалин тооцоолох",
      children: (
        <SalaryCalculation
          driverList={driverList}
          operatorList={operatorList}
        />
      ),
    },
    {
      key: "2",
      label: "Захиалгын жагсаалт харах",
      children: (
        <SalaryList driverList={driverList} operatorList={operatorList} />
      ),
    },
  ];

  const getOrderMainSupportItems = () => {
    setLoading(true);
    getService(sysRoleUrls.getOrderMainSupportItems, {
      sysRoleMapId: localStorage.getItem("sysRoleMapId"),
    })
      .then((result) => {
        if (result) {
          setOperatorList(getSysRoleListForSelect(result.operatorList));
          setDriverList(getSysRoleListForSelect(result.driverList));
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getOrderMainSupportItems();
  }, []);

  return (
    <Col span={24}>
      <Tabs items={items} type="card" />
    </Col>
  );
}
