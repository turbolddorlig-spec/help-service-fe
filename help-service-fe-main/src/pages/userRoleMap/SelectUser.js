import React, {useMemo, useRef, useState} from 'react';
import {Select, Spin} from 'antd';
import debounce from 'lodash/debounce';
import {getService} from "../../common/utils";
import {userUrls} from "../../common/serviceUrl";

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
      value={value}
      onChange={onChange}
      allowClear
      placeholder="EMAIL эсвэл утас"
    />
  );
}

async function fetchUserList(filter) {
  if (!filter || filter.length === 0)
    return;
  let optionList = [];
  await getService(userUrls.searchUser, {userInfo: filter})
    .then((result) => {
      result?.map(p => {
        p.value = p.id;
        p.label = `Нэр: ${p.firstname ?? ""} Утас: ${p.phone ?? ""} ИМэйл: ${p.email}`;
        optionList.push(p);
        return null;
      });
    });
  return optionList
}

export const SelectUser = ({value, setSelectedValue}) => {
  return (
    <DebounceSelect
      fetchOptions={fetchUserList}
      value={value}
      onChange={(newValue) => setSelectedValue(newValue)}
    />
  );
};