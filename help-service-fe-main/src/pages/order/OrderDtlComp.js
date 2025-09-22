import React, {useEffect, useState} from "react";
import {Col, Flex, Row, theme, Tooltip} from "antd";
import {currencyFormat} from "../../common/utils";
import {ProductImageShow} from "../product/ProductImageShow";

export default function OrderDtlComp({productDetail, amount, count, orderDtlPrice}) {
  const {token: {textColor}} = theme.useToken();
  const [width, setWidth] = useState(window.innerWidth);

  function handleWindowSizeChange() {
    setWidth(window.innerWidth);
  }

  useEffect(() => {
    window.addEventListener('resize', handleWindowSizeChange);
    return () => {
      window.removeEventListener('resize', handleWindowSizeChange);
    }
  }, []);

  if (!productDetail)
    return null;

  if (width > 768)
    return (
      <Tooltip title={productDetail.code}>
        <Flex
          gap="small"
          align="center"
          style={{
            border: `1px solid ${textColor ?? "#ccc"}`,
            borderRadius: "32px",
            paddingLeft: "1px",
            paddingRight: "7px",
            width: "fit-content"
          }}
        >
          <ProductImageShow productImageList={productDetail.imageList} isHaveAccess={false} />
          <b>{productDetail.name}:</b> {productDetail.description} /{productDetail.size}/
          <><b>Үнэ:</b> {currencyFormat(orderDtlPrice)} * {count} = {currencyFormat(amount)}</>
        </Flex>
      </Tooltip>
    );

  return (
    <Flex
      gap="small"
      align="center"
      style={{
        border: `1px solid ${textColor ?? "#ccc"}`,
        borderRadius: "32px",
        paddingLeft: "5px",
        paddingRight: "7px",
        marginBottom: "5px"
      }}
    >
      <Col style={{width: "50px"}}>
        <ProductImageShow productImageList={productDetail.imageList} isHaveAccess={false} />
      </Col>
      <Row>
        <Col span={24}><b>{productDetail.name}:</b> /{productDetail.size}/</Col>
        <Col span={24}><b>Тлбр: </b>{productDetail.description}</Col>
        <Col span={24}><b>Тоо: </b>{currencyFormat(orderDtlPrice)} * {count}</Col>
        <Col span={24}><b>Нийт үнэ: </b>{currencyFormat(amount)}</Col>
      </Row>
    </Flex>
  )
}