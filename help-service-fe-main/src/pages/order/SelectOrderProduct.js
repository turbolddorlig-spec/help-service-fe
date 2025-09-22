import React, {useMemo, useRef, useState} from 'react';
import {Col, Flex, Row, Select, Space, Spin} from 'antd';
import debounce from 'lodash/debounce';
import {currencyFormat, getService} from "../../common/utils";
import {productUrls} from "../../common/serviceUrl";
import {ProductImageShow} from "../product/ProductImageShow";

function DebounceSelect({fetchOptions, value, onChange, debounceTimeout = 800}) {
  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState([]);
  const fetchRef = useRef(0);
  const debounceFetcher = useMemo(() => {
    const loadOptions = (value) => {
      fetchRef.current += 1;
      const fetchId = fetchRef.current;
      setOptions([]);
      setFetching(true);
      fetchOptions(value).then((newOptions) => {
        if (fetchId !== fetchRef.current) {
          // for fetch callback order
          return;
        }
        setOptions(newOptions);
        setFetching(false);
      });
    };
    return debounce(loadOptions, debounceTimeout);
  }, [fetchOptions, debounceTimeout]);
  return (
    <Select
      showSearch
      labelInValue
      filterOption={false}
      onSearch={debounceFetcher}
      notFoundContent={fetching ? <Spin size="small" /> : null}
      options={options}
      style={{width: "100%", height: "60px", alignContent: "center", display: "flex"}}
      value={value}
      onChange={onChange}
      allowClear
      placeholder="Барааны код эсвэл нэр оруулж хайна уу"
    />
  );
}

async function fetchUserList(filter) {
  if (!filter || filter.length === 0)
    return;
  let optionList = [];
  await getService(productUrls.searchProduct, {filter})
    .then((result) => {
      result?.map(p => {
        p.value = p.id;
        p.label =
          <Flex justify="space-between" align="center">
            <Flex gap={8}>
              <ProductImageShow productImageList={p.imageList} isHaveAccess={false} />
              <Flex vertical>
                <b>{p.product?.name + ": " + p.name}</b>
                {p.code + " " + p.description}
              </Flex>
            </Flex>
            <Flex gap={8} wrap="wrap">
              {
                p.productMappingList?.map(c =>
                  <Row
                    key={c.id}
                    style={{
                      border: `1px solid #ccc`,
                      borderRadius: "32px",
                      paddingLeft: "5px",
                      paddingRight: "7px"
                    }}
                  >
                    {c.warehouse?.name} x {c.count}ш
                  </Row>
                )
              }
            </Flex>
            <Col>
              <Space>{currencyFormat(p.price)}</Space>
            </Col>
          </Flex>
        optionList.push(p);
        return null;
      });
    });
  return optionList
}

const SelectOrderProduct = ({value, setSelectedValue}) => {
  return (
    <DebounceSelect
      fetchOptions={fetchUserList}
      value={value}
      onChange={(newValue) => setSelectedValue(newValue)}
    />
  );
};
export default SelectOrderProduct;