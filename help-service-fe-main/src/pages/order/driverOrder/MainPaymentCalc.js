import React from "react";
import {Col, Row, Tabs} from "antd";
import CalculateOrderPayment from "./CalculateOrderPayment";
import {ShowCalculation} from "./ShowCalculation";

export const MainPaymentCalc = () => {

  const items = [
    {
      key: "1",
      label: "Тооцоолол",
      children: <CalculateOrderPayment />
    },
    {
      key: "2",
      label: "Тооцоолсон мэдээлэл харах",
      children: <ShowCalculation />
    }
  ]
  return (
    <Row>
      <Col span={24}>
        <Tabs items={items} type="card" />
      </Col>
    </Row>
  )
}