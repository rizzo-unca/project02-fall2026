import React from 'react';
import { Button, Card, DatePicker, Flex, Input, Select, Dropdown } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';

export default function TodoFilters({
    filters,
    onChange,
    onExport,
    onReset,
    categories,
    hasFilters,
}) {
    function update(changes) {
        onChange({ ...filters, ...changes });
    }

    return (
        <Card size="small" style={{ marginBottom: 16 }}>
            <Flex vertical gap={12}>
                <Input.Search
                    placeholder="Search title or description"
                    allowClear
                    value={filters.search}
                    onChange={(e) => update({ search: e.target.value })}
                />
                <Flex gap={12} wrap>
                    <Select
                        value={filters.status}
                        onChange={(status) => update({ status })}
                        style={{ minWidth: 140 }}
                        options={[
                            { value: 'all', label: 'All statuses' },
                            { value: 'active', label: 'Active' },
                            { value: 'completed', label: 'Completed' },
                        ]}
                    />
                    <Select
                        value={filters.category}
                        onChange={(category) => update({ category })}
                        style={{ minWidth: 160 }}
                        options={[
                            { value: 'all', label: 'All categories' },
                            { value: 'none', label: 'Uncategorized' },
                            ...categories.map((category) => ({
                                value: category.id,
                                label: category.name,
                            })),
                        ]}
                    />
                    <DatePicker.RangePicker
                        value={filters.dateRange}
                        onChange={(dateRange) => update({ dateRange })}
                    />
                    <Button onClick={onReset} disabled={!hasFilters}>
                        Clear filters
                    </Button>
                    <Dropdown
                        menu={{
                            items: [
                                { key: 'csv', label: 'Export as CSV' },
                                { key: 'json', label: 'Export as JSON' },
                            ],
                            onClick: ({ key }) => onExport(key),
                        }}
                    >
                        <Button icon={<DownloadOutlined />}>Export</Button>
                    </Dropdown>
                </Flex>
            </Flex>
        </Card>
    );
}
