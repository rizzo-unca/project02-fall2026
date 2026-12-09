import React, { useState } from 'react';
import { App as AntApp, Button, Card, Form, Input, Select } from 'antd';
import { PlusOutlined } from '@ant-design/icons';

export default function CreateTodo({ API_URL, onTodoCreated, categories }) {
    const { message } = AntApp.useApp();
    const [form] = Form.useForm();
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(values) {
        setSubmitting(true);
        try {
            const response = await fetch(`${API_URL}/todos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: values.title.trim(),
                    description: values.description ?? '',
                    completed: false,
                    category_id: values.category_id ?? null,
                }),
            });
            if (!response.ok) throw new Error();
            message.success('Todo created!');
            form.resetFields(['title', 'description']);
            onTodoCreated();
        } catch {
            message.error('Could not create the todo. Please try again.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Card title="Create Todo" style={{ marginBottom: 16 }}>
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
                <Form.Item
                    label="Title"
                    name="title"
                    rules={[
                        { required: true, message: 'Please enter a title' },
                        { whitespace: true, message: 'Title cannot be blank' },
                    ]}
                >
                    <Input placeholder="What needs doing?" />
                </Form.Item>
                <Form.Item label="Description" name="description">
                    <Input.TextArea
                        placeholder="Optional details"
                        autoSize={{ minRows: 2, maxRows: 4 }}
                    />
                </Form.Item>
                <Form.Item label="Category" name="category_id">
                    <Select
                        allowClear
                        placeholder="No category"
                        options={categories.map((category) => ({
                            value: category.id,
                            label: category.name,
                        }))}
                    />
                </Form.Item>
                <Button
                    type="primary"
                    htmlType="submit"
                    icon={<PlusOutlined />}
                    loading={submitting}
                    block
                >
                    Create TODO
                </Button>
            </Form>
        </Card>
    );
}
