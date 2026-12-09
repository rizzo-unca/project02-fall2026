import React from 'react';
import {
    App as AntApp,
    Button,
    Card,
    Empty,
    Flex,
    Form,
    Input,
    Popconfirm,
    Typography,
} from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';

export default function Categories({
    API_URL,
    categories,
    onCategoriesChanged,
}) {
    const { message } = AntApp.useApp();
    const [form] = Form.useForm();

    async function sendCategory(url, method, name) {
        try {
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name.trim() }),
            });
            if (response.ok) {
                onCategoriesChanged();
                return true;
            }
            const data = await response.json();
            message.error(
                typeof data.detail === 'string'
                    ? data.detail
                    : 'Something went wrong'
            );
        } catch {
            message.error('Could not reach the server.');
        }
        return false;
    }

    async function createCategory(values) {
        if (await sendCategory(`${API_URL}/categories`, 'POST', values.name)) {
            message.success(`Category "${values.name.trim()}" added`);
            form.resetFields();
        }
    }

    async function renameCategory(category, newName) {
        if (!newName.trim() || newName.trim() === category.name) return;
        if (
            await sendCategory(
                `${API_URL}/categories/${category.id}`,
                'PATCH',
                newName
            )
        ) {
            message.success('Category renamed');
        }
    }

    async function deleteCategory(category) {
        try {
            const response = await fetch(
                `${API_URL}/categories/${category.id}`,
                { method: 'DELETE' }
            );
            if (!response.ok) throw new Error();
            message.success(`Category "${category.name}" deleted`);
            onCategoriesChanged();
        } catch {
            message.error('Could not delete the category.');
        }
    }

    return (
        <Card title="Manage Categories" style={{ marginBottom: 16 }}>
            <Form
                form={form}
                layout="inline"
                onFinish={createCategory}
                style={{ marginBottom: 16 }}
            >
                <Form.Item
                    name="name"
                    style={{ flex: 1 }}
                    rules={[
                        { required: true, message: 'Please enter a name' },
                        { whitespace: true, message: 'Name cannot be blank' },
                        { max: 50, message: 'Max 50 characters' },
                        {
                            validator: (_, value) =>
                                categories.some(
                                    (c) =>
                                        c.name.toLowerCase() ===
                                        (value ?? '').trim().toLowerCase()
                                )
                                    ? Promise.reject(
                                          new Error(
                                              'That category already exists'
                                          )
                                      )
                                    : Promise.resolve(),
                        },
                    ]}
                >
                    <Input placeholder="New category name" />
                </Form.Item>
                <Form.Item>
                    <Button
                        type="primary"
                        htmlType="submit"
                        icon={<PlusOutlined />}
                    >
                        Add Category
                    </Button>
                </Form.Item>
            </Form>

            {categories.length === 0 ? (
                <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="No categories yet"
                />
            ) : (
                <Flex vertical gap={8}>
                    {categories.map((category) => (
                        <Flex
                            key={category.id}
                            justify="space-between"
                            align="center"
                        >
                            <Typography.Text
                                editable={{
                                    onChange: (value) =>
                                        renameCategory(category, value),
                                }}
                            >
                                {category.name}
                            </Typography.Text>
                            <Popconfirm
                                title="Delete this category?"
                                description="Its todos will move to Uncategorized."
                                okText="Delete"
                                okButtonProps={{ danger: true }}
                                onConfirm={() => deleteCategory(category)}
                            >
                                <Button
                                    danger
                                    size="small"
                                    icon={<DeleteOutlined />}
                                >
                                    Delete
                                </Button>
                            </Popconfirm>
                        </Flex>
                    ))}
                </Flex>
            )}
        </Card>
    );
}
